import assert from "node:assert/strict";
import test from "node:test";

import { extractResumeSourceFromFormData } from "./resume-input.ts";

test("extractResumeSourceFromFormData uses pasted resume text before uploaded files", async () => {
  const formData = new FormData();
  formData.set("resumeText", "  Zara Zhang\nAI Product Intern  ");
  formData.set("pdfFile", new File(["not a pdf"], "resume.pdf", { type: "application/pdf" }));

  const result = await extractResumeSourceFromFormData(formData);

  assert.equal(result.sourceText, "Zara Zhang\nAI Product Intern");
  assert.equal(result.inputKind, "text");
  assert.equal(result.warnings.length, 0);
});

test("extractResumeSourceFromFormData rejects non-pdf uploads", async () => {
  const formData = new FormData();
  formData.set("pdfFile", new File(["hello"], "resume.txt", { type: "text/plain" }));

  await assert.rejects(
    () => extractResumeSourceFromFormData(formData),
    /请上传 PDF 文件/,
  );
});
