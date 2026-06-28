import { generateHtmlSite } from "@/lib/html-site-generator";
import { getHtmlTemplatePackage } from "@/html-templates/registry";
import type { ResumeData } from "@/types/resume";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const startedAt = performance.now();
  let body: { data?: ResumeData; templateId?: string; instruction?: string; previousHtml?: string } = {};

  try {
    body = (await request.json()) as typeof body;
  } catch {
    const fallbackData = emptyResumeData();
    return Response.json({
      html: getHtmlTemplatePackage("project-pro").render(fallbackData),
      warnings: ["请求体解析失败。"],
      diagnostics: { totalMs: Math.round(performance.now() - startedAt), usedLlm: false, usedFallback: true },
    });
  }

  try {
    if (!body.data) {
      throw new Error("缺少简历数据，无法生成展示页。");
    }

    const result = await generateHtmlSite(body.data, body.templateId || "project-pro", {
      instruction: body.instruction,
      previousHtml: body.previousHtml,
    });

    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "HTML 生成失败。";
    const fallbackData = body.data || emptyResumeData("同学");
    const templatePackage = getHtmlTemplatePackage(body.templateId || "project-pro");

    return Response.json({
      html: templatePackage.render(fallbackData),
      warnings: [message],
      diagnostics: { totalMs: Math.round(performance.now() - startedAt), usedLlm: false, usedFallback: true },
    });
  }
}

function emptyResumeData(name = ""): ResumeData {
  return {
    profile: { name, headline: "", summary: "" },
    education: [],
    experiences: [],
    projects: [],
    works: [],
    skills: [],
    traits: [],
  };
}
