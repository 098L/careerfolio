import { getHtmlTemplatePackage, normalizeHtmlTemplateId } from "../html-templates/registry.ts";
import { buildHtmlTemplateMessages, buildProjectProFirstRenderSplitMessages } from "../html-templates/prompt.ts";
import { completeResumeTextWithDeepSeek } from "./deepseek-client.ts";
import { validateGeneratedHtml } from "./html-validator.ts";
import { normalizeResumeData } from "./resume-normalizer.ts";
import type { ChatMessage } from "../html-templates/types.ts";
import type { ResumeData, SiteTemplateId, TemplateComposition } from "@/types/resume";

export type GenerateHtmlOptions = {
  instruction?: string;
  previousHtml?: string;
  llmTimeoutMs?: number;
  fallbackMode?: "render" | "error";
  completeHtml?: (messages: ChatMessage[]) => Promise<string>;
};

export type GenerateHtmlResult = {
  html: string;
  warnings: string[];
  diagnostics: {
    totalMs: number;
    usedLlm: boolean;
    usedFallback: boolean;
    mode: "first-render" | "ai-edit";
    promptChars: number;
    promptSystemChars: number;
    promptUserChars: number;
    previousHtmlChars: number;
    llmMs: number;
    parseMs: number;
    contentValidationMs: number;
    renderMs: number;
    htmlValidationMs: number;
  };
};

export class GenerateHtmlSiteError extends Error {
  readonly warnings: string[];
  readonly diagnostics: GenerateHtmlResult["diagnostics"];

  constructor(
    message: string,
    warnings: string[],
    diagnostics: GenerateHtmlResult["diagnostics"],
  ) {
    super(message);
    this.name = "GenerateHtmlSiteError";
    this.warnings = warnings;
    this.diagnostics = diagnostics;
  }
}

class LlmCompositionTimeoutError extends Error {
  readonly timeoutMs: number;

  constructor(timeoutMs: number) {
    super(`AI 内容编排超过 ${formatDuration(timeoutMs)}，已使用固定模板兜底。`);
    this.name = "LlmCompositionTimeoutError";
    this.timeoutMs = timeoutMs;
  }
}

export async function generateHtmlSite(
  data: ResumeData,
  templateId: string,
  options: GenerateHtmlOptions = {},
): Promise<GenerateHtmlResult> {
  const startedAt = performance.now();
  const warnings: string[] = [];
  const mode = options.instruction?.trim() || options.previousHtml?.trim() ? "ai-edit" : "first-render";
  let llmMs = 0;
  let parseMs = 0;
  let contentValidationMs = 0;
  let renderMs = 0;
  let htmlValidationMs = 0;
  const normalizedTemplateId = normalizeHtmlTemplateId(templateId);
  const llmAbortController = options.llmTimeoutMs && !options.completeHtml ? new AbortController() : undefined;
  const completeHtml = options.completeHtml || ((messages) =>
    completeResumeTextWithDeepSeek(messages, "generate-html", {
      maxRetries: options.llmTimeoutMs ? 0 : undefined,
      signal: llmAbortController?.signal,
      timeoutMs: options.llmTimeoutMs,
    }));
  const templatePackage = getHtmlTemplatePackage(normalizedTemplateId);
  const normalizedData = normalizeResumeData(data).data;

  if (templateId !== normalizedTemplateId) {
    warnings.push("未识别所选模板，已使用极简模板生成。");
  }

  const splitMessages = normalizedTemplateId === "project-pro" && mode === "first-render"
    ? buildProjectProFirstRenderSplitMessages(normalizedData)
    : undefined;
  const messages = splitMessages
    ? [...splitMessages.heroMessages, ...splitMessages.projectMessages]
    : buildHtmlTemplateMessages(normalizedData, normalizedTemplateId, {
    instruction: options.instruction,
    previousHtml: options.previousHtml,
  });
  const promptSystemChars = messages[0]?.content.length || 0;
  const promptUserChars = messages.slice(1).reduce((total, message) => total + message.content.length, 0);
  const promptChars = promptSystemChars + promptUserChars;
  const previousHtmlChars = options.previousHtml?.length || 0;

  try {
    const llmStartedAt = performance.now();
    let composition: { ok: true; value: TemplateComposition } | { ok: false };
    try {
      const completionPromise: Promise<string | TemplateComposition> = splitMessages
        ? completeSplitProjectProComposition(splitMessages, completeHtml)
        : completeHtml(messages);
      const response = await withLlmTimeout(
        completionPromise,
        options.llmTimeoutMs,
        () => {
        llmAbortController?.abort();
      });
      const parseStartedAt = performance.now();
      composition = typeof response === "string"
        ? parseTemplateComposition(response)
        : { ok: true, value: response };
      parseMs = Math.round(performance.now() - parseStartedAt);
    } finally {
      llmMs = Math.round(performance.now() - llmStartedAt);
    }

    if (!composition.ok) {
      warnings.push("AI 内容编排返回内容不是合法 JSON，已拒绝整页 HTML 改写。");
      throw new Error("AI 内容编排失败。");
    }

    const contentValidationStartedAt = performance.now();
    let adaptedComposition = composition.value;
    const contentValidation = validateTemplateContent(normalizedTemplateId, adaptedComposition);

    if (!contentValidation.valid) {
      adaptedComposition = adaptTemplateContentLocally(normalizedData, normalizedTemplateId, adaptedComposition, contentValidation.errors);

      const adaptedValidation = validateTemplateContent(normalizedTemplateId, adaptedComposition);
      if (!adaptedValidation.valid) {
        warnings.push(...adaptedValidation.errors.map((error) => `AI 内容适配仍不符合模板规则：${error}`));
        throw new Error("AI 内容适配本地修正仍不符合模板密度规则。");
      }
    }
    contentValidationMs = Math.round(performance.now() - contentValidationStartedAt);

    const renderStartedAt = performance.now();
    const html = templatePackage.render(normalizedData, { composition: adaptedComposition });
    renderMs = Math.round(performance.now() - renderStartedAt);
    const htmlValidationStartedAt = performance.now();
    const validation = validateGeneratedHtml(html, normalizedData);
    htmlValidationMs = Math.round(performance.now() - htmlValidationStartedAt);

    if (validation.valid) {
      return {
        html,
        warnings: [...warnings, ...validation.warnings],
        diagnostics: buildDiagnostics({
          totalMs: Math.round(performance.now() - startedAt),
          usedLlm: true,
          usedFallback: false,
          mode,
          promptChars,
          promptSystemChars,
          promptUserChars,
          previousHtmlChars,
          llmMs,
          parseMs,
          contentValidationMs,
          renderMs,
          htmlValidationMs,
        }),
      };
    }

    warnings.push(...validation.errors.map((error) => `LLM HTML 校验失败：${error}`));
    warnings.push(...validation.warnings);
  } catch (error) {
    warnings.push(formatLlmError(error, options.llmTimeoutMs, options.fallbackMode));
  }

  const diagnostics = buildDiagnostics({
    totalMs: Math.round(performance.now() - startedAt),
    usedLlm: false,
    usedFallback: false,
    mode,
    promptChars,
    promptSystemChars,
    promptUserChars,
    previousHtmlChars,
    llmMs,
    parseMs,
    contentValidationMs,
    renderMs,
    htmlValidationMs,
  });

  if (options.fallbackMode === "error") {
    throw new GenerateHtmlSiteError(warnings.at(-1) || "LLM 内容编排失败。", warnings, diagnostics);
  }

  const fallbackRenderStartedAt = performance.now();
  const fallbackHtml = templatePackage.render(normalizedData);
  renderMs = Math.round(performance.now() - fallbackRenderStartedAt);
  const fallbackValidationStartedAt = performance.now();
  const fallbackValidation = validateGeneratedHtml(fallbackHtml, normalizedData);
  htmlValidationMs = Math.round(performance.now() - fallbackValidationStartedAt);

  return {
    html: fallbackHtml,
    warnings: [...warnings, ...fallbackValidation.errors, ...fallbackValidation.warnings, `已使用 ${templatePackage.name} 固定模板兜底 HTML。`],
    diagnostics: buildDiagnostics({
      ...diagnostics,
      usedFallback: true,
      renderMs,
      htmlValidationMs,
    }),
  };
}

function buildDiagnostics(diagnostics: GenerateHtmlResult["diagnostics"]) {
  return diagnostics;
}

async function completeSplitProjectProComposition(
  splitMessages: ReturnType<typeof buildProjectProFirstRenderSplitMessages>,
  completeHtml: (messages: ChatMessage[]) => Promise<string>,
): Promise<TemplateComposition> {
  const [heroResponse, projectResponse] = await Promise.all([
    completeHtml(splitMessages.heroMessages),
    completeHtml(splitMessages.projectMessages),
  ]);
  const heroComposition = parseTemplateComposition(heroResponse);
  const projectComposition = parseTemplateComposition(projectResponse);

  if (!heroComposition.ok || !projectComposition.ok) {
    throw new Error("AI 内容编排返回内容不是合法 JSON，已拒绝整页 HTML 改写。");
  }

  return {
    heroHeadline: heroComposition.value.heroHeadline,
    heroIntro: heroComposition.value.heroIntro || heroComposition.value.about,
    featuredProjectRefs: projectComposition.value.featuredProjectRefs?.length
      ? projectComposition.value.featuredProjectRefs
      : splitMessages.selectedProjectRefs,
    projectCards: projectComposition.value.projectCards,
    warnings: [
      ...(heroComposition.value.warnings || []),
      ...(projectComposition.value.warnings || []),
    ],
  };
}

function withLlmTimeout<T>(promise: Promise<T>, timeoutMs?: number, onTimeout?: () => void) {
  if (!timeoutMs || timeoutMs <= 0) {
    return promise;
  }

  let timeout: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => {
      onTimeout?.();
      reject(new LlmCompositionTimeoutError(timeoutMs));
    }, timeoutMs);
  });

  return Promise.race([
    promise.finally(() => {
      if (timeout) clearTimeout(timeout);
    }),
    timeoutPromise,
  ]);
}

function formatLlmError(error: unknown, timeoutMs?: number, fallbackMode?: GenerateHtmlOptions["fallbackMode"]) {
  if (error instanceof LlmCompositionTimeoutError) {
    return formatLlmTimeoutMessage(error.timeoutMs, fallbackMode);
  }

  if (
    timeoutMs &&
    error instanceof Error &&
    /timeout|timed out|abort/i.test(error.message)
  ) {
    return formatLlmTimeoutMessage(timeoutMs, fallbackMode);
  }

  return error instanceof Error ? error.message : "LLM HTML 生成失败。";
}

function formatLlmTimeoutMessage(timeoutMs: number, fallbackMode?: GenerateHtmlOptions["fallbackMode"]) {
  return fallbackMode === "error"
    ? `AI 内容编排超过 ${formatDuration(timeoutMs)}，未生成兜底 HTML。`
    : `AI 内容编排超过 ${formatDuration(timeoutMs)}，已使用固定模板兜底。`;
}

function formatDuration(ms: number) {
  if (ms >= 1000 && ms % 1000 === 0) {
    return `${ms / 1000} 秒`;
  }

  return `${ms} 毫秒`;
}

function adaptTemplateContentLocally(
  data: ResumeData,
  templateId: SiteTemplateId,
  composition: TemplateComposition,
  errors: string[],
): TemplateComposition {
  if (templateId !== "project-pro") {
    return composition;
  }

  const next: TemplateComposition = { ...composition };

  if (errors.some((error) => error.includes("heroIntro"))) {
    next.heroIntro = buildLocalProjectProHeroIntro(data);
    next.about = composition.about === composition.heroIntro ? undefined : composition.about;
  }

  if (composition.projectCards?.length) {
    next.projectCards = composition.projectCards.map((card) => ({
      ...card,
      bodyParagraphs: isValidProjectProCardBody(card.bodyParagraphs) ? card.bodyParagraphs : undefined,
    }));
  }

  return next;
}

function buildLocalProjectProHeroIntro(data: ResumeData) {
  const currentEducation = data.education.find((item) => /至今|present|now/i.test(item.endDate || "")) || data.education[0];
  const background = currentEducation
    ? compactInline([currentEducation.major, currentEducation.degree]).replace(/\s*\/\s*/g, "背景的")
    : "关注产品实践的";
  const target = normalizeLocalTargetRole(data.profile.headline);
  const representative = pickRepresentativeExperience(data);
  const secondSentence = representative
    ? `过往实践覆盖${representative}，重视从问题拆解到效果验证的完整链路。`
    : "关注真实场景中的问题拆解、方案设计与效果验证。";

  return `我是一名${background}候选人，正在寻找${target}。${secondSentence}`;
}

function normalizeLocalTargetRole(headline: string) {
  const value = headline.trim().replace(/[，,。；;].*$/, "").replace(/候选人|学生|在读/g, "").trim();
  if (!value) return "相关实习或校招机会";
  if (/机会|实习|校招|intern/i.test(value)) return value;
  return `${value}相关机会`;
}

function pickRepresentativeExperience(data: ResumeData) {
  const source = [
    ...data.experiences.map((item) => item.summary || compactInline([item.company, item.role])),
    ...data.projects.map((item) => item.title || item.summary),
  ].map((item) => item?.trim()).find(Boolean);

  if (!source) return "";
  const normalized = source
    .replace(/^背景简述[:：]/, "")
    .replace(/[。！？.!?].*$/, "")
    .replace(/\s+/g, "");
  return limitChars(normalized, 18);
}

function compactInline(parts: Array<string | undefined>) {
  return parts.map((part) => part?.trim()).filter(Boolean).join(" / ");
}

function limitChars(value: string, maxChars: number) {
  return Array.from(value).slice(0, maxChars).join("");
}

function isValidProjectProCardBody(paragraphs?: string[]) {
  const normalized = (paragraphs || []).map((item) => item.trim()).filter(Boolean);
  if (!normalized.length) return true;
  if (normalized.length !== 2) return false;
  const body = normalized.join("");
  if (charCount(body) > 150) return false;
  if (hasEllipsis(body)) return false;
  if (hasFirstPersonProjectPhrase(body)) return false;
  return normalized.every((paragraph) => /[。！？.!?]$/.test(paragraph));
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
      heroKicker: optionalText(root.heroKicker),
      heroHeadline: optionalText(root.heroHeadline),
      heroIntro: optionalText(root.heroIntro) || optionalText(root.hero_intro),
      heroSubline: optionalText(root.heroSubline),
      about: optionalText(root.about),
      growthPath: growthPath(root.growthPath),
      featuredProjectTitles: stringArray(root.featuredProjectTitles),
      featuredProjectRefs: stringArray(root.featuredProjectRefs),
      selectedProjectTitles: stringArray(root.selectedProjectTitles),
      selectedWorkTitles: stringArray(root.selectedWorkTitles),
      projectCards: projectCards(root.projectCards),
      traitCards: traitCards(root.traitCards),
      contactNote: optionalText(root.contactNote),
      timelineOrder: stringArray(root.timelineOrder),
      warnings: stringArray(root.warnings),
    },
  };
}

function growthPath(value: unknown): TemplateComposition["growthPath"] {
  if (!Array.isArray(value)) return undefined;

  return value
    .map((item) => {
      const record = asRecord(item);
      return {
        period: optionalText(record.period) || "",
        title: optionalText(record.title) || "",
        description: optionalText(record.description) || "",
      };
    })
    .filter((item) => item.period || item.title || item.description);
}

function projectCards(value: unknown): TemplateComposition["projectCards"] {
  if (!Array.isArray(value)) return undefined;

  const cards: ProjectCardComposition[] = [];

  for (const item of value) {
    const card = asRecord(item);
    const ref = optionalText(card.ref);
    if (!ref) continue;

    cards.push({
      ref,
      title: optionalText(card.title),
      metaMain: optionalText(card.metaMain),
      techStack: optionalText(card.techStack),
      bodyParagraphs: stringArray(card.bodyParagraphs).length
        ? stringArray(card.bodyParagraphs)
        : stringArray(card.displayBody).length
          ? stringArray(card.displayBody)
          : stringArray(card.project_body),
    });
  }

  return cards;
}

function traitCards(value: unknown): TemplateComposition["traitCards"] {
  if (!Array.isArray(value)) return undefined;

  return value
    .map((item) => {
      const record = asRecord(item);
      return {
        title: optionalText(record.title) || "",
        description: optionalText(record.description) || "",
        evidence: optionalText(record.evidence),
      };
    })
    .filter((item) => item.title || item.description || item.evidence);
}

function validateTemplateContent(templateId: SiteTemplateId, composition: TemplateComposition): { valid: true } | { valid: false; errors: string[] } {
  if (templateId !== "project-pro") return { valid: true };

  const errors: string[] = [];
  const heroIntro = composition.heroIntro || composition.about;

  if (heroIntro) {
    const heroLength = charCount(heroIntro);
    if (heroLength > 90) {
      errors.push(`heroIntro 超过极简 Hero 密度上限：${heroLength} 字。`);
    }
    if (hasEllipsis(heroIntro)) {
      errors.push("heroIntro 出现省略号或截断痕迹。");
    }
    if (hasResumeCliche(heroIntro)) {
      errors.push("heroIntro 出现传统简历套话或第一人称表达。");
    }
    if (hasFieldStackingHeroIntro(heroIntro)) {
      errors.push("heroIntro 像字段拼接式简历 summary，不像作品集首页开场白。");
    }
    if (hasFormalRoleOverclaim(heroIntro)) {
      errors.push("heroIntro 把学生/实习生直接称为正式岗位。");
    }
    const keywordCount = countHeroAbilityKeywords(heroIntro);
    if (keywordCount > 3) {
      errors.push(`heroIntro 核心能力关键词过多：${keywordCount} 个。`);
    }
  } else {
    errors.push("project-pro 必须提供适配后的 heroIntro，不能直接复用 profile.summary。");
  }

  for (const card of composition.projectCards || []) {
    const paragraphs = (card.bodyParagraphs || []).map((item) => item.trim()).filter(Boolean);
    if (!paragraphs.length) continue;

    if (paragraphs.length !== 2) {
      errors.push(`${card.ref} 的项目正文应为 2 段，每段 1 句话。`);
    }

    const body = paragraphs.join("");
    const bodyLength = charCount(body);
    if (bodyLength > 150) {
      errors.push(`${card.ref} 的项目正文超过极简模板密度上限：${bodyLength} 字。`);
    }
    if (hasEllipsis(body)) {
      errors.push(`${card.ref} 的项目正文出现省略号或截断痕迹。`);
    }
    if (hasFirstPersonProjectPhrase(body)) {
      errors.push(`${card.ref} 的项目正文出现第一人称简历表达。`);
    }
    for (const paragraph of paragraphs) {
      if (!/[。！？.!?]$/.test(paragraph)) {
        errors.push(`${card.ref} 的项目正文存在不完整句子：${paragraph}`);
      }
    }
  }

  return errors.length ? { valid: false, errors } : { valid: true };
}

function charCount(value: string) {
  return Array.from(value.replace(/\s+/g, "")).length;
}

function hasEllipsis(value: string) {
  return /……|…|\.{3}/.test(value);
}

function hasResumeCliche(value: string) {
  return /本人|我具有|具有较强|具备较强|具备扎实|熟练掌握|我熟悉|我擅长|专注于AI Agent应用与产品体验设计|专注于 AI Agent 应用与产品体验设计/.test(value);
}

function hasFirstPersonProjectPhrase(value: string) {
  return /我负责|我主导|我参与|我完成|本人|我的/.test(value);
}

function hasFieldStackingHeroIntro(value: string) {
  const firstSentence = value.match(/^[^。！？.!?]+/)?.[0] || value;
  return /^[^，,。！？.!?]{2,24}(经理|实习生|候选人|学生)[，,][^，,。！？.!?]{2,32}(硕士|本科|学生|在读)[，,]/.test(firstSentence)
    || /AI\s*产品经理[，,]\s*[^，,。！？.!?]*(硕士|本科|在读)/i.test(firstSentence);
}

function hasFormalRoleOverclaim(value: string) {
  return /我是一名\s*AI\s*产品经理(?!相关)|^AI\s*产品经理[，,]/i.test(value);
}

function countHeroAbilityKeywords(value: string) {
  const keywords = [
    /Agent/i,
    /产品体验/,
    /效果评测|效果评估/,
    /链路优化/,
    /场景拆解/,
    /Prompt/i,
    /工作流/,
    /数据分析/,
    /用户研究/,
    /产品设计/,
    /商业化/,
  ];
  return keywords.filter((keyword) => keyword.test(value)).length;
}

type ProjectCardComposition = NonNullable<TemplateComposition["projectCards"]>[number];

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
