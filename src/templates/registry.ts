import type { SiteTemplateId } from "@/types/resume";

import { growthStoryMeta } from "./growth-story/meta.ts";
import { portfolioGridMeta } from "./portfolio-grid/meta.ts";
import { projectProMeta } from "./project-pro/meta.ts";

export type TemplateRegistryItem = {
  id: SiteTemplateId;
  name: string;
  label: string;
  category: "project" | "trait" | "portfolio";
  description: string;
  suitableFor: readonly string[];
  previewVariant: "project" | "growth" | "grid";
};

export const templateRegistry: TemplateRegistryItem[] = [
  {
    id: projectProMeta.id,
    name: projectProMeta.name,
    label: "Project Pro / 项目经历型",
    category: projectProMeta.category,
    description: projectProMeta.description,
    suitableFor: projectProMeta.suitableFor,
    previewVariant: "project",
  },
  {
    id: growthStoryMeta.id,
    name: growthStoryMeta.name,
    label: "Growth Story / 成长叙事型",
    category: growthStoryMeta.category,
    description: growthStoryMeta.description,
    suitableFor: growthStoryMeta.suitableFor,
    previewVariant: "growth",
  },
  {
    id: portfolioGridMeta.id,
    name: portfolioGridMeta.name,
    label: "Portfolio Grid / 作品宫格型",
    category: portfolioGridMeta.category,
    description: portfolioGridMeta.description,
    suitableFor: portfolioGridMeta.suitableFor,
    previewVariant: "grid",
  },
];

export function getTemplateRegistryItem(templateId: SiteTemplateId) {
  return templateRegistry.find((template) => template.id === templateId) || templateRegistry[1];
}
