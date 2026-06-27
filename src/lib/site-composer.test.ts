import assert from "node:assert/strict";
import test from "node:test";

import { composeSiteTemplate } from "./site-composer.ts";

test("composeSiteTemplate normalizes model composition into template overrides", async () => {
  const result = await composeSiteTemplate(
    {
      profile: { name: "Zara", headline: "AI PM", summary: "Builds AI products." },
      education: [],
      experiences: [],
      projects: [{ title: "Parser", summary: "Parse resumes." }],
      works: [],
      skills: [],
      traits: [],
    },
    "growth-story",
    {
      completeJson: async () =>
        JSON.stringify({
          heroHeadline: "AI PM with evaluation habits",
          about: "Builds AI products through eval loops.",
          featuredProjectTitles: ["Parser"],
          timelineOrder: ["experience:0"],
        }),
    },
  );

  assert.equal(result.overrides.templateId, "growth-story");
  assert.equal(result.overrides.composition?.heroHeadline, "AI PM with evaluation habits");
  assert.deepEqual(result.overrides.composition?.featuredProjectTitles, ["Parser"]);
  assert.equal(result.warnings.length, 0);
});
