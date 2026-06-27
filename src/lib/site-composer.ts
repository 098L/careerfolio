import { completeResumeJsonWithDeepSeek } from "./deepseek-client.ts";
import { createDefaultTemplateOverrides } from "./template-overrides.ts";
import type { ResumeData, SiteTemplateId, TemplateComposition, TemplateOverrides } from "@/types/resume";

type JsonCompletion = (messages: ComposeMessage[]) => Promise<string>;

type ComposeMessage = {
  role: "system" | "user";
  content: string;
};

type ComposeOptions = {
  completeJson?: JsonCompletion;
};

export type SiteComposeResult = {
  overrides: TemplateOverrides;
  warnings: string[];
};

export async function composeSiteTemplate(
  data: ResumeData,
  templateId: SiteTemplateId,
  options: ComposeOptions = {},
): Promise<SiteComposeResult> {
  const completeJson = options.completeJson || ((messages) => completeResumeJsonWithDeepSeek(messages, "compose"));
  const response = await completeJson(buildComposeMessages(data, templateId));
  const parsed = parseJsonObject(response);

  if (!parsed.ok) {
    throw new Error("模板编排模型返回内容不是合法 JSON。");
  }

  const composition = normalizeTemplateComposition(parsed.value);

  return {
    overrides: {
      ...createDefaultTemplateOverrides(templateId),
      composition,
    },
    warnings: composition.warnings || [],
  };
}

function buildComposeMessages(data: ResumeData, templateId: SiteTemplateId): ComposeMessage[] {
  return [
    {
      role: "system",
      content:
        "你是求职展示页内容编排助手。你只输出 JSON object，不输出 HTML、CSS、Markdown 或解释。你只能决定内容排序、摘要和重点，不决定视觉样式。",
    },
    {
      role: "user",
      content: `模板 id：${templateId}\n\n请基于 ResumeData 输出模板编排建议 JSON：\n{\n  "heroHeadline": "",\n  "about": "",\n  "featuredProjectTitles": [],\n  "timelineOrder": [],\n  "warnings": []\n}\n\n要求：\n- 不要编造经历、学校、公司、指标或链接。\n- heroHeadline 应保留候选人的求职方向。\n- about 应是 1-2 句适合展示页的摘要。\n- featuredProjectTitles 只能从 projects.title 中选择。\n- timelineOrder 使用 education:0 / experience:0 这类 id。\n\nResumeData：\n${JSON.stringify(data)}`,
    },
  ];
}

function normalizeTemplateComposition(input: unknown): TemplateComposition {
  const root = asRecord(input);

  return {
    heroHeadline: optionalText(root.heroHeadline),
    about: optionalText(root.about),
    featuredProjectTitles: stringArray(root.featuredProjectTitles),
    timelineOrder: stringArray(root.timelineOrder),
    warnings: stringArray(root.warnings),
  };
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

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function optionalText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function stringArray(value: unknown) {
  return Array.isArray(value) ? value.map((item) => (typeof item === "string" ? item.trim() : "")).filter(Boolean) : [];
}
