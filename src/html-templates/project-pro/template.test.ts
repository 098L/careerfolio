import assert from "node:assert/strict";
import test from "node:test";

import { buildProjectProHtml } from "./template.ts";
import type { ResumeData } from "@/types/resume";

const resumeData: ResumeData = {
  profile: {
    name: "Zara Zhang",
    headline: "AI 产品实习生",
    summary: "关注 AI 求职表达。",
    email: "zara@example.com",
  },
  education: [],
  experiences: [
    {
      company: "Tencent AI Lab",
      role: "AI Product Intern",
      startDate: "2025",
      endDate: "2026",
      summary: "负责 AI 产品功能调研和 badcase 分析。",
      highlights: [
        "访谈用户并沉淀需求。",
        "整理模型输出问题并推动优化。",
        "与研发协作验证 prompt 改动。",
      ],
    },
  ],
  projects: [
    {
      title: "个人作品集生成器",
      summary: "把简历转成展示页。",
      result: "完成 MVP。",
    },
  ],
  works: [],
  skills: [],
  traits: [],
};

test("buildProjectProHtml treats internships as project proof before personal projects", () => {
  const html = buildProjectProHtml(resumeData);

  assert.ok(html.indexOf("Tencent AI Lab") < html.indexOf("个人作品集生成器"));
});

test("buildProjectProHtml keeps work experience summaries concise", () => {
  const html = buildProjectProHtml(resumeData);

  assert.equal(html.includes("与研发协作验证 prompt 改动。"), false);
  assert.equal(html.includes("负责 AI 产品功能调研和 badcase 分析。"), true);
});
