import { getHtmlTemplatePackage, normalizeHtmlTemplateId } from "../html-templates/registry.ts";
import { buildHtmlTemplateMessages } from "../html-templates/prompt.ts";
import { completeResumeTextWithDeepSeek } from "./deepseek-client.ts";
import { validateGeneratedHtml } from "./html-validator.ts";
import type { ChatMessage } from "../html-templates/types.ts";
import type { ResumeData, TemplateComposition } from "@/types/resume";

export type GenerateHtmlOptions = {
  instruction?: string;
  previousHtml?: string;
  /** Deprecated: generation now waits for the selected LLM instead of timing out into fallback HTML. */
  llmTimeoutMs?: number;
  completeHtml?: (messages: ChatMessage[]) => Promise<string>;
};

export type GenerateHtmlResult = {
  html: string;
  warnings: string[];
  diagnostics: {
    totalMs: number;
    usedLlm: boolean;
    usedFallback: boolean;
  };
};

export async function generateHtmlSite(
  data: ResumeData,
  templateId: string,
  options: GenerateHtmlOptions = {},
): Promise<GenerateHtmlResult> {
  const startedAt = performance.now();
  const warnings: string[] = [];
  const completeHtml = options.completeHtml || ((messages) => completeResumeTextWithDeepSeek(messages, "generate-html"));
  const normalizedTemplateId = normalizeHtmlTemplateId(templateId);
  const templatePackage = getHtmlTemplatePackage(normalizedTemplateId);

  if (templateId !== normalizedTemplateId) {
    warnings.push("未识别所选模板，已使用极简模板生成。");
  }

  if (!options.instruction?.trim() && !options.previousHtml?.trim()) {
    const html = templatePackage.render(data);
    const validation = validateGeneratedHtml(html, data);

    return {
      html,
      warnings: [...warnings, ...validation.errors, ...validation.warnings],
      diagnostics: {
        totalMs: Math.round(performance.now() - startedAt),
        usedLlm: false,
        usedFallback: false,
      },
    };
  }

  const messages = buildHtmlTemplateMessages(data, normalizedTemplateId, {
    instruction: options.instruction,
    previousHtml: options.previousHtml,
  });

  try {
    const response = await completeHtml(messages);
    const composition = parseTemplateComposition(response);

    if (!composition.ok) {
      warnings.push("AI 内容编排返回内容不是合法 JSON，已拒绝整页 HTML 改写。");
      throw new Error("AI 内容编排失败。");
    }

    const html = templatePackage.render(data, { composition: composition.value });
    const validation = validateGeneratedHtml(html, data);

    if (validation.valid) {
      return {
        html,
        warnings: [...warnings, ...validation.warnings],
        diagnostics: {
          totalMs: Math.round(performance.now() - startedAt),
          usedLlm: true,
          usedFallback: false,
        },
      };
    }

    warnings.push(...validation.errors.map((error) => `LLM HTML 校验失败：${error}`));
    warnings.push(...validation.warnings);
  } catch (error) {
    warnings.push(error instanceof Error ? error.message : "LLM HTML 生成失败。");
  }

  const fallbackHtml = templatePackage.render(data);
  const fallbackValidation = validateGeneratedHtml(fallbackHtml, data);

  return {
    html: fallbackHtml,
    warnings: [...warnings, ...fallbackValidation.errors, ...fallbackValidation.warnings, `已使用 ${templatePackage.name} 固定模板兜底 HTML。`],
    diagnostics: {
      totalMs: Math.round(performance.now() - startedAt),
      usedLlm: false,
      usedFallback: true,
    },
  };
}

function parseTemplateComposition(value: string): { ok: true; value: TemplateComposition } | { ok: false } {
  const parsed = parseJsonObject(value);
  if (!parsed.ok) {
    return { ok: false };
  }

  const root = asRecord(parsed.value);
  return {
    ok: true,
    value: {
      heroHeadline: optionalText(root.heroHeadline),
      about: optionalText(root.about),
      featuredProjectTitles: stringArray(root.featuredProjectTitles),
      timelineOrder: stringArray(root.timelineOrder),
      warnings: stringArray(root.warnings),
    },
  };
}

function parseJsonObject(value: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(value) };
  } catch {
    const extracted = value.match(/\{[\s\S]*\}/)?.[0];

    if (!extracted) {
      return { ok: false };
    }

    try {
      return { ok: true, value: JSON.parse(extracted) };
    } catch {
      return { ok: false };
    }
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function optionalText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function stringArray(value: unknown) {
  return Array.isArray(value) ? value.map((item) => (typeof item === "string" ? item.trim() : "")).filter(Boolean) : [];
}

export function stripMarkdownFence(value: string) {
  const trimmed = value.trim();
  const fenced = trimmed.match(/^```(?:html)?\s*([\s\S]*?)\s*```$/i);

  if (fenced) {
    return fenced[1].trim();
  }

  const htmlStart = trimmed.search(/<!DOCTYPE\s+html|<html[\s>]/i);

  if (htmlStart > 0) {
    return trimmed.slice(htmlStart).trim();
  }

  return trimmed;
}
