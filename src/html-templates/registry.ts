import type { SiteTemplateId } from "@/types/resume";
import { buildGrowthStoryHtml } from "./growth-story/template.ts";
import { buildGrowthWarmHtml } from "./growth-warm/template.ts";
import { buildPortfolioGridHtml } from "./portfolio-grid/template.ts";
import { buildProjectProHtml } from "./project-pro/template.ts";
import type { HtmlTemplateRuntimePackage } from "./shared.ts";

export const htmlTemplatePackages: Record<SiteTemplateId, HtmlTemplateRuntimePackage> = {
  "project-pro": {
    id: "project-pro",
    name: "Project Pro",
    markerClass: "cf-html-project-pro",
    render: (data, options) => buildProjectProHtml(data, options?.composition),
  },
  "growth-story": {
    id: "growth-story",
    name: "Growth Story",
    markerClass: "cf-html-growth-story",
    render: buildGrowthStoryHtml,
  },
  "growth-warm": {
    id: "growth-warm",
    name: "Growth Warm",
    markerClass: "cf-html-growth-warm",
    render: (data, options) => buildGrowthWarmHtml(data, options?.composition),
  },
  "portfolio-grid": {
    id: "portfolio-grid",
    name: "Portfolio Grid",
    markerClass: "cf-html-portfolio-grid",
    render: buildPortfolioGridHtml,
  },
};

export function getHtmlTemplatePackage(templateId: string) {
  return htmlTemplatePackages[normalizeHtmlTemplateId(templateId)];
}

export function normalizeHtmlTemplateId(templateId: string | undefined): SiteTemplateId {
  if (
    templateId === "project-pro" ||
    templateId === "growth-story" ||
    templateId === "growth-warm" ||
    templateId === "portfolio-grid"
  ) {
    return templateId;
  }

  return "project-pro";
}
