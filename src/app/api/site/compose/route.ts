import { composeSiteTemplate } from "@/lib/site-composer";
import { createDefaultTemplateOverrides } from "@/lib/template-overrides";
import type { ResumeData, SiteTemplateId } from "@/types/resume";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const startedAt = performance.now();

  try {
    const body = await request.json() as { data?: ResumeData; templateId?: SiteTemplateId };

    if (!body.data || !body.templateId) {
      throw new Error("缺少简历数据或模板 id，无法生成模板编排建议。");
    }

    const result = await composeSiteTemplate(body.data, body.templateId);

    return Response.json({
      ...result,
      diagnostics: {
        totalMs: elapsedMs(startedAt),
      },
    });
  } catch (error) {
    const templateId = safeTemplateId();

    return Response.json({
      overrides: createDefaultTemplateOverrides(templateId),
      warnings: [getErrorMessage(error), "已使用模板默认编排，可继续预览和手动编辑。"],
      diagnostics: {
        totalMs: elapsedMs(startedAt),
      },
    });
  }
}

function safeTemplateId(): SiteTemplateId {
  return "growth-story";
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "模板编排失败，请稍后重试。";
}

function elapsedMs(startedAt: number) {
  return Math.round(performance.now() - startedAt);
}
