import assert from "node:assert/strict";
import test from "node:test";

import { buildGrowthWarmHtml } from "./template.ts";
import type { ResumeData, TemplateComposition } from "@/types/resume";

const resumeData: ResumeData = {
  profile: {
    name: "Ella",
    headline: "网络空间安全专业学生，寻找 AI 应用开发、Agent 工程或产品工程相关实习机会。",
    summary: "相比单纯罗列经历，我更希望用成长路径说明：如何从安全专业训练出发，逐步把 AI 工具、Agent 工作流和产品工程结合起来，把模糊想法拆成能运行、能验证、能持续迭代的原型。",
    email: "ella.chen@example.com",
    phone: "+86 138 0000 2026",
    links: [{ label: "GitHub", url: "https://github.com/ella-ai" }],
  },
  education: [
    {
      school: "复旦大学",
      degree: "本科",
      major: "网络工程",
      startDate: "2020",
      endDate: "2024",
      highlights: ["本科阶段系统学习网络工程、操作系统、数据库与安全基础，习惯从链路、边界、异常和可靠性角度理解技术问题。"],
    },
    {
      school: "复旦大学",
      degree: "硕士",
      major: "网络与信息安全",
      startDate: "2024",
      endDate: "2027",
      highlights: ["研究生阶段接触人工智能安全、自然语言处理与分布式系统，并开始用 FastAPI、React、RAG 和 Agent 框架搭建个人项目。"],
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
      actions: ["系统将研究任务拆分给规划、检索、写作和审查四类专职 Agent 协作完成，支持多源检索、证据汇总、研究报告生成、结果审查与质量评估的完整闭环。"],
      tags: ["LangGraph", "FastAPI", "WebSocket", "DeepEval"],
    },
    {
      title: "基于 nanobot 的个人生活助手",
      period: "2025.01 - 2025.04",
      summary: "基于开源 Agent 框架 nanobot 进行二次开发，构建面向个人日常生活场景的长期运行 AI Agent。",
      actions: ["系统支持每日定时推送日程与天气建议、重要事项提醒、邮件摘要、任务打卡以及 Dashboard 可视化管理。"],
      tags: ["FastAPI", "SQLite", "RAG", "FAISS"],
    },
  ],
  works: [],
  skills: [
    { category: "主要软件", items: ["VS Code", "GitHub", "Figma"] },
    { category: "核心技能", items: ["Python", "TypeScript", "React"] },
  ],
  traits: [
    {
      title: "系统拆解",
      description: "习惯先拆清楚链路、边界和异常，再进入方案实现。",
      evidence: "来自网络安全训练和多 Agent 项目中的节点状态设计。",
    },
    {
      title: "原型意识",
      description: "更愿意把想法先做成可以试用的版本，再根据反馈迭代。",
      evidence: "个人生活助手和研究报告系统均完成了前后端闭环。",
    },
  ],
};

test("outputs a complete HTML document with marker class", () => {
  const html = buildGrowthWarmHtml(resumeData);

  assert.ok(html.startsWith("<!DOCTYPE html>"));
  assert.match(html, /<html lang="zh-CN">/);
  assert.match(html, /<body class="cf-html-growth-warm">/);
});

test("includes core facts, growth content, projects, traits, and contact information", () => {
  const html = buildGrowthWarmHtml(resumeData);

  assert.match(html, /Ella/);
  assert.match(html, /AI Application/);
  assert.match(html, /about\./);
  assert.match(html, /复旦大学/);
  assert.match(html, /多 Agent 深度研究与报告生成系统/);
  assert.match(html, /系统拆解/);
  assert.match(html, /ella\.chen@example\.com/);
  assert.match(html, /\+86 138 0000 2026/);
});

test("uses composition to control hero, about, growth path, project order, and trait cards", () => {
  const composition: TemplateComposition = {
    heroKicker: "你好，我是 Ella",
    heroHeadline: "用 AI 做出\n可运行的东西",
    heroSubline: "正在寻找 AI 应用开发相关实习机会。",
    about: "这是一段经过 LLM 压缩后的成长叙事。",
    growthPath: [
      { period: "2020 - 2024", title: "建立系统视角", description: "从安全训练中建立链路、边界和可靠性意识。" },
      { period: "2025 - Present", title: "转向可用 AI 应用", description: "通过 Agent 项目把想法落成可运行原型。" },
    ],
    selectedProjectTitles: ["基于 nanobot 的个人生活助手", "多 Agent 深度研究与报告生成系统"],
    traitCards: [
      { title: "把复杂问题拆开", description: "先拆链路，再做原型。", evidence: "对应多 Agent 项目中的规划、检索、写作和审查节点。" },
    ],
  };
  const html = buildGrowthWarmHtml(resumeData, composition);

  assert.match(html, /用 AI 做出/);
  assert.match(html, /这是一段经过 LLM 压缩后的成长叙事/);
  assert.match(html, /建立系统视角/);
  assert.ok(html.indexOf("基于 nanobot 的个人生活助手") < html.indexOf("多 Agent 深度研究与报告生成系统"));
  assert.match(html, /把复杂问题拆开/);
});

test("renders imageUrl when provided and warm visual placeholder when missing", () => {
  const withImage = buildGrowthWarmHtml({
    ...resumeData,
    projects: [{ ...resumeData.projects[0], imageUrl: "https://example.com/project.png" }],
  });
  const withoutImage = buildGrowthWarmHtml(resumeData);

  assert.match(withImage, /<img src="https:\/\/example\.com\/project\.png"/);
  assert.match(withoutImage, /class="work-placeholder"/);
});

test("hides empty sections and nav items", () => {
  const html = buildGrowthWarmHtml({
    ...resumeData,
    profile: { ...resumeData.profile, summary: "", email: "", phone: "", links: [] },
    education: [],
    experiences: [],
    projects: [],
    works: [],
    traits: [],
  });

  assert.equal(html.includes("work."), false);
  assert.equal(html.includes("traits."), false);
  assert.equal(html.includes('href="#work"'), false);
  assert.equal(html.includes('href="#traits"'), false);
});

test("does not include script, inline handlers, javascript URLs, or unsafe image URLs", () => {
  const html = buildGrowthWarmHtml({
    ...resumeData,
    profile: {
      ...resumeData.profile,
      avatarUrl: "javascript:alert(1)",
      links: [{ label: "Bad", url: "javascript:alert(1)" }],
    },
    projects: [{ ...resumeData.projects[0], link: "javascript:alert(1)", imageUrl: "javascript:alert(1)" }],
  });

  assert.equal(/<script/i.test(html), false);
  assert.equal(/onclick=/i.test(html), false);
  assert.equal(/onerror=/i.test(html), false);
  assert.equal(/javascript:/i.test(html), false);
  assert.equal(html.includes("查看作品"), false);
});

test("keeps section titles orange in CSS", () => {
  const html = buildGrowthWarmHtml(resumeData);

  assert.match(html, /--gw-orange:#ff8a1f/);
  assert.match(html, /\.section-title\{[^}]*color:var\(--gw-orange\)/);
});
