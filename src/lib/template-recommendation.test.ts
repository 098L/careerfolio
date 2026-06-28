import assert from "node:assert/strict";
import test from "node:test";

import type { ResumeData } from "@/types/resume";
import { recommendTemplate } from "./template-recommendation.ts";

const baseResume: ResumeData = {
  profile: {
    name: "Zara Zhang",
    headline: "AI 产品实习生",
    summary: "关注 AI 产品和求职表达。",
  },
  education: [],
  experiences: [],
  projects: [],
  works: [],
  skills: [],
  traits: [],
};

test("recommendTemplate prefers portfolio grid when work links are strong", () => {
  const recommendation = recommendTemplate({
    ...baseResume,
    works: [
      { title: "Design System", link: "https://example.com", summary: "A visual system." },
      { title: "Prototype", imageUrl: "https://example.com/image.png", summary: "A demo." },
    ],
  });

  assert.equal(recommendation.categoryId, "portfolio");
  assert.equal(recommendation.templateId, "portfolio-grid");
  assert.match(recommendation.reason, /作品/);
});

test("recommendTemplate prefers growth story when traits outweigh projects", () => {
  const recommendation = recommendTemplate({
    ...baseResume,
    traits: [
      { title: "转向清晰", description: "从研究转向 AI 产品。" },
      { title: "结构化表达", description: "能整理复杂经历。" },
    ],
  });

  assert.equal(recommendation.categoryId, "growth");
  assert.equal(recommendation.templateId, "growth-story");
  assert.match(recommendation.reason, /成长/);
});

test("recommendTemplate falls back to project pro for project-heavy resumes", () => {
  const recommendation = recommendTemplate({
    ...baseResume,
    projects: [
      { title: "A", summary: "Project A" },
      { title: "B", summary: "Project B" },
      { title: "C", summary: "Project C" },
    ],
  });

  assert.equal(recommendation.categoryId, "project");
  assert.equal(recommendation.templateId, "project-pro");
  assert.match(recommendation.reason, /项目/);
});
