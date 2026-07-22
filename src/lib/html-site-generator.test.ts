import assert from "node:assert/strict";
import test from "node:test";

import { GenerateHtmlSiteError, generateHtmlSite } from "./html-site-generator.ts";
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
      return JSON.stringify({
        heroHeadline: "AI 产品实习生",
        heroIntro: "我关注 AI 工具如何进入真实求职场景，正在寻找 AI 产品相关实习机会。过往实践围绕简历表达与个人网站生成展开，重视需求拆解与效果验证。",
      });
    },
  });

  assert.equal(result.html.startsWith("<!DOCTYPE html>"), true);
  assert.equal(result.diagnostics.usedFallback, false);
  assert.equal(seenMessages.some((message) => message.content.includes("Project Pro HTML Template Package")), true);
  assert.equal(seenMessages.some((message) => message.content.includes("极简项目型模板")), true);
});

test("generateHtmlSite splits project-pro first render into focused pro composition calls", async () => {
  let llmCalls = 0;
  const seenMessages: Array<{ role: string; content: string }> = [];

  const result = await generateHtmlSite(resumeData, "project-pro", {
    completeHtml: async (messages) => {
      llmCalls++;
      seenMessages.push(...messages);
      const prompt = messages.map((message) => message.content).join("\n");
      if (prompt.includes("hero-only")) {
        return JSON.stringify({
          heroHeadline: "LLM 编排后的 AI 产品定位",
          heroIntro: "我关注 AI 工具如何进入真实求职场景，正在寻找 AI 产品相关实习机会。过往实践围绕简历表达与个人网站生成展开，重视需求拆解与效果验证。",
        });
      }

      return JSON.stringify({
        featuredProjectRefs: ["experience:0", "project:0"],
        projectCards: [
          {
            ref: "experience:0",
            title: "实习项目证明",
            bodyParagraphs: [
              "围绕校招生求职表达场景，拆解用户在简历转展示页过程中的内容组织问题。",
              "通过用户研究和产品验证沉淀生成链路，让面试官能更快理解项目价值。",
            ],
          },
        ],
      });
    },
  });

  assert.equal(llmCalls, 2);
  assert.equal(result.diagnostics.usedLlm, true);
  assert.equal(result.diagnostics.usedFallback, false);
  assert.equal(result.html.includes("LLM 编排后的 AI 产品定位"), true);
  assert.equal(result.html.includes("实习项目证明"), true);
  assert.equal(result.html.includes("AI 求职展示页生成器"), true);
  assert.equal(result.html.includes("cf-html-project-pro"), true);

  const prompt = seenMessages.map((message) => message.content).join("\n");
  assert.equal(prompt.includes("Project Pro compact composition contract"), true);
  assert.equal(prompt.includes("hero-only"), true);
  assert.equal(prompt.includes("project-cards-only"), true);
  assert.equal(prompt.includes("Project Pro HTML Template Package"), false);
  assert.equal(prompt.includes("Visual DNA"), false);
  assert.equal(prompt.includes("CSS Contract"), false);
  assert.equal(prompt.includes("Hard Rules"), false);
  assert.equal(prompt.includes("projectCandidates"), true);
  assert.equal(result.diagnostics.promptChars < 6_000, true);
});

test("generateHtmlSite reports prompt and stage diagnostics", async () => {
  const previousHtml = "<!DOCTYPE html><html><body><h1>Zara Zhang</h1></body></html>";
  const result = await generateHtmlSite(resumeData, "project-pro", {
    instruction: "强化项目表达",
    previousHtml,
    completeHtml: async () =>
      JSON.stringify({
        heroHeadline: "AI 产品实习生",
        heroIntro: "我关注 AI 工具如何进入真实求职场景，正在寻找 AI 产品相关实习机会。过往实践围绕简历表达与个人网站生成展开，重视需求拆解与效果验证。",
      }),
  });

  assert.equal(result.diagnostics.mode, "ai-edit");
  assert.equal(result.diagnostics.usedLlm, true);
  assert.equal(result.diagnostics.usedFallback, false);
  assert.equal(result.diagnostics.promptChars > 0, true);
  assert.equal(result.diagnostics.promptSystemChars > 0, true);
  assert.equal(result.diagnostics.promptUserChars > result.diagnostics.promptSystemChars, true);
  assert.equal(result.diagnostics.previousHtmlChars, previousHtml.length);
  assert.equal(typeof result.diagnostics.llmMs, "number");
  assert.equal(typeof result.diagnostics.renderMs, "number");
  assert.equal(typeof result.diagnostics.htmlValidationMs, "number");
});

test("generateHtmlSite normalizes partial API resume data before strict rendering", async () => {
  const partialData = {
    profile: { name: "Zara Zhang", headline: "AI 产品实习生", summary: "关注 AI 工具。", email: "zara@example.com" },
    education: [],
    experiences: [
      {
        company: "Campus Innovation Lab",
        role: "Product Research Intern",
        summary: "围绕校招生求职表达做用户研究。",
      },
    ],
    projects: [
      {
        title: "AI 求职展示页生成器",
        summary: "把简历内容转化为可展示的个人主页。",
        tags: ["AI Product"],
      },
    ],
    works: [],
    skills: [],
    traits: [],
  } as ResumeData;

  const result = await generateHtmlSite(partialData, "project-pro", {
    fallbackMode: "error",
    completeHtml: async () =>
      JSON.stringify({
        heroHeadline: "运行时数据归一化后的内容编排",
        heroIntro: "我关注 AI 工具如何进入真实求职场景，正在寻找 AI 产品相关实习机会。过往实践围绕简历表达展开，重视需求拆解与效果验证。",
      }),
  });

  assert.equal(result.diagnostics.usedFallback, false);
  assert.equal(result.html.includes("运行时数据归一化后的内容编排"), true);
  assert.equal(result.html.includes("cf-html-project-pro"), true);
});

test("generateHtmlSite uses LLM composition with locked renderers for all concrete templates on first render", async () => {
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
        return JSON.stringify({
          heroHeadline: `${templateId} 首次 LLM 编排`,
          heroIntro: "我关注 AI 工具如何进入真实求职场景，正在寻找 AI 产品相关实习机会。过往实践围绕简历表达与个人网站生成展开，重视需求拆解与效果验证。",
        });
      },
    });

    assert.equal(llmCalls, templateId === "project-pro" ? 2 : 1, `${templateId} should call the LLM for first render`);
    assert.equal(result.diagnostics.usedLlm, true);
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
        heroIntro: "我关注 AI 工具如何进入真实求职场景，正在寻找 AI 产品相关实习机会。过往实践围绕简历表达与个人网站生成展开，重视需求拆解与效果验证。",
        featuredProjectTitles: ["AI 求职展示页生成器"],
      });
    },
  });

  assert.equal(seenMessages.some((message) => message.content.includes(previousHtml)), true);
  assert.equal(seenMessages.some((message) => message.content.includes("突出第二个项目")), true);
  assert.equal(result.html.includes("cf-html-project-pro"), true);
  assert.equal(result.html.includes("AI 产品实习生，擅长把复杂项目讲清楚"), true);
});

test("generateHtmlSite renders LLM-composed project cards", async () => {
  const result = await generateHtmlSite(resumeData, "project-pro", {
    completeHtml: async () =>
      JSON.stringify({
        heroIntro: "我关注 AI 工具如何进入真实求职场景，正在寻找 AI 产品相关实习机会。过往实践围绕简历表达与个人网站生成展开，重视需求拆解与效果验证。",
        featuredProjectRefs: ["experience:0", "project:0"],
        projectCards: [
          {
            ref: "experience:0",
            title: "智能座舱 Agent 架构升级项目",
            metaMain: "2025.09 - 2026.02",
            techStack: "蔚来 - AI 产品实习生",
            bodyParagraphs: [
              "围绕车载语音助手的 Agent 架构升级，梳理从用户意图识别到任务执行的完整链路。",
              "将实习经历中的产品调研、badcase 分析和跨团队协作压缩成面试官能快速理解的项目叙事。",
            ],
          },
        ],
      }),
  });

  assert.equal(result.diagnostics.usedLlm, true);
  assert.match(result.html, /01 \/ 智能座舱 Agent 架构升级项目/);
  assert.match(result.html, /蔚来 - AI 产品实习生/);
  assert.match(result.html, /围绕车载语音助手的 Agent 架构升级/);
});

test("generateHtmlSite locally adapts invalid project-pro copy without a second LLM repair call", async () => {
  let llmCalls = 0;
  const seenMessages: Array<{ role: string; content: string }> = [];

  const result = await generateHtmlSite(resumeData, "project-pro", {
    completeHtml: async (messages) => {
      llmCalls++;
      seenMessages.push(...messages);

      return JSON.stringify({
        heroIntro: "本人具有较强的 AI 产品能力，熟练掌握很多技能。",
        featuredProjectRefs: ["project:0"],
        projectCards: [
          {
            ref: "project:0",
            title: "AI 求职展示页生成器",
            metaMain: "2026",
            techStack: "AI Product",
            bodyParagraphs: ["我负责把简历内容转化为网页展示，但这段话明显没有压缩完……"],
          },
        ],
      });
    },
  });

  const prompt = seenMessages.map((message) => message.content).join("\n");
  assert.equal(llmCalls, 2);
  assert.equal(prompt.includes("内容适配校验失败原因"), false);
  assert.equal(result.diagnostics.usedLlm, true);
  assert.equal(result.diagnostics.usedFallback, false);
  assert.match(result.html, /AI 求职展示页生成器/);
  assert.equal(result.html.includes("我负责"), false);
  assert.equal(result.html.includes("……"), false);
  assert.equal(result.html.includes("本人具有较强"), false);
});

test("generateHtmlSite locally rewrites field-stacked machine-like project-pro hero intro", async () => {
  let llmCalls = 0;

  const result = await generateHtmlSite(resumeData, "project-pro", {
    completeHtml: async () => {
      llmCalls++;
      return JSON.stringify({
        heroIntro: "AI产品经理，建筑学智能设计硕士在读，专注于AI Agent应用与产品体验设计。具备完整的Agent从0到1落地经验，熟悉效果评测与链路优化。",
        featuredProjectRefs: ["project:0"],
      });
    },
  });

  assert.equal(llmCalls, 2);
  assert.equal(result.diagnostics.usedFallback, false);
  assert.equal(result.html.includes("AI产品经理，建筑学智能设计硕士在读"), false);
  assert.equal(result.html.includes("专注于AI Agent应用与产品体验设计"), false);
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

test("generateHtmlSite falls back when first-render composition is invalid JSON", async () => {
  const result = await generateHtmlSite(resumeData, "project-pro", {
    completeHtml: async () => "not json",
  });

  assert.equal(result.html.includes("cf-html-project-pro"), true);
  assert.equal(result.diagnostics.usedLlm, false);
  assert.equal(result.diagnostics.usedFallback, true);
  assert.equal(result.warnings.some((warning) => warning.includes("合法 JSON")), true);
});

test("generateHtmlSite can reject invalid composition instead of rendering fixed fallback HTML", async () => {
  await assert.rejects(
    () =>
      generateHtmlSite(resumeData, "project-pro", {
        fallbackMode: "error",
        completeHtml: async () => "not json",
      }),
    (error) => {
      assert.equal(error instanceof GenerateHtmlSiteError, true);
      const siteError = error as GenerateHtmlSiteError;
      assert.equal(siteError.diagnostics.usedFallback, false);
      assert.equal(siteError.warnings.some((warning) => warning.includes("合法 JSON")), true);
      return true;
    },
  );
});

test("generateHtmlSite falls back to project-pro for unknown template ids", async () => {
  const result = await generateHtmlSite(resumeData, "unknown-template", {
    completeHtml: async () => JSON.stringify({
      heroHeadline: "未知模板也使用固定渲染器",
      heroIntro: "我关注 AI 工具如何进入真实求职场景，正在寻找 AI 产品相关实习机会。过往实践围绕简历表达与个人网站生成展开，重视需求拆解与效果验证。",
    }),
  });

  assert.equal(result.html.includes("cf-html-project-pro"), true);
  assert.equal(result.html.includes("未知模板也使用固定渲染器"), true);
  assert.equal(result.diagnostics.usedLlm, true);
  assert.equal(result.diagnostics.usedFallback, false);
  assert.equal(result.warnings.some((warning) => warning.includes("未识别所选模板")), true);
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

test("generateHtmlSite falls back when LLM composition exceeds the timeout", async () => {
  const result = await generateHtmlSite(resumeData, "project-pro", {
    instruction: "把表达改得更成熟",
    previousHtml: "<!DOCTYPE html><html><body><h1>Zara Zhang</h1></body></html>",
    llmTimeoutMs: 1,
    completeHtml: async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      return JSON.stringify({
        heroHeadline: "慢速但有效的内容编排",
        heroIntro: "我关注 AI 工具如何进入真实求职场景，正在寻找 AI 产品相关实习机会。过往实践围绕简历表达与个人网站生成展开，重视需求拆解与效果验证。",
      });
    },
  });

  assert.equal(result.html.includes("慢速但有效的内容编排"), false);
  assert.equal(result.html.includes("cf-html-project-pro"), true);
  assert.equal(result.diagnostics.usedLlm, false);
  assert.equal(result.diagnostics.usedFallback, true);
  assert.equal(result.warnings.some((warning) => warning.includes("超过 1 毫秒")), true);
});

test("generateHtmlSite reports timeout without fallback wording in error mode", async () => {
  await assert.rejects(
    generateHtmlSite(resumeData, "project-pro", {
      fallbackMode: "error",
      llmTimeoutMs: 1,
      completeHtml: async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        return "{}";
      },
    }),
    (error) => {
      assert.ok(error instanceof GenerateHtmlSiteError);
      assert.equal(error.diagnostics.usedFallback, false);
      assert.equal(error.warnings.some((warning) => warning.includes("未生成兜底 HTML")), true);
      assert.equal(error.warnings.some((warning) => warning.includes("已使用固定模板兜底")), false);
      return true;
    },
  );
});

test("project-pro prompt prioritizes internship projects over personal projects", async () => {
  const seenMessages: Array<{ role: string; content: string }> = [];

  await generateHtmlSite(resumeData, "project-pro", {
    completeHtml: async (messages) => {
      seenMessages.push(...messages);
      return generatedHtml();
    },
  });

  const prompt = seenMessages.map((message) => message.content).join("\n");
  assert.equal(prompt.includes("featuredProjectRefs"), true);
  assert.equal(prompt.includes("hero-only"), true);
  assert.equal(prompt.includes("project-cards-only"), true);
  assert.equal(prompt.includes("固定展示项目 refs"), true);
  assert.equal(prompt.includes("语义压缩"), true);
  assert.equal(prompt.includes("Project Pro HTML Template Package"), false);
});
