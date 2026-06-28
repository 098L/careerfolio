import assert from "node:assert/strict";
import test from "node:test";

test("template review data keeps the project-pro persona separate from other templates", async () => {
  const reviewDataModule = await import("./templateReviewData.ts");
  const getTemplateReviewData = reviewDataModule.getTemplateReviewData as unknown;

  assert.equal(typeof getTemplateReviewData, "function");

  if (typeof getTemplateReviewData !== "function") {
    return;
  }

  assert.equal(getTemplateReviewData("project-pro").profile.name, "Ella");
  assert.notEqual(getTemplateReviewData("growth-story").profile.name, "Ella");
  assert.notEqual(getTemplateReviewData("growth-warm").profile.name, "Ella");
  assert.notEqual(getTemplateReviewData("portfolio-grid").profile.name, "Ella");
});
