import assert from "node:assert/strict";
import test from "node:test";

import { generateHtmlSite } from "./html-site-generator.ts";
import type { ResumeData } from "@/types/resume";
import type { SiteTemplateId } from "@/types/resume";

const resumeData: ResumeData = {
  profile: {
    name: "Zara Zhang",
    headline: "AI 产品实习生",
    summary: "关注 AI 工具如何帮助普通学生表达经历。",
    email: "zara@example.com",
  },
  education: [],
  experiences: [
    {
      company: "Campus Innovation Lab",
      role: "Product Research Intern",
      summary: "围绕校招生求职表达做用户研究。",
      highlights: [],
    },
  ],
  projects: [
    {
      title: "AI 求职展示页生成器",
      summary: "把简历内容转化为可展示的个人主页。",
      result: "完成可预览的 MVP 闭环。",
      tags: ["AI Product"],
    },
  ],
  works: [],
  skills: [],
  traits: [],
};

function generatedHtml(title = "AI 求职展示页生成器") {
  return `\`\`\`html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zara Zhang - 个人展示页</title>
</head>
<body>
<h1>Zara Zhang</h1>
<a href="mailto:zara@example.com">Email</a>
<section><h2>${title}</h2><p>AI 求职展示页生成器</p></section>
</body>
</html>
\`\`\``;
}

test("generateHtmlSite uses the selected template package prompt when regenerating from AI chat", async () => {
  const seenMessages: Array<{ role: string; content: string }> = [];
  const result = await generateHtmlSite(resumeData, "project-pro", {
    instruction: "强化项目表达",
    previousHtml: "<!DOCTYPE html><html><body><h1>Zara Zhang</h1></body></html>",
    completeHtml: async (messages) => {
      seenMessages.push(...messages);
      return JSON.stringify({ heroHeadline: "AI 产品实习生" });
    },
  });

  assert.equal(result.html.startsWith("<!DOCTYPE html>"), true);
  assert.equal(result.diagnostics.usedFallback, false);
  assert.equal(seenMessages.some((message) => message.content.includes("Project Pro HTML Template Package")), true);
  assert.equal(seenMessages.some((message) => message.content.includes("极简灰底项目作品集")), true);
});

test("generateHtmlSite uses the locked template renderer for first render", async () => {
  let llmCalls = 0;

  const result = await generateHtmlSite(resumeData, "project-pro", {
    completeHtml: async () => {
      llmCalls++;
      return generatedHtml("LLM should not render first page");
    },
  });

  assert.equal(llmCalls, 0);
  assert.equal(result.diagnostics.usedLlm, false);
  assert.equal(result.diagnostics.usedFallback, false);
  assert.equal(result.html.includes("AI 求职展示页生成器"), true);
  assert.equal(result.html.includes("project-item"), true);
});

test("generateHtmlSite uses locked renderers for all concrete templates on first render", async () => {
  const expectations: Array<[SiteTemplateId, string]> = [
    ["project-pro", "cf-html-project-pro"],
    ["growth-story", "cf-html-growth-story"],
    ["growth-warm", "cf-html-growth-warm"],
    ["portfolio-grid", "cf-html-portfolio-grid"],
  ];

  for (const [templateId, marker] of expectations) {
    let llmCalls = 0;
    const result = await generateHtmlSite(resumeData, templateId, {
      completeHtml: async () => {
        llmCalls++;
        return generatedHtml("LLM should not render first page");
      },
    });

    assert.equal(llmCalls, 0, `${templateId} should not call the LLM for first render`);
    assert.equal(result.diagnostics.usedLlm, false);
    assert.equal(result.diagnostics.usedFallback, false);
    assert.equal(result.html.includes(marker), true);
    assert.equal(result.html.includes("Zara Zhang"), true);
    assert.equal(result.html.includes("zara@example.com"), true);
  }
});

test("generateHtmlSite sends current HTML and instruction when regenerating from AI chat", async () => {
  const previousHtml = "<!DOCTYPE html><html><body><h1>Old</h1></body></html>";
  const seenMessages: Array<{ role: string; content: string }> = [];

  const result = await generateHtmlSite(resumeData, "project-pro", {
    instruction: "突出第二个项目",
    previousHtml,
    completeHtml: async (messages) => {
      seenMessages.push(...messages);
      return JSON.stringify({
        heroHeadline: "AI 产品实习生，擅长把复杂项目讲清楚",
        featuredProjectTitles: ["AI 求职展示页生成器"],
      });
    },
  });

  assert.equal(seenMessages.some((message) => message.content.includes(previousHtml)), true);
  assert.equal(seenMessages.some((message) => message.content.includes("突出第二个项目")), true);
  assert.equal(result.html.includes("cf-html-project-pro"), true);
  assert.equal(result.html.includes("AI 产品实习生，擅长把复杂项目讲清楚"), true);
});

test("generateHtmlSite ignores full HTML from AI chat and falls back to the locked renderer", async () => {
  const result = await generateHtmlSite(resumeData, "project-pro", {
    instruction: "自由改版成营销页",
    previousHtml: "<!DOCTYPE html><html><body><h1>Zara Zhang</h1></body></html>",
    completeHtml: async () => generatedHtml("LLM freeform redesign"),
  });

  assert.equal(result.html.includes("LLM freeform redesign"), false);
  assert.equal(result.html.includes("cf-html-project-pro"), true);
  assert.equal(result.diagnostics.usedFallback, true);
});

test("generateHtmlSite uses the selected non-project template package prompt when regenerating", async () => {
  const seenMessages: Array<{ role: string; content: string }> = [];

  await generateHtmlSite(resumeData, "portfolio-grid", {
    instruction: "突出作品视觉成果",
    previousHtml: "<!DOCTYPE html><html><body><h1>Zara Zhang</h1></body></html>",
    completeHtml: async (messages) => {
      seenMessages.push(...messages);
      return generatedHtml("AI 求职展示页生成器");
    },
  });

  const prompt = seenMessages.map((message) => message.content).join("\n");
  assert.equal(prompt.includes("Portfolio Grid HTML Template Package"), true);
  assert.equal(prompt.includes("多巴胺作品集"), true);
  assert.equal(prompt.includes("Project Pro HTML Template Package"), false);
});

test("generateHtmlSite does not abandon slow LLM HTML with a short timeout fallback", async () => {
  const result = await generateHtmlSite(resumeData, "project-pro", {
    instruction: "把表达改得更成熟",
    previousHtml: "<!DOCTYPE html><html><body><h1>Zara Zhang</h1></body></html>",
    llmTimeoutMs: 1,
    completeHtml: async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      return JSON.stringify({ heroHeadline: "慢速但有效的内容编排" });
    },
  });

  assert.equal(result.html.includes("慢速但有效的内容编排"), true);
  assert.equal(result.diagnostics.usedFallback, false);
});

test("project-pro prompt prioritizes internship projects over personal projects", async () => {
  const seenMessages: Array<{ role: string; content: string }> = [];

  await generateHtmlSite(resumeData, "project-pro", {
    instruction: "突出实习项目",
    previousHtml: "<!DOCTYPE html><html><body><h1>Zara Zhang</h1></body></html>",
    completeHtml: async (messages) => {
      seenMessages.push(...messages);
      return generatedHtml();
    },
  });

  const prompt = seenMessages.map((message) => message.content).join("\n");
  assert.equal(prompt.includes("实习项目比个人项目更优先"), true);
  assert.equal(prompt.includes("工作经历区只保留 1-2 句话"), true);
});
