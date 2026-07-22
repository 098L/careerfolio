import assert from "node:assert/strict";
import test from "node:test";

import { resolvePreviewSrcDoc } from "./preview-src-doc.ts";

test("resolvePreviewSrcDoc keeps the last preview visible when generation errors", () => {
  const previousHtml = "<!DOCTYPE html><html><body>上一次成功预览</body></html>";

  const result = resolvePreviewSrcDoc({
    editing: false,
    errorHtml: previousHtml,
    loadingHtml: "<!DOCTYPE html><html><body>正在生成</body></html>",
    readyHtml: "",
    stateKind: "error",
    toEditableHtml: (html) => html,
  });

  assert.equal(result, previousHtml);
});

test("resolvePreviewSrcDoc shows an error document when generation fails before any preview exists", () => {
  const result = resolvePreviewSrcDoc({
    editing: false,
    errorHtml: "",
    errorMessage: "AI 内容编排超过 20 秒，未生成兜底 HTML。",
    loadingHtml: "<!DOCTYPE html><html><body>正在生成</body></html>",
    readyHtml: "",
    stateKind: "error",
    toEditableHtml: (html) => html,
  });

  assert.match(result, /生成失败/);
  assert.match(result, /AI 内容编排超过 20 秒/);
  assert.doesNotMatch(result, /正在生成/);
});
