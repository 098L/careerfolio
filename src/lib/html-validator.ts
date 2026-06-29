import type { ResumeData } from "@/types/resume";

export type ValidationResult = {
  valid: boolean;
  errors: string[];
  warnings: string[];
};

export function validateGeneratedHtml(html: string, data: ResumeData): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!html || html.trim().length === 0) {
    errors.push("HTML 为空。");
    return { valid: false, errors, warnings };
  }

  const normalized = html.trim();

  const hasDoctype = /<!DOCTYPE\s+html/i.test(normalized);
  const hasHtmlOpen = /<html[\s>]/i.test(normalized);
  const hasHtmlClose = /<\/html>/i.test(normalized);

  if (!hasDoctype && !hasHtmlOpen) {
    errors.push("缺少 <!DOCTYPE html> 或 <html> 标签。");
  }

  if (!hasHtmlClose) {
    errors.push("缺少 </html> 闭合标签。");
  }

  const scripts = normalized.match(/<script[\s>]/gi);

  if (scripts?.length) {
    errors.push("HTML 中包含未经允许的 <script> 标签。");
  }

  const fullName = data.profile.name?.trim();

  if (fullName && !normalized.includes(fullName)) {
    errors.push(`HTML 中未找到姓名 "${fullName}"。`);
  }

  const hasContact =
    (data.profile.email && normalized.includes(data.profile.email)) ||
    (data.profile.phone && normalized.includes(data.profile.phone)) ||
    data.profile.links?.some((link) => link.url && normalized.includes(link.url));

  if (!hasContact) {
    errors.push("HTML 中未找到任何联系方式（邮箱、电话或链接）。");
  }

  const hasProjectOrExperience =
    data.projects.some((project) => project.title && normalized.includes(project.title)) ||
    data.experiences.some((exp) => exp.company && normalized.includes(exp.company)) ||
    data.works.some((work) => work.title && normalized.includes(work.title));

  if (!hasProjectOrExperience) {
    errors.push("HTML 中未找到任何项目标题、经历公司名或作品标题。");
  }

  if (!/<title>/i.test(normalized)) {
    warnings.push("HTML 中缺少 <title> 标签。");
  }

  if (
    /\bonclick\b/i.test(normalized) ||
    /\bonerror\b/i.test(normalized) ||
    /\bjavascript:/i.test(normalized)
  ) {
    errors.push("HTML 中包含事件处理属性（onclick/onerror/javascript:），请移除。");
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
