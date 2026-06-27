import assert from "node:assert/strict";
import test from "node:test";

import { buildGrowthStoryViewModel } from "./growth-story-adapter.ts";

const resumeData = {
  profile: {
    name: "Zara Zhang",
    headline: "AI 产品实习生",
    summary: "从用户研究、内容组织和 AI 工具原型中，沉淀面向真实求职场景的产品判断。",
    location: "Shanghai",
    email: "zara@example.com",
    links: [
      { label: "GitHub", url: "https://github.com/zara" },
      { label: "Portfolio", url: "https://zara.example.com" },
    ],
  },
  education: [
    {
      school: "Fudan University",
      major: "Information Management",
      startDate: "2021",
      endDate: "2025",
      highlights: ["AI product research", "human-computer interaction"],
    },
  ],
  experiences: [
    {
      company: "Campus Innovation Lab",
      role: "Product Research Intern",
      startDate: "2023",
      endDate: "2024",
      highlights: ["访谈 18 位校招生，整理求职展示痛点。"],
    },
    {
      company: "AI Study Group",
      role: "Project Lead",
      startDate: "2024",
      endDate: "Present",
      highlights: ["设计简历到展示页的内容结构。"],
    },
  ],
  projects: [
    {
      title: "AI 求职展示页生成器",
      period: "2026",
      summary: "把简历内容转化为可展示的个人主页。",
      result: "完成可演示 MVP。",
      tags: ["ResumeData", "Template", "AI Product"],
    },
    {
      title: "简历结构化研究",
      period: "2025",
      summary: "拆解 30 份校招简历中的展示资产。",
      result: "形成项目、作品、特质三类展示路径。",
      tags: ["Research", "Evaluation"],
    },
    {
      title: "作品集模板调研",
      period: "2025",
      summary: "比较 Figma 与开源模板的视觉表达。",
      result: "筛选出 3 类首发模板方向。",
      tags: ["Figma", "Portfolio"],
    },
  ],
  works: [],
  skills: [
    { category: "Product", items: ["User research", "Prompt chain", "Badcase analysis"] },
    { category: "Tools", items: ["Figma", "Notion", "Cursor"] },
  ],
  traits: [
    {
      title: "结构化表达",
      description: "能把复杂经历拆成面试官易读的信息层级。",
      evidence: "将求职展示页拆成项目、作品、特质三种路径。",
    },
    {
      title: "AI 产品判断",
      description: "关注模型输出如何被评估和修正。",
      evidence: "为简历解析设计 fallback 和 badcase 记录。",
    },
  ],
};

test("buildGrowthStoryViewModel keeps core story sections data-driven", () => {
  const viewModel = buildGrowthStoryViewModel(resumeData);

  assert.equal(viewModel.hero.name, "Zara Zhang");
  assert.equal(viewModel.hero.headline, "AI 产品实习生");
  assert.equal(viewModel.timeline.length, 3);
  assert.equal(viewModel.featuredProjects.length, 2);
  assert.equal(viewModel.otherProjects.length, 1);
  assert.equal(viewModel.contactLinks.length, 3);
});

test("buildGrowthStoryViewModel hides optional repeated sections when content is missing", () => {
  const viewModel = buildGrowthStoryViewModel({
    ...resumeData,
    experiences: [],
    projects: [],
    traits: [],
  });

  assert.equal(viewModel.timeline.length, 1);
  assert.equal(viewModel.traits.length, 0);
  assert.equal(viewModel.featuredProjects.length, 0);
  assert.equal(viewModel.otherProjects.length, 0);
});

test("buildGrowthStoryViewModel keeps template default images and honors hidden modules", () => {
  const viewModel = buildGrowthStoryViewModel(resumeData, {
    templateId: "growth-story",
    imageOverrides: {},
    hiddenModuleIds: ["project:0"],
  });

  assert.match(viewModel.hero.image.src, /^https:\/\//);
  assert.notEqual(viewModel.hero.image.src, resumeData.profile.avatarUrl);
  assert.equal(viewModel.featuredProjects.some((project) => project.id === "project:0"), false);
  assert.equal(viewModel.featuredProjects[0]?.id, "project:1");
});
