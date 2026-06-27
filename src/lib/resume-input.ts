import { extractTextFromPdfFile } from "./pdf-text.ts";

export type ResumeSourceInput = {
  sourceText: string;
  inputKind: "text" | "pdf";
  warnings: string[];
};

export async function extractResumeSourceFromFormData(formData: FormData): Promise<ResumeSourceInput> {
  const pastedText = readTextField(formData.get("resumeText"));

  if (pastedText) {
    return {
      sourceText: pastedText,
      inputKind: "text",
      warnings: [],
    };
  }

  const file = formData.get("pdfFile");

  if (file instanceof File && file.size > 0) {
    const result = await extractTextFromPdfFile(file);
    return {
      sourceText: result.sourceText,
      inputKind: "pdf",
      warnings: result.warnings,
    };
  }

  throw new Error("请粘贴简历文本，或上传一份文本型 PDF。");
}

function readTextField(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}
