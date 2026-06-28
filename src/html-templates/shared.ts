import type { ResumeData, ResumeLink, TemplateComposition } from "@/types/resume";

export type HtmlTemplateRenderOptions = {
  composition?: TemplateComposition;
};

export type HtmlTemplateRuntimePackage = {
  id: string;
  name: string;
  markerClass: string;
  render: (data: ResumeData, options?: HtmlTemplateRenderOptions) => string;
};

export function htmlDocument({
  body,
  markerClass,
  styles,
  title,
}: {
  body: string;
  markerClass: string;
  styles: string;
  title: string;
}) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
${styles}
</head>
<body class="${markerClass}">
${body}
</body>
</html>`;
}

export function buildContactLinks(data: ResumeData): ResumeLink[] {
  return [
    data.profile.email ? { label: "Email", url: `mailto:${data.profile.email}` } : null,
    data.profile.phone ? { label: "Phone", url: `tel:${data.profile.phone}` } : null,
    ...(data.profile.links || []),
  ].filter((item): item is ResumeLink => Boolean(item));
}

export function compactText(parts: Array<string | undefined>) {
  return parts.map((part) => part?.trim()).filter(Boolean).join("\n");
}

export function formatPeriod(startDate?: string, endDate?: string) {
  if (startDate && endDate) return `${startDate} - ${endDate}`;
  return startDate || endDate || "";
}

export function splitParagraphs(value: string | undefined) {
  return (value || "")
    .split(/\n{1,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name || "Me";
}

export function escapeHtml(value: string | undefined) {
  return (value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function escapeAttr(value: string | undefined) {
  return escapeHtml(value).replace(/'/g, "&#39;");
}

export function linkList(links: ResumeLink[], className = "") {
  return links
    .map((link) => `<a${className ? ` class="${className}"` : ""} href="${escapeAttr(link.url)}">${escapeHtml(link.label)}</a>`)
    .join("");
}
