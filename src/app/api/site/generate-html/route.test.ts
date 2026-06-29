import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("generate-html route keeps fixed-template fallback enabled for P0 demos", async () => {
  const routeSource = await readFile(new URL("./route.ts", import.meta.url), "utf8");

  assert.doesNotMatch(routeSource, /fallbackMode:\s*["']error["']/);
  assert.match(routeSource, /fallbackMode:\s*["']render["']/);
  assert.match(routeSource, /llmTimeoutMs:\s*20_000/);
});
