import { GenerateHtmlSiteError, generateHtmlSite } from "@/lib/html-site-generator";
import type { ResumeData } from "@/types/resume";

export const runtime = "nodejs";
export const maxDuration = 180;

export async function POST(request: Request) {
  const startedAt = performance.now();
  let body: { data?: ResumeData; templateId?: string; instruction?: string; previousHtml?: string } = {};

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({
      html: "",
      warnings: ["请求体解析失败。"],
      diagnostics: { totalMs: Math.round(performance.now() - startedAt), usedLlm: false, usedFallback: false },
    }, { status: 400 });
  }

  try {
    if (!body.data) {
      throw new Error("缺少简历数据，无法生成展示页。");
    }

    const result = await generateHtmlSite(body.data, body.templateId || "project-pro", {
      fallbackMode: "error",
      instruction: body.instruction,
      llmTimeoutMs: 90_000,
      previousHtml: body.previousHtml,
    });

    logGenerateDiagnostics("success", result.diagnostics);
    return Response.json(result);
  } catch (error) {
    if (error instanceof GenerateHtmlSiteError) {
      logGenerateDiagnostics("error", error.diagnostics);
      return Response.json({
        html: "",
        warnings: error.warnings,
        diagnostics: error.diagnostics,
      }, { status: 500 });
    }

    const message = error instanceof Error ? error.message : "HTML 生成失败。";

    return Response.json({
      html: "",
      warnings: [message],
      diagnostics: { totalMs: Math.round(performance.now() - startedAt), usedLlm: false, usedFallback: false },
    }, { status: 500 });
  }
}

function logGenerateDiagnostics(status: "success" | "error", diagnostics: unknown) {
  console.info("[generate-html]", JSON.stringify({ status, diagnostics }));
}
