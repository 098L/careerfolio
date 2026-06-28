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
      department: "Product Team",
      role: "Product Intern",
      startDate: "2024",
      endDate: "2025",
      summary: "做用户研究。",
      highlights: ["访谈用户。"],
    },
  ],
  projects: [
    {
      title: "A",
      organization: "Studio A",
      location: "Shanghai",
      period: "2024.03 - 2024.06",
      summary: "Project A",
      result: "Result A",
      tags: ["Research", "Prototype"],
    },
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

test("buildProjectProViewModel exposes project meta, education, and nonduplicated summary", () => {
  const viewModel = buildProjectProViewModel({
    ...resumeData,
    education: [
      {
        school: "南方城市大学",
        degree: "本科",
        major: "信息管理与信息系统",
        startDate: "2021.09",
        endDate: "2025.06",
        highlights: ["GPA 3.7 / 4.0", "校级创新项目负责人"],
      },
    ],
  });

  assert.equal(viewModel.featuredProjects[0]?.meta, "2024.03 - 2024.06 · Studio A / Shanghai");
  assert.equal(viewModel.featuredProjects[0]?.summary, "Project A");
  assert.equal(viewModel.featuredProjects[0]?.result, "Result A");
  assert.equal(viewModel.education.length, 1);
  assert.equal(viewModel.education[0]?.title, "南方城市大学");
});

test("buildProjectProViewModel uses plain project body paragraphs without keyword tags", () => {
  const viewModel = buildProjectProViewModel(resumeData);

  assert.deepEqual(viewModel.featuredProjects[0]?.bodyParagraphs, ["Project A", "Result A"]);
});

test("buildProjectProViewModel formats work titles as company, department, role", () => {
  const viewModel = buildProjectProViewModel(resumeData);

  assert.equal(viewModel.experiences[0]?.title, "Campus Lab - Product Team - Product Intern");
});
