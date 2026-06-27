import { sampleResumeData } from "@/data/sampleResumeData";
import { extractResumeSourceFromFormData } from "@/lib/resume-input";
import { parseResumeWithLLM } from "@/lib/llm-resume-parser";
import type { ResumeParseResponse } from "@/lib/resume-parse-response";
import { isResumeSdkConfigured, parseResumeFileWithResumeSdk } from "@/lib/resumesdk-client";
import { recommendTemplate } from "@/lib/template-recommendation";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const startedAt = performance.now();
  let inputMs = 0;
  let llmMs = 0;
  let normalizeMs = 0;
  let llmRetry = false;

  try {
    const inputStartedAt = performance.now();
    const formData = await request.formData();
    const pdfFile = formData.get("pdfFile");

    if (pdfFile instanceof File && pdfFile.size > 0 && isResumeSdkConfigured()) {
      inputMs = elapsedMs(inputStartedAt);
      const resumeSdkStartedAt = performance.now();
      const parsed = await parseResumeFileWithResumeSdk(pdfFile);
      llmMs = elapsedMs(resumeSdkStartedAt);
      const recommendation = recommendTemplate(parsed.data);

      return Response.json({
        data: parsed.data,
        sourceText: parsed.sourceText,
        warnings: parsed.warnings,
        recommendation,
        inputKind: "pdf",
        usedFallback: false,
        diagnostics: {
          inputMs,
          pdfExtractMs: undefined,
          llmMs,
          llmProvider: "ResumeSDK",
          llmModel: "ResumeSDK Parser",
          inputMode: "file",
          normalizeMs,
          totalMs: elapsedMs(startedAt),
          llmRetry,
        },
      } satisfies ResumeParseResponse);
    }

    const source = await extractResumeSourceFromFormData(formData);
    inputMs = elapsedMs(inputStartedAt);

    const llmStartedAt = performance.now();
    const parsed = await parseResumeWithLLM(source.sourceText);
    llmMs = elapsedMs(llmStartedAt);
    normalizeMs = parsed.diagnostics.normalizeMs;
    llmRetry = parsed.diagnostics.llmRetry;

    const recommendation = recommendTemplate(parsed.data);

    return Response.json({
      data: parsed.data,
      sourceText: source.sourceText,
      warnings: [...source.warnings, ...parsed.warnings],
      recommendation,
      inputKind: source.inputKind,
      usedFallback: false,
      diagnostics: {
        inputMs,
        pdfExtractMs: source.inputKind === "pdf" ? inputMs : undefined,
        llmMs,
        llmProvider: parsed.diagnostics.llmProvider,
        llmModel: parsed.diagnostics.llmModel,
        inputMode: parsed.diagnostics.inputMode,
        normalizeMs,
        totalMs: elapsedMs(startedAt),
        llmRetry,
      },
    } satisfies ResumeParseResponse);
  } catch (error) {
    const recommendation = recommendTemplate(sampleResumeData);

    return Response.json({
      data: sampleResumeData,
      sourceText: "",
      warnings: [
        getErrorMessage(error),
        "已回退到示例数据，仍可继续体验模板生成流程。",
      ],
      recommendation,
      inputKind: "sample",
      usedFallback: true,
      diagnostics: {
        inputMs,
        llmMs,
        normalizeMs,
        totalMs: elapsedMs(startedAt),
        llmRetry,
      },
    } satisfies ResumeParseResponse);
  }
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "解析失败，请稍后重试。";
}

function elapsedMs(startedAt: number) {
  return Math.round(performance.now() - startedAt);
}
