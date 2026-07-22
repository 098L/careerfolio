import assert from "node:assert/strict";
import test from "node:test";

import { formatPreviewDiagnostics } from "./preview-diagnostics.ts";

test("formatPreviewDiagnostics summarizes generation mode, prompt size, and stage timings", () => {
  const labels = formatPreviewDiagnostics({
    mode: "ai-edit",
    totalMs: 21_345,
    usedLlm: false,
    usedFallback: true,
    promptChars: 18_781,
    promptSystemChars: 2_900,
    promptUserChars: 15_881,
    previousHtmlChars: 9_441,
    llmMs: 20_004,
    parseMs: 1,
    contentValidationMs: 2,
    renderMs: 4,
    htmlValidationMs: 5,
  });

  assert.deepEqual(labels, [
    "AI 对话",
    "总耗时 21.3s",
    "LLM 20.0s",
    "Prompt 18.8k 字",
    "当前 HTML 9.4k 字",
    "本地渲染 4ms",
    "HTML 校验 5ms",
    "已兜底",
  ]);
});
