import assert from "node:assert/strict";
import test from "node:test";

import { buildGrowthWarmViewModel } from "./view-model.ts";
import type { ResumeData } from "@/types/resume";

const resumeData: ResumeData = {
  profile: {
    name: "Zara Zhang",
    headline: "AI Product Intern",
    summary: "A student building AI career tools.",
    email: "zara@example.com",
  },
  education: [
    {
      school: "Design University",
      major: "Information Design",
      startDate: "2021",
      endDate: "2025",
      highlights: ["Human-centered research"],
    },
  ],
  experiences: [
    {
      company: "AI Lab",
      role: "Product Intern",
      startDate: "2024",
      endDate: "Present",
      summary: "Worked on AI workflow research.",
      highlights: ["Interviewed users"],
    },
  ],
  projects: [
    { title: "Careerfolio", summary: "Resume to portfolio generator.", result: "MVP complete" },
    { title: "Resume Parser", summary: "Structured resume extraction.", result: "More reliable fields" },
    { title: "Template Research", summary: "Compared visual directions.", result: "Three categories" },
  ],
  works: [],
  skills: [{ category: "Product", items: ["Research", "Information architecture"] }],
  traits: [
    { title: "Structured", description: "Can turn messy material into a clear system." },
    { title: "Persistent", description: "Keeps moving through ambiguity." },
  ],
};

test("buildGrowthWarmViewModel keeps growth story content dynamic", () => {
  const viewModel = buildGrowthWarmViewModel(resumeData);

  assert.equal(viewModel.hero.name, "Zara Zhang");
  assert.equal(viewModel.timeline.length, 2);
  assert.equal(viewModel.featuredProjects.length, 2);
  assert.equal(viewModel.otherProjects.length, 1);
  assert.equal(viewModel.traits.length, 2);
});

test("buildGrowthWarmViewModel honors composition project order", () => {
  const viewModel = buildGrowthWarmViewModel(resumeData, {
    composition: {
      featuredProjectTitles: ["Template Research", "Careerfolio"],
    },
  });

  assert.match(viewModel.hero.image.src, /^https:\/\//);
  assert.equal(viewModel.timeline.length, 2);
  assert.deepEqual(viewModel.featuredProjects.map((project) => project.title), ["Template Research", "Careerfolio"]);
});
