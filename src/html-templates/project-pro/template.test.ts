import assert from "node:assert/strict";
import test from "node:test";

import { buildProjectProHtml } from "./template.ts";
import type { ResumeData } from "@/types/resume";

const resumeData: ResumeData = {
  profile: {
    name: "Ella",
    headline: "网络空间安全专业学生，寻找 AI 应用开发相关实习机会。",
    summary: "",
    email: "ella.chen@example.com",
    phone: "+86 138 0000 2026",
  },
  education: [
    {
      school: "复旦大学",
      degree: "本科",
      major: "网络工程",
      startDate: "2020.09",
      endDate: "2024.06",
      highlights: ["荣誉奖项：复旦大学优秀学生奖学金、校级优秀毕业生。"],
    },
  ],
  experiences: [
    {
      company: "上海闻星智能科技有限公司",
      role: "AI 应用开发实习生",
      startDate: "2025.06",
      endDate: "2025.09",
      summary: "参与企业知识库问答与智能检索产品的功能开发，负责前端页面实现、接口联调、问答结果展示优化和测试反馈整理。",
      highlights: [],
    },
  ],
  projects: [
    {
      title: "多 Agent 深度研究与报告生成系统",
      period: "2025.03 - 2025.06",
      role: "个人项目 / 上海",
      summary: "基于 LangGraph 架构，实现了一个面向复杂信息检索、证据整合、报告写作与质量校验的多 Agent 深度研究系统。",
      actions: [
        "系统将研究任务拆分给规划、检索、写作和审查四类专职 Agent 协作完成，支持多源检索、证据汇总、研究报告生成、结果审查与质量评估的完整闭环。",
        "负责核心 Agent 工作流设计、节点状态管理、WebSocket 流式输出、前端报告展示与 DeepEval 评估链路搭建，使复杂研究任务能够从用户问题稳定转化为结构化报告。",
      ],
      tags: ["LangGraph", "FastAPI", "WebSocket", "MCP", "Pydantic", "React", "Vite", "TypeScript", "DeepEval"],
    },
  ],
  works: [],
  skills: [
    { category: "开发工具", items: ["VS Code", "GitHub", "Figma"] },
    { category: "工程技能", items: ["Python", "TypeScript", "LangGraph"] },
  ],
  traits: [],
};

test("outputs a complete HTML document with marker class", () => {
  const html = buildProjectProHtml(resumeData);

  assert.ok(html.startsWith("<!DOCTYPE html>"));
  assert.match(html, /<html lang="zh-CN">/);
  assert.match(html, /<body class="cf-html-project-pro">/);
});

test("includes core facts and contact information", () => {
  const html = buildProjectProHtml(resumeData);

  assert.match(html, /Hello, I’m/);
  assert.match(html, /Ella/);
  assert.match(html, /多 Agent 深度研究与报告生成系统/);
  assert.match(html, /ella\.chen@example\.com/);
  assert.match(html, /\+86 138 0000 2026/);
});

test("uses composition refs to prioritize internship work as project proof", () => {
  const html = buildProjectProHtml(resumeData, {
    featuredProjectRefs: ["experience:0", "project:0"],
  });

  assert.ok(html.indexOf("上海闻星智能科技有限公司 / AI 应用开发实习生") < html.indexOf("多 Agent 深度研究与报告生成系统"));
});

test("uses LLM project card composition for title, meta, and summary paragraphs", () => {
  const html = buildProjectProHtml(resumeData, {
    featuredProjectRefs: ["experience:0", "project:0"],
    projectCards: [
      {
        ref: "experience:0",
        title: "智能座舱 Agent 架构升级项目",
        metaMain: "2025.06 - 2025.09",
        techStack: "上海闻星智能科技有限公司 - AI 应用开发实习生",
        bodyParagraphs: [
          "围绕智能检索产品的问答链路升级，梳理用户任务、异常问题和交互路径，把分散需求整理成可执行的功能迭代方案。",
          "负责前端页面实现、接口联调、结果展示优化和测试反馈整理，推动产品体验从可用走向更稳定、更清晰。",
        ],
      },
    ],
  });

  assert.match(html, /01 \/ 智能座舱 Agent 架构升级项目/);
  assert.match(html, /<p>2025\.06 - 2025\.09<\/p>/);
  assert.match(html, /<p class="project-tech-stack">上海闻星智能科技有限公司 - AI 应用开发实习生<\/p>/);
  assert.match(html, /围绕智能检索产品的问答链路升级/);
  assert.match(html, /推动产品体验从可用走向更稳定/);
});

test("uses heroIntro as the Project Pro hero adapted copy", () => {
  const html = buildProjectProHtml(resumeData, {
    heroHeadline: "AI 应用开发实习生",
    heroIntro: "我是一名网络工程背景的学生，正在寻找 AI 应用开发相关机会。关注 Agent、智能工具与产品体验设计，具备从场景拆解到效果评估的实践经验。",
  });

  assert.match(html, /AI 应用开发实习生/);
  assert.match(html, /关注 Agent、智能工具与产品体验设计/);
});

test("does not mechanically truncate project body copy", () => {
  const longParagraph = "围绕复杂信息检索与报告生成场景，构建规划、检索、写作和审查协作的多 Agent 工作流，覆盖任务拆解、证据汇总、质量校验和结果展示。";
  const html = buildProjectProHtml(resumeData, {
    featuredProjectRefs: ["project:0"],
    projectCards: [
      {
        ref: "project:0",
        bodyParagraphs: [
          longParagraph,
          "通过节点状态管理、流式输出和评估链路搭建，使用户问题能够稳定转化为结构化研究报告。",
        ],
      },
    ],
  });

  assert.match(html, new RegExp(longParagraph));
  assert.equal(html.includes(`${longParagraph.slice(0, 30)}…`), false);
});

test("splits project meta and tech stack into separate lines", () => {
  const html = buildProjectProHtml(resumeData);

  assert.match(html, /<div class="project-meta">/);
  assert.match(html, /2025\.03 - 2025\.06 · 个人项目 \/ 上海/);
  assert.match(html, /<p class="project-tech-stack">LangGraph \/ FastAPI/);
});

test("renders education degree and major beside school", () => {
  const html = buildProjectProHtml(resumeData);

  assert.match(html, /<div class="section-heading"><h3>复旦大学<\/h3><p class="section-subtitle">本科 \/ 网络工程<\/p><\/div>/);
});

test("does not include script, inline handlers, javascript URLs, or fake project links", () => {
  const html = buildProjectProHtml({
    ...resumeData,
    projects: [{ ...resumeData.projects[0], link: "javascript:alert(1)" }],
  });

  assert.equal(/<script/i.test(html), false);
  assert.equal(/onclick=/i.test(html), false);
  assert.equal(/onerror=/i.test(html), false);
  assert.equal(/javascript:/i.test(html), false);
  assert.equal(html.includes("查看项目详情"), false);
});

test("uses stable template images without visible placeholder numbers", () => {
  const html = buildProjectProHtml(resumeData);

  assert.equal(html.includes("images.unsplash.com"), true);
  assert.equal(html.includes("project-image-index"), false);
  assert.equal(html.includes(">01</span>"), false);
  assert.match(html, /\.project-image\{[^}]*height:360px/);
});

test("hides empty sections and empty nav items", () => {
  const html = buildProjectProHtml({
    ...resumeData,
    education: [],
    experiences: [],
    skills: [],
  });

  assert.equal(html.includes("学习经历"), false);
  assert.equal(html.includes("工作经历"), false);
  assert.equal(html.includes('href="#experience"'), false);
  assert.equal(html.includes('href="#skills"'), false);
});

test("keeps project-pro skill categories visible even when some are empty", () => {
  const html = buildProjectProHtml({
    ...resumeData,
    skills: [
      { category: "Main Software", items: [] },
      { category: "Main Skills", items: ["React"] },
      { category: "做事风格", items: [] },
    ],
  });

  assert.match(html, /Main Software/);
  assert.match(html, /Main Skills/);
  assert.match(html, /做事风格/);
});

test("keeps editable blank space for education details when summary is missing", () => {
  const html = buildProjectProHtml({
    ...resumeData,
    education: [{ ...resumeData.education[0], highlights: [] }],
    experiences: [],
  });

  assert.match(html, /class="section-summary section-summary-placeholder"/);
});
