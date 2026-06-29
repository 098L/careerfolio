import type { SiteTemplateId, TemplateCategoryId } from "@/types/resume";
import { growthStoryHtmlPackage } from "./growth-story/spec.ts";
import { growthWarmHtmlPackage } from "./growth-warm/spec.ts";
import { portfolioGridHtmlPackage } from "./portfolio-grid/spec.ts";
import { projectProHtmlPackage } from "./project-pro/spec.ts";

export type TemplatePreviewVariant =
  | "project-minimal"
  | "growth-picto"
  | "growth-warm"
  | "portfolio-vibrant"
  | "coming-soon";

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

export const templateSources = {
  "project-pro": {
    name: "Portfolio Website Sample (Community)",
    url: "https://www.figma.com/design/Yx1p0vnTortOHSfX6WscVU/Portfolio-Website-Sample--Community-?node-id=1-3",
    license: "Figma Community resource; verify before direct asset reuse",
    usage: "Visual direction adapted into an HTML-first ResumeData template.",
  },
  "growth-story": {
    name: "Picto - Personal Portfolio Free Template (Community)",
    url: "https://www.figma.com/design/7GD2KOFr8sTH3QbSucxzR1/Picto---Personal-Portfolio-Free-Template--Community---Community-?node-id=2-5",
    license: "Figma Community resource; verify before direct asset reuse",
    usage: "Visual direction and layout adapted from frame 135:701 into an HTML-first ResumeData template.",
  },
  "growth-warm": {
    name: "Portfolio (Community)",
    url: "https://www.figma.com/design/D5XwFdutkL36NZkMIhFKx9/Portfolio--Community-?node-id=0-1",
    license: "Figma Community resource; verify before direct asset reuse",
    usage: "Visual direction reconstructed from project notes into an HTML-first ResumeData template.",
  },
  "portfolio-grid": {
    name: "Vibrant Designer Portfolio (Community)",
    url: "https://www.figma.com/site/1i5A8apjfK9Kz0cUu6Lmg1/Vibrant-Designer-Portfolio--Community-?node-id=0-3",
    license: "Figma Community resource; verify before direct asset reuse",
    usage: "Visual direction adapted from user-provided screenshot into an HTML-first ResumeData template.",
  },
} satisfies Record<SiteTemplateId, { name: string; url: string; license: string; usage: string }>;

export const templateRegistry: TemplateRegistryItem[] = [
  {
    id: "project-pro",
    name: projectProHtmlPackage.label,
    label: projectProHtmlPackage.label,
    categoryId: "project",
    description: projectProHtmlPackage.description,
    suitableFor: projectProHtmlPackage.suitableFor,
    previewVariant: "project-minimal",
    sourceName: templateSources["project-pro"].name,
  },
  {
    id: "growth-story",
    name: growthStoryHtmlPackage.label,
    label: growthStoryHtmlPackage.label,
    categoryId: "growth",
    description: growthStoryHtmlPackage.description,
    suitableFor: growthStoryHtmlPackage.suitableFor,
    previewVariant: "growth-picto",
    sourceName: templateSources["growth-story"].name,
  },
  {
    id: "growth-warm",
    name: growthWarmHtmlPackage.label,
    label: growthWarmHtmlPackage.label,
    categoryId: "growth",
    description: growthWarmHtmlPackage.description,
    suitableFor: growthWarmHtmlPackage.suitableFor,
    previewVariant: "growth-warm",
    sourceName: templateSources["growth-warm"].name,
  },
  {
    id: "portfolio-grid",
    name: portfolioGridHtmlPackage.label,
    label: portfolioGridHtmlPackage.label,
    categoryId: "portfolio",
    description: portfolioGridHtmlPackage.description,
    suitableFor: portfolioGridHtmlPackage.suitableFor,
    previewVariant: "portfolio-vibrant",
    sourceName: templateSources["portfolio-grid"].name,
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
    slots: [toSlot("growth-story"), toSlot("growth-warm")],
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
