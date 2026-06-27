import assert from "node:assert/strict";
import test from "node:test";

import { growthStoryMeta } from "./growth-story/meta.ts";
import { portfolioGridMeta } from "./portfolio-grid/meta.ts";
import { projectProMeta } from "./project-pro/meta.ts";
import { templateRegistry } from "./registry.ts";

test("template registry exposes the three Figma-backed directions", () => {
  assert.deepEqual(templateRegistry.map((template) => template.id), [
    "project-pro",
    "growth-story",
    "portfolio-grid",
  ]);
});

test("template metadata records the user-provided Figma sources", () => {
  assert.match(
    portfolioGridMeta.source.url,
    /figma\.com\/site\/1i5A8apjfK9Kz0cUu6Lmg1\/Vibrant-Designer-Portfolio/,
  );
  assert.match(
    growthStoryMeta.source.url,
    /figma\.com\/design\/7GD2KOFr8sTH3QbSucxzR1\/Picto---Personal-Portfolio-Free-Template/,
  );
  assert.match(
    projectProMeta.source.url,
    /figma\.com\/design\/Yx1p0vnTortOHSfX6WscVU\/Portfolio-Website-Sample/,
  );
});
