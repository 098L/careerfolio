import assert from "node:assert/strict";
import test from "node:test";

import { growthStoryMeta } from "./growth-story/meta.ts";
import { growthWarmMeta } from "./growth-warm/meta.ts";
import { portfolioGridMeta } from "./portfolio-grid/meta.ts";
import { projectProMeta } from "./project-pro/meta.ts";
import { templateCategories, templateRegistry } from "./registry.ts";

test("template registry exposes the four concrete templates", () => {
  assert.deepEqual(templateRegistry.map((template) => template.id), [
    "project-pro",
    "growth-story",
    "growth-warm",
    "portfolio-grid",
  ]);
});

test("template categories keep three directions with six future slots", () => {
  assert.deepEqual(templateCategories.map((category) => category.id), ["project", "growth", "portfolio"]);
  assert.deepEqual(templateCategories.map((category) => category.slots.length), [2, 2, 2]);
  assert.equal(templateCategories.flatMap((category) => category.slots).filter((slot) => slot.status === "available").length, 4);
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
  assert.match(
    growthWarmMeta.source.url,
    /figma\.com\/design\/D5XwFdutkL36NZkMIhFKx9\/Portfolio--Community/,
  );
});
