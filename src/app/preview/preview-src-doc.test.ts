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
