import assert from "node:assert/strict";
import test from "node:test";

import type { ResumeData } from "@/types/resume";
import { buildProjectProViewModel } from "./project-pro-adapter.ts";

const resumeData: ResumeData = {
  profile: {
    name: "Zara Zhang",
    headline: "AI 产品实习生",
    summary: "关注 AI 产品和求职表达。",
    email: "zara@example.com",
  },
  education: [],
  experiences: [
    {
      company: "Campus Lab",
      role: "Product Intern",
      startDate: "2024",
      endDate: "2025",
      summary: "做用户研究。",
      highlights: ["访谈用户。"],
    },
  ],
  projects: [
    { title: "A", summary: "Project A", result: "Result A" },
    { title: "B", summary: "Project B", result: "Result B" },
    { title: "C", summary: "Project C", result: "Result C" },
  ],
  works: [],
  skills: [{ category: "Product", items: ["Research"] }],
  traits: [],
};

test("buildProjectProViewModel features first two projects and keeps remaining projects", () => {
  const viewModel = buildProjectProViewModel(resumeData);

  assert.equal(viewModel.featuredProjects.length, 2);
  assert.equal(viewModel.otherProjects.length, 1);
  assert.equal(viewModel.otherProjects[0]?.title, "C");
  assert.equal(viewModel.experiences.length, 1);
});

test("buildProjectProViewModel respects composition project order and hidden modules", () => {
  const viewModel = buildProjectProViewModel(resumeData, {
    templateId: "project-pro",
    imageOverrides: {},
    hiddenModuleIds: ["project:1"],
    composition: {
      featuredProjectTitles: ["C", "A"],
    },
  });

  assert.deepEqual(viewModel.featuredProjects.map((project) => project.title), ["C", "A"]);
  assert.equal(viewModel.otherProjects.length, 0);
});

test("buildProjectProViewModel keeps contact and default images safe", () => {
  const viewModel = buildProjectProViewModel(resumeData);

  assert.equal(viewModel.contactLinks[0]?.label, "Email");
  assert.match(viewModel.hero.image.src, /^https:\/\//);
});
