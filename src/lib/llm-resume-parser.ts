import { completeResumeJsonWithDeepSeek, getDeepSeekModelName } from "./deepseek-client.ts";
import {
  completeResumeJsonWithOpenAICompatible,
  getOpenAICompatibleParseModel,
  isOpenAICompatibleParseConfigured,
} from "./openai-compatible-client.ts";
import { normalizeResumeData } from "./resume-normalizer.ts";
import { extractResumeSourceBlocks } from "./resume-source-blocks.ts";
import type { ResumeData, ResumeSourceBlock } from "@/types/resume";

type JsonCompletion = (messages: ResumeParseMessage[]) => Promise<string>;
type ResumeParseProvider = "openai-compatible" | "deepseek";

type ParseResumeOptions = {
  completeJson?: JsonCompletion;
  inputMode?: "sourceBlocks" | "rawText";
  provider?: ResumeParseProvider;
};

type ResumeParseMessage = {
  role: "system" | "user";
  content: string;
};

export async function parseResumeWithLLM(sourceText: string, options: ParseResumeOptions = {}) {
  const normalizedText = sourceText.trim();

  if (!normalizedText) {
    throw new Error("简历文本为空，无法解析。");
  }

  const sourceBlocks = extractResumeSourceBlocks(normalizedText);
  const provider = options.provider || getDefaultResumeParseProvider();
  const inputMode = options.inputMode || (provider === "openai-compatible" ? "rawText" : "sourceBlocks");
  const completeJson = options.completeJson || getResumeJsonCompleter(provider);
  const messages = inputMode === "rawText"
    ? buildRawTextParseMessages(normalizedText)
    : buildParseMessages(sourceBlocks);
  const firstResponse = await completeJson(messages);
  const firstJson = parseJsonObject(firstResponse);

  if (firstJson.ok) {
    const normalizeStartedAt = performance.now();
    const result = normalizeResumeData(firstJson.value);
    return {
      data: inputMode === "sourceBlocks" ? attachSourceRawText(result.data, sourceBlocks) : result.data,
      warnings: result.warnings,
      diagnostics: {
        normalizeMs: elapsedMs(normalizeStartedAt),
        llmProvider: provider,
        llmModel: getResumeParseModel(provider),
        inputMode,
        llmRetry: false,
      },
    };
  }

  const secondResponse = await completeJson(buildRepairMessages(firstResponse));
  const secondJson = parseJsonObject(secondResponse);

  if (!secondJson.ok) {
    throw new Error("LLM 返回内容不是合法 JSON，请稍后重试或使用示例数据。");
  }

  const normalizeStartedAt = performance.now();
  const result = normalizeResumeData(secondJson.value);
  return {
    data: inputMode === "sourceBlocks" ? attachSourceRawText(result.data, sourceBlocks) : result.data,
    warnings: ["模型第一次返回的 JSON 不合法，已重新解析一次。", ...result.warnings],
    diagnostics: {
      normalizeMs: elapsedMs(normalizeStartedAt),
      llmProvider: provider,
      llmModel: getResumeParseModel(provider),
      inputMode,
      llmRetry: true,
    },
  };
}

export function getDefaultResumeParseProvider(env: Record<string, string | undefined> = process.env): ResumeParseProvider {
  return isOpenAICompatibleParseConfigured(env) ? "openai-compatible" : "deepseek";
}

function getResumeJsonCompleter(provider: ResumeParseProvider) {
  return provider === "openai-compatible" ? completeResumeJsonWithOpenAICompatible : completeResumeJsonWithDeepSeek;
}

function getResumeParseModel(provider: ResumeParseProvider) {
  return provider === "openai-compatible" ? getOpenAICompatibleParseModel() : getDeepSeekModelName("parse");
}

function buildParseMessages(sourceBlocks: ResumeSourceBlock[]): ResumeParseMessage[] {
  return [
    {
      role: "system",
      content:
        "你是一个求职简历结构化助手。你只输出一个 JSON object，不输出 Markdown、解释或代码块。你的任务是分类和字段抽取，不是改写简历。每条 education、experience、project 必须带 sourceBlockId；正文必须保留原文 rawText，不能总结、润色或跨 source block 合并内容。",
    },
    {
      role: "user",
      content: `把下面的 ResumeSourceBlocks 提取为 JSON object，顶层字段必须是 profile, education, experiences, projects, works, skills, traits。\n\n关键规则：\n- 严禁把一个 sourceBlockId 的内容放进另一个经历或项目。\n- experiences[].rawText / projects[].rawText 应复制对应 source block 的 rawText，不要改写。\n- summary 只能做极短标题式摘要；页面默认会展示 rawText。\n- 如果某个 block 属于 experience，就输出到 experiences；属于 project，就输出到 projects。\n- 不要生成图片 URL，除非原文明确给出。\n\nResumeData 示例结构：\n{\n  "profile": {"name": "", "headline": "", "summary": "", "location": "", "email": "", "phone": "", "avatarUrl": "", "links": [{"label": "", "url": ""}]},\n  "education": [{"sourceBlockId": "", "rawText": "", "school": "", "degree": "", "major": "", "startDate": "", "endDate": "", "highlights": []}],\n  "experiences": [{"sourceBlockId": "", "rawText": "", "company": "", "role": "", "startDate": "", "endDate": "", "summary": "", "highlights": []}],\n  "projects": [{"sourceBlockId": "", "rawText": "", "title": "", "role": "", "period": "", "summary": "", "problem": "", "actions": [], "result": "", "highlights": [], "tags": [], "imageUrl": "", "link": ""}],\n  "works": [{"title": "", "type": "", "summary": "", "imageUrl": "", "link": "", "tags": []}],\n  "skills": [{"category": "", "items": []}],\n  "traits": [{"title": "", "description": "", "evidence": ""}]\n}\n\nResumeSourceBlocks：\n${JSON.stringify(sourceBlocks, null, 2)}`,
    },
  ];
}

function buildRawTextParseMessages(sourceText: string): ResumeParseMessage[] {
  return [
    {
      role: "system",
      content:
        "你是一个严谨的求职简历结构化助手。你只输出一个 JSON object，不输出 Markdown、解释或代码块。你的任务是识别简历里的模块边界并做字段归类，不是改写、总结或润色简历。",
    },
    {
      role: "user",
      content: `把下面的原始简历文本提取为 JSON object，顶层字段必须是 profile, education, experiences, projects, works, skills, traits。\n\n关键规则：\n- 先识别简历里的模块边界：教育经历、实习经历/工作经历、项目经历、作品、技能等。\n- 公司/岗位/时间组合不同的经历必须拆成不同 experiences，不要把相邻实习合并。\n- 项目标题不同的项目必须拆成不同 projects，不要混成一个项目。\n- experiences[].rawText / projects[].rawText 必须复制该经历或项目对应的原文内容，保留换行和分段，不要改写。\n- summary 只能做极短标题式摘要；页面默认会展示 rawText。\n- 如果某段内容看起来像某段实习中的项目工作，可以留在该 experience.rawText；只有简历明确有“项目经历”模块时才放入 projects。\n- 不要生成图片 URL，除非原文明确给出。\n\nResumeData 示例结构：\n${getResumeDataShapeExample()}\n\n原始简历文本：\n${sourceText}`,
    },
  ];
}

function buildRepairMessages(previousResponse: string): ResumeParseMessage[] {
  return [
    {
      role: "system",
      content: "你只输出一个合法 JSON object，不输出 Markdown、解释或代码块。",
    },
    {
      role: "user",
      content: `下面内容不是合法 JSON。请修复为合法 JSON object，并保持 ResumeData 字段结构：\n${previousResponse}`,
    },
  ];
}

function getResumeDataShapeExample() {
  return `{
  "profile": {"name": "", "headline": "", "summary": "", "location": "", "email": "", "phone": "", "avatarUrl": "", "links": [{"label": "", "url": ""}]},
  "education": [{"rawText": "", "school": "", "degree": "", "major": "", "startDate": "", "endDate": "", "highlights": []}],
  "experiences": [{"rawText": "", "company": "", "role": "", "startDate": "", "endDate": "", "summary": "", "highlights": []}],
  "projects": [{"rawText": "", "title": "", "role": "", "period": "", "summary": "", "problem": "", "actions": [], "result": "", "highlights": [], "tags": [], "imageUrl": "", "link": ""}],
  "works": [{"title": "", "type": "", "summary": "", "imageUrl": "", "link": "", "tags": []}],
  "skills": [{"category": "", "items": []}],
  "traits": [{"title": "", "description": "", "evidence": ""}]
}`;
}

function parseJsonObject(value: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(value) };
  } catch {
    const extracted = value.match(/\{[\s\S]*\}/)?.[0];

    if (!extracted) {
      return { ok: false };
    }

    try {
      return { ok: true, value: JSON.parse(extracted) };
    } catch {
      return { ok: false };
    }
  }
}

function elapsedMs(startedAt: number) {
  return Math.round(performance.now() - startedAt);
}

function attachSourceRawText(data: ResumeData, sourceBlocks: ResumeSourceBlock[]): ResumeData {
  const blockById = new Map(sourceBlocks.map((block) => [block.id, block]));

  return {
    ...data,
    education: data.education.map((item) => {
      const block = item.sourceBlockId ? blockById.get(item.sourceBlockId) : undefined;
      return block ? { ...item, rawText: block.rawText } : item;
    }),
    experiences: data.experiences.map((item) => {
      const block = item.sourceBlockId ? blockById.get(item.sourceBlockId) : undefined;
      return block ? { ...item, rawText: block.rawText } : item;
    }),
    projects: data.projects.map((item) => {
      const block = item.sourceBlockId ? blockById.get(item.sourceBlockId) : undefined;
      return block ? { ...item, rawText: block.rawText } : item;
    }),
  };
}
