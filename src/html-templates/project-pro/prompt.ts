import type { ChatMessage } from "../types.ts";
import { projectProHtmlPackage, summarizeResumeForPrompt } from "./spec.ts";
import type { ResumeData } from "@/types/resume";

export type ProjectProPromptOptions = {
  instruction?: string;
  previousHtml?: string;
};

export function buildProjectProHtmlMessages(data: ResumeData, options: ProjectProPromptOptions = {}): ChatMessage[] {
  return [
    {
      role: "system",
      content: [
        "你是一个求职展示页 HTML 生成器，只输出完整 HTML。",
        "你必须严格遵守用户选择的模板包，不要自由改版。",
        "你的目标是把简历事实组织成面试官愿意浏览、能直接发送的个人展示网站。",
        formatTemplatePackage(),
      ].join("\n\n"),
    },
    {
      role: "user",
      content: buildUserPrompt(data, options),
    },
  ];
}

function buildUserPrompt(data: ResumeData, options: ProjectProPromptOptions) {
  const parts = [
    "用户已在模板选择页选择 Project Pro / 极简模板。请基于模板包规则生成最终网站预览 HTML。",
    `ResumeData JSON:\n${JSON.stringify(summarizeResumeForPrompt(data), null, 2)}`,
  ];

  if (options.previousHtml) {
    parts.push(`当前 HTML（请在它的基础上修改，保持其他内容稳定）：\n${options.previousHtml}`);
  }

  if (options.instruction?.trim()) {
    parts.push(`用户修改指令：${options.instruction.trim()}`);
  }

  parts.push(
    [
      "输出要求：",
      "- 第一个字符必须是 <。",
      "- 不要输出 Markdown 代码块或解释。",
      "- 输出完整 HTML 文件，不是片段。",
      "- 所有 CSS 写在 head/style 中。",
      "- 保持 Project Pro 极简灰底项目作品集风格。",
    ].join("\n"),
  );

  return parts.join("\n\n");
}

function formatTemplatePackage() {
  const spec = projectProHtmlPackage;
  return [
    "# Project Pro HTML Template Package",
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
