import type { ResumeData, SiteTemplateId, TemplateCategoryId } from "@/types/resume";

export type TemplateRecommendation = {
  categoryId: TemplateCategoryId;
  templateId: SiteTemplateId;
  reason: string;
};

export function recommendTemplate(data: ResumeData): TemplateRecommendation {
  const linkedWorks = data.works.filter((work) => work.link || work.imageUrl).length;

  if (data.works.length >= 2 || linkedWorks >= 1) {
    return {
      categoryId: "portfolio",
      templateId: "portfolio-grid",
      reason: "识别到作品、链接或可视化成果，优先用作品宫格型模板展示可点击证据。",
    };
  }

  if (data.traits.length >= 2 && data.projects.length < 2) {
    return {
      categoryId: "growth",
      templateId: "growth-story",
      reason: "识别到较多个人特质和成长叙事信号，适合用成长叙事型模板讲清转向逻辑。",
    };
  }

  if (data.projects.length >= 2) {
    return {
      categoryId: "project",
      templateId: "project-pro",
      reason: "识别到多段项目经历，适合用项目经历型模板突出任务、行动和结果。",
    };
  }

  return {
    categoryId: "growth",
    templateId: "growth-story",
    reason: "当前素材较分散，先用成长叙事型模板组织个人背景、经历和证明点。",
  };
}
