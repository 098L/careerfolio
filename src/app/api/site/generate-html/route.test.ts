import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("generate-html route disables fixed-template fallback for generation diagnostics", async () => {
  const routeSource = await readFile(new URL("./route.ts", import.meta.url), "utf8");

  assert.doesNotMatch(routeSource, /fallbackMode:\s*["']render["']/);
  assert.match(routeSource, /fallbackMode:\s*["']error["']/);
  assert.match(routeSource, /llmTimeoutMs:\s*90_000/);
  assert.match(routeSource, /GenerateHtmlSiteError/);
});
