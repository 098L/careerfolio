import assert from "node:assert/strict";
import test from "node:test";

import type { ResumeData } from "@/types/resume";
import {
  addEditableSectionItem,
  defaultSkillGroups,
  ensureDefaultSkillGroups,
  removeEditableSectionItem,
  resolvePreviewGenerationMode,
} from "./preview-edit-model.ts";

const baseData: ResumeData = {
  profile: {
    name: "Test",
    headline: "Headline",
    summary: "",
  },
  education: [],
  experiences: [],
  projects: [
    {
      title: "Existing project",
      summary: "Summary",
      tags: [],
    },
  ],
  works: [],
  skills: [{ category: "Main Skills", items: ["React"] }],
  traits: [],
};

test("keeps the template skill groups even when the resume only has one skill bucket", () => {
  const groups = ensureDefaultSkillGroups(baseData.skills);

  assert.deepEqual(
    groups.map((group) => group.category),
    [...defaultSkillGroups],
  );
  assert.deepEqual(groups[0].items, []);
  assert.deepEqual(groups[1].items, ["React"]);
  assert.deepEqual(groups[2].items, []);
});

test("moves non-template skill buckets into Main Skills instead of dropping them", () => {
  const groups = ensureDefaultSkillGroups([
    { category: "Product", items: ["User research"] },
    { category: "AI", items: ["Prompt chain"] },
  ]);

  assert.deepEqual(groups[1].items, ["User research", "Prompt chain"]);
});

test("adds and removes project modules without mutating the original resume", () => {
  const withProject = addEditableSectionItem(baseData, "projects");

  assert.equal(baseData.projects.length, 1);
  assert.equal(withProject.projects.length, 2);
  assert.equal(withProject.projects[1].title, "新增项目");

  const removed = removeEditableSectionItem(withProject, "projects", 0);

  assert.equal(removed.projects.length, 1);
  assert.equal(removed.projects[0].title, "新增项目");
});

test("preview first render requests LLM composition unless a matching cached preview exists", () => {
  assert.equal(
    resolvePreviewGenerationMode({
      hasCachedPreview: true,
      hasInstruction: false,
      hasPreviousHtml: false,
    }),
    "restore-cache",
  );
  assert.equal(
    resolvePreviewGenerationMode({
      hasCachedPreview: false,
      hasInstruction: false,
      hasPreviousHtml: false,
    }),
    "request-llm",
  );
  assert.equal(
    resolvePreviewGenerationMode({
      hasCachedPreview: true,
      hasInstruction: true,
      hasPreviousHtml: false,
    }),
    "request-llm",
  );
});
