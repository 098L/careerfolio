import assert from "node:assert/strict";
import test from "node:test";

import {
  createDefaultTemplateOverrides,
  hideTemplateModule,
  setTemplateImageOverride,
} from "./template-overrides.ts";

test("template overrides keep only template-specific state", () => {
  const overrides = createDefaultTemplateOverrides("growth-story");

  assert.equal(overrides.templateId, "growth-story");
  assert.deepEqual(overrides.hiddenModuleIds, []);
  assert.deepEqual(overrides.imageOverrides, {});
});

test("template overrides can replace images and hide modules", () => {
  const overrides = hideTemplateModule(
    setTemplateImageOverride(createDefaultTemplateOverrides("growth-story"), "project:0", {
      src: "https://example.com/project.png",
      alt: "Project image",
    }),
    "project:0",
  );

  assert.equal(overrides.imageOverrides["project:0"]?.src, "https://example.com/project.png");
  assert.deepEqual(overrides.hiddenModuleIds, ["project:0"]);
});
