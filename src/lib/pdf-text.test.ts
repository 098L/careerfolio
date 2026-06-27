import assert from "node:assert/strict";
import test from "node:test";

import { configurePdfWorkerForServer, formatPdfTextItems } from "./pdf-text.ts";

test("configurePdfWorkerForServer preloads the pdfjs worker handler", async () => {
  await configurePdfWorkerForServer();

  assert.ok(globalThis.pdfjsWorker?.WorkerMessageHandler);
});

test("formatPdfTextItems preserves likely line breaks from pdf coordinates", () => {
  const text = formatPdfTextItems([
    { str: "项目经历", transform: [1, 0, 0, 1, 72, 700] },
    { str: "AI 求职展示页生成器", transform: [1, 0, 0, 1, 72, 680] },
    { str: "设计 ResumeData 数据结构", transform: [1, 0, 0, 1, 92, 660] },
    { str: "构建模板推荐链路", transform: [1, 0, 0, 1, 92, 642] },
  ]);

  assert.equal(
    text,
    "项目经历\nAI 求职展示页生成器\n设计 ResumeData 数据结构\n构建模板推荐链路",
  );
});
