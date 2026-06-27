import assert from "node:assert/strict";
import test from "node:test";

import { normalizeResumeData } from "./resume-normalizer.ts";

test("normalizeResumeData fills missing repeated sections and warns for missing core fields", () => {
  const result = normalizeResumeData({
    profile: {
      name: "Lin Chen",
      headline: "AI Product Intern",
      summary: "",
    },
    projects: [
      {
        title: "Resume Parser",
        summary: "Parsed resumes into structured fields.",
      },
    ],
  });

  assert.equal(result.data.profile.name, "Lin Chen");
  assert.equal(result.data.education.length, 0);
  assert.equal(result.data.experiences.length, 0);
  assert.equal(result.data.projects.length, 1);
  assert.equal(result.data.works.length, 0);
  assert.equal(result.data.skills.length, 0);
  assert.equal(result.data.traits.length, 0);
  assert.match(result.warnings.join("\n"), /联系方式/);
});

test("normalizeResumeData creates safe defaults when model output is sparse", () => {
  const result = normalizeResumeData({
    profile: {
      name: "",
    },
  });

  assert.equal(result.data.profile.name, "未识别姓名");
  assert.equal(result.data.profile.headline, "求职展示页候选人");
  assert.equal(result.data.profile.summary, "简历中暂未识别出稳定的个人摘要，可在生成后手动补充。");
  assert.match(result.warnings.join("\n"), /姓名/);
  assert.match(result.warnings.join("\n"), /项目经历/);
});
