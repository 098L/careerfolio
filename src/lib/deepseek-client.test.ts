import assert from "node:assert/strict";
import test from "node:test";

import { getDeepSeekModelName } from "./deepseek-client.ts";

test("getDeepSeekModelName defaults parse and compose to pro for demos", () => {
  const env = {};

  assert.equal(getDeepSeekModelName("parse", env), "deepseek-v4-pro");
  assert.equal(getDeepSeekModelName("compose", env), "deepseek-v4-pro");
});

test("getDeepSeekModelName supports explicit parse and compose model overrides", () => {
  const env = {
    DEEPSEEK_PARSE_MODEL: "deepseek-v4-flash",
    DEEPSEEK_COMPOSE_MODEL: "deepseek-v4-pro",
    DEEPSEEK_MODEL: "deepseek-v4-flash",
  };

  assert.equal(getDeepSeekModelName("parse", env), "deepseek-v4-flash");
  assert.equal(getDeepSeekModelName("compose", env), "deepseek-v4-pro");
});

test("getDeepSeekModelName lets html generation use pro while global default stays flash", () => {
  const env = {
    DEEPSEEK_HTML_MODEL: "deepseek-v4-pro",
    DEEPSEEK_MODEL: "deepseek-v4-flash",
  };

  assert.equal(getDeepSeekModelName("generate-html", env), "deepseek-v4-pro");
});
