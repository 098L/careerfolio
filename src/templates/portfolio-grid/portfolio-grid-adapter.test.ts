import assert from "node:assert/strict";
import test from "node:test";

import type { ResumeData } from "@/types/resume";
import { buildPortfolioGridViewModel } from "./portfolio-grid-adapter.ts";

const resumeData: ResumeData = {
  profile: {
    name: "Zara Zhang",
    headline: "AI 产品实习生",
    summary: "关注 AI 产品和可视化表达。",
    email: "zara@example.com",
  },
  education: [],
  experiences: [],
  projects: [
    { title: "Case A", summary: "Project A", tags: ["AI"] },
    { title: "Case B", summary: "Project B", tags: ["Research"] },
  ],
  works: [
    { title: "Work 1", summary: "Visual work 1", link: "https://example.com/1" },
    { title: "Work 2", summary: "Visual work 2", link: "https://example.com/2" },
    { title: "Work 3", summary: "Visual work 3", link: "https://example.com/3" },
    { title: "Work 4", summary: "Visual work 4", link: "https://example.com/4" },
    { title: "Work 5", summary: "Visual work 5", link: "https://example.com/5" },
    { title: "Work 6", summary: "Visual work 6", link: "https://example.com/6" },
    { title: "Work 7", summary: "Visual work 7", link: "https://example.com/7" },
  ],
  skills: [],
  traits: [],
};

test("buildPortfolioGridViewModel features six works and keeps extra works", () => {
  const viewModel = buildPortfolioGridViewModel(resumeData);

  assert.equal(viewModel.featuredWorks.length, 6);
  assert.equal(viewModel.otherWorks.length, 1);
  assert.equal(viewModel.caseStudies.length, 2);
});

test("buildPortfolioGridViewModel falls back to projects when works are empty", () => {
  const viewModel = buildPortfolioGridViewModel({
    ...resumeData,
    works: [],
  });

  assert.deepEqual(viewModel.featuredWorks.map((work) => work.title), ["Case A", "Case B"]);
  assert.equal(viewModel.featuredWorks[0]?.source, "project");
});

test("buildPortfolioGridViewModel supports hidden gallery modules and image overrides", () => {
  const viewModel = buildPortfolioGridViewModel(resumeData, {
    templateId: "portfolio-grid",
    hiddenModuleIds: ["work:0"],
    imageOverrides: {
      "work:1": { src: "https://example.com/custom.png", alt: "Custom" },
    },
  });

  assert.equal(viewModel.featuredWorks[0]?.title, "Work 2");
  assert.equal(viewModel.featuredWorks[0]?.image.src, "https://example.com/custom.png");
});
