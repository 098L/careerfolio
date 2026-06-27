import assert from "node:assert/strict";
import test from "node:test";

import {
  getOpenAICompatibleBaseURL,
  getOpenAICompatibleParseModel,
  isOpenAICompatibleParseConfigured,
} from "./openai-compatible-client.ts";

test("isOpenAICompatibleParseConfigured is true when OPENAI_API_KEY exists", () => {
  assert.equal(isOpenAICompatibleParseConfigured({ OPENAI_API_KEY: "sk-test" }), true);
  assert.equal(isOpenAICompatibleParseConfigured({ OPENAI_API_KEY: "" }), false);
  assert.equal(isOpenAICompatibleParseConfigured({}), false);
});

test("getOpenAICompatibleParseModel reads OPENAI_PARSE_MODEL with gpt-5.4 default", () => {
  assert.equal(getOpenAICompatibleParseModel({}), "gpt-5.4");
  assert.equal(getOpenAICompatibleParseModel({ OPENAI_PARSE_MODEL: "gpt-5.4-mini" }), "gpt-5.4-mini");
});

test("getOpenAICompatibleBaseURL reads third-party base URL", () => {
  assert.equal(getOpenAICompatibleBaseURL({ OPENAI_BASE_URL: "https://www.opcrouter.online/v1" }), "https://www.opcrouter.online/v1");
  assert.equal(getOpenAICompatibleBaseURL({}), undefined);
});
