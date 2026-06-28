import assert from "node:assert/strict";
import test from "node:test";

import { buildGrowthStoryHtml } from "./template.ts";
import type { ResumeData } from "@/types/resume";

const chineseResumeData: ResumeData = {
  profile: {
    name: "陈予安",
    headline: "产品运营实习生",
    summary: "关注真实用户场景，擅长把调研观察、活动复盘和内容策略整理成清晰的成长故事。",
    email: "yuan@example.com",
  },
  education: [
    { school: "浙江大学", degree: "本科", major: "新闻传播学", startDate: "2022", endDate: "2026", highlights: ["用户研究与内容策划。"] },
  ],
  experiences: [
    { company: "青禾内容实验室", role: "产品运营实习生", startDate: "2025", endDate: "2026", summary: "参与用户反馈整理与活动复盘。", highlights: [] },
  ],
  projects: [
    { title: "学习社群新手引导优化", summary: "梳理欢迎流程、任务提示和内容推荐路径。", tags: ["用户增长"] },
  ],
  works: [],
  skills: [{ category: "Main Skills", items: ["用户访谈", "活动复盘"] }],
  traits: [],
};

test("growth-story renders the confirmed Ruby visual structure for Chinese resumes", () => {
  const html = buildGrowthStoryHtml(chineseResumeData);

  assert.match(html, /cf-html-growth-story/);
  assert.match(html, /hero-wrap/);
  assert.match(html, /about-card/);
  assert.match(html, /path-item/);
  assert.match(html, /section-gray/);
  assert.match(html, /strengths-wrap/);
  assert.match(html, /首页/);
  assert.match(html, /关于我/);
  assert.match(html, /联系我/);
  assert.match(html, /成长阶段/);
  assert.match(html, /项目证明/);
  assert.equal(html.includes("professional learner"), false);
  assert.equal(html.includes("This template turns"), false);
  assert.equal(html.includes("Projects become proof cards"), false);
});

test("growth-story hides empty project and strength navigation instead of rendering fake sections", () => {
  const html = buildGrowthStoryHtml({
    ...chineseResumeData,
    projects: [],
    skills: [],
  });

  assert.equal(html.includes('href="#portfolio"'), false);
  assert.equal(html.includes('id="portfolio"'), false);
  assert.equal(html.includes('href="#strengths"'), false);
  assert.equal(html.includes('id="strengths"'), false);
  assert.equal(html.includes("查看项目"), false);
  assert.equal(html.includes("View Case"), false);
});
