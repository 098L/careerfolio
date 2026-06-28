import type { ResumeData, SiteTemplateId } from "@/types/resume";
import type { ChatMessage } from "./types.ts";
import { growthStoryHtmlPackage } from "./growth-story/spec.ts";
import { growthWarmHtmlPackage } from "./growth-warm/spec.ts";
import { portfolioGridHtmlPackage } from "./portfolio-grid/spec.ts";
import { projectProHtmlPackage, summarizeResumeForPrompt } from "./project-pro/spec.ts";
import type { HtmlTemplatePackage } from "./project-pro/spec.ts";

export type HtmlTemplatePromptOptions = {
  instruction?: string;
  previousHtml?: string;
};

const packageSpecs: Record<SiteTemplateId, HtmlTemplatePackage> = {
  "project-pro": projectProHtmlPackage,
  "growth-story": growthStoryHtmlPackage,
  "growth-warm": growthWarmHtmlPackage,
  "portfolio-grid": portfolioGridHtmlPackage,
};

export function buildHtmlTemplateMessages(
  data: ResumeData,
  templateId: SiteTemplateId,
  options: HtmlTemplatePromptOptions = {},
): ChatMessage[] {
  const spec = packageSpecs[templateId];

  return [
    {
      role: "system",
      content: [
        "你是一个求职展示页内容编排助手，只输出 JSON object。",
        "你必须严格遵守用户选择的模板包，不要自由改版。",
        "你的目标是决定内容排序、摘要和重点；最终 HTML 会由固定模板 renderer 生成。",
        formatTemplatePackage(spec),
      ].join("\n\n"),
    },
    {
      role: "user",
      content: buildUserPrompt(data, spec, options),
    },
  ];
}

function buildUserPrompt(data: ResumeData, spec: HtmlTemplatePackage, options: HtmlTemplatePromptOptions) {
  const parts = [
    `用户已在模板选择页选择 ${spec.name} / ${spec.label} 模板。请基于模板包规则输出内容编排 JSON。`,
    `ResumeData JSON:\n${JSON.stringify(summarizeResumeForPrompt(data), null, 2)}`,
  ];

  if (options.previousHtml) {
    parts.push(`当前 HTML（请在它的基础上局部修改，保持其他内容稳定）：\n${options.previousHtml}`);
  }

  if (options.instruction?.trim()) {
    parts.push(`用户修改指令：${options.instruction.trim()}`);
  }

  parts.push(
    [
      "输出要求：",
      "- 只输出 JSON object，不输出 Markdown、HTML、CSS 或解释。",
      '- JSON shape: {"heroHeadline":"","about":"","featuredProjectTitles":[],"timelineOrder":[],"warnings":[]}',
      "- featuredProjectTitles 只能从 ResumeData projects.title 中选择。",
      "- timelineOrder 只能使用 education:0 / experience:0 这类 id。",
      `- 内容编排必须保持 ${spec.name} 的视觉 DNA 和 CSS contract，不能提出视觉改版。`,
    ].join("\n"),
  );

  return parts.join("\n\n");
}

function formatTemplatePackage(spec: HtmlTemplatePackage) {
  return [
    `# ${spec.name} HTML Template Package`,
    `模板名称：${spec.name} / ${spec.label}`,
    `定位：${spec.identity}`,
    `描述：${spec.description}`,
    formatList("适合人群", spec.suitableFor),
    formatList("Visual DNA", spec.visualDna),
    formatList("CSS Contract", spec.cssContract),
    formatList("Section Grammar", spec.sectionGrammar),
    formatList("Content Contract", spec.contentContract),
    formatList("AI Editable Scope", spec.aiEditableScope),
    formatList("Hard Rules", spec.hardRules),
  ].join("\n\n");
}

function formatList(title: string, items: string[]) {
  return [`## ${title}`, ...items.map((item) => `- ${item}`)].join("\n");
}
