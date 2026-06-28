import type { ResumeData, SiteTemplateId, TemplateCategoryId, TemplateOverrides } from "@/types/resume";

export type ResumeParseDiagnostics = {
  inputMs: number;
  pdfExtractMs?: number;
  llmMs: number;
  llmProvider?: string;
  llmModel?: string;
  inputMode?: string;
  normalizeMs: number;
  totalMs: number;
  llmRetry: boolean;
};

export type ResumeParseResponse = {
  data: ResumeData;
  sourceText: string;
  warnings: string[];
  recommendation: {
    categoryId: TemplateCategoryId;
    templateId: SiteTemplateId;
    reason: string;
  };
  inputKind: "text" | "pdf" | "sample";
  usedFallback: boolean;
  diagnostics?: ResumeParseDiagnostics;
  templateOverrides?: TemplateOverrides;
};
