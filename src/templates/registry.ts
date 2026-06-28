import type { SiteTemplateId, TemplateCategoryId } from "@/types/resume";

import { growthStoryMeta } from "./growth-story/meta.ts";
import { growthWarmMeta } from "./growth-warm/meta.ts";
import { portfolioGridMeta } from "./portfolio-grid/meta.ts";
import { projectProMeta } from "./project-pro/meta.ts";

export type TemplateRegistryItem = {
  id: SiteTemplateId;
  name: string;
  label: string;
  categoryId: TemplateCategoryId;
  description: string;
  suitableFor: readonly string[];
  previewVariant: TemplatePreviewVariant;
  sourceName: string;
};

export type TemplatePreviewVariant = "project-minimal" | "growth-picto" | "growth-warm" | "portfolio-vibrant" | "coming-soon";

export type TemplateCategory = {
  id: TemplateCategoryId;
  title: string;
  kicker: string;
  copy: string;
  suitable: string;
  highlight: string;
  slots: readonly TemplateSlot[];
};

export type TemplateSlot = {
  id?: SiteTemplateId;
  name: string;
  previewVariant: TemplatePreviewVariant;
  status: "available" | "coming-soon";
};

export const templateRegistry: TemplateRegistryItem[] = [
  {
    id: projectProMeta.id,
    name: projectProMeta.name,
    label: projectProMeta.name,
    categoryId: projectProMeta.categoryId,
    description: projectProMeta.description,
    suitableFor: projectProMeta.suitableFor,
    previewVariant: "project-minimal",
    sourceName: projectProMeta.source.name,
  },
  {
    id: growthStoryMeta.id,
    name: growthStoryMeta.name,
    label: growthStoryMeta.name,
    categoryId: growthStoryMeta.categoryId,
    description: growthStoryMeta.description,
    suitableFor: growthStoryMeta.suitableFor,
    previewVariant: "growth-picto",
    sourceName: growthStoryMeta.source.name,
  },
  {
    id: growthWarmMeta.id,
    name: growthWarmMeta.name,
    label: growthWarmMeta.name,
    categoryId: growthWarmMeta.categoryId,
    description: growthWarmMeta.description,
    suitableFor: growthWarmMeta.suitableFor,
    previewVariant: "growth-warm",
    sourceName: growthWarmMeta.source.name,
  },
  {
    id: portfolioGridMeta.id,
    name: portfolioGridMeta.name,
    label: portfolioGridMeta.name,
    categoryId: portfolioGridMeta.categoryId,
    description: portfolioGridMeta.description,
    suitableFor: portfolioGridMeta.suitableFor,
    previewVariant: "portfolio-vibrant",
    sourceName: portfolioGridMeta.source.name,
  },
];

export const templateCategories: TemplateCategory[] = [
  {
    id: "project",
    kicker: "Project Templates",
    title: "项目经历型",
    copy: "把项目经历放在最前面，适合项目、实习、课程作品比较完整的同学。",
    suitable: "项目经历丰富，想快速证明实践能力。",
    highlight: "项目成果、个人贡献、技能标签、链接。",
    slots: [
      toSlot("project-pro"),
      {
        name: "案例研究",
        previewVariant: "coming-soon",
        status: "coming-soon",
      },
    ],
  },
  {
    id: "growth",
    kicker: "Growth Templates",
    title: "成长叙事型",
    copy: "用时间线和关键转折组织经历，帮助面试官理解你为什么适合这个方向。",
    suitable: "转专业、复合背景、经历分散但成长逻辑清楚。",
    highlight: "学习路径、关键选择、个人特质、证据化经历。",
    slots: [
      toSlot("growth-story"),
      toSlot("growth-warm"),
    ],
  },
  {
    id: "portfolio",
    kicker: "Portfolio Templates",
    title: "作品宫格型",
    copy: "用作品、截图、链接和视觉成果说话，让页面更像一个清晰的作品集入口。",
    suitable: "有设计稿、Demo、研究报告、开发项目、论文或可视化成果。",
    highlight: "作品封面、成果链接、项目分类、视觉浏览效率。",
    slots: [
      toSlot("portfolio-grid"),
      {
        name: "画廊作品",
        previewVariant: "coming-soon",
        status: "coming-soon",
      },
    ],
  },
];

export function getTemplateRegistryItem(templateId: SiteTemplateId) {
  return templateRegistry.find((template) => template.id === templateId) || templateRegistry[1];
}

export function getTemplateCategory(categoryId: TemplateCategoryId) {
  return templateCategories.find((category) => category.id === categoryId) || templateCategories[1];
}

function toSlot(templateId: SiteTemplateId): TemplateSlot {
  const template = getTemplateRegistryItem(templateId);

  return {
    id: template.id,
    name: template.name,
    previewVariant: template.previewVariant,
    status: "available",
  };
}
