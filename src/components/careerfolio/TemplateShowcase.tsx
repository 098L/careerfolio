import { getTemplateReviewData } from "@/data/templateReviewData";
import { createDefaultTemplateOverrides } from "@/lib/template-overrides";
import { GrowthStoryTemplate } from "@/templates/growth-story/Template";
import { GrowthWarmTemplate } from "@/templates/growth-warm/Template";
import { PortfolioGridTemplate } from "@/templates/portfolio-grid/Template";
import { ProjectProTemplate } from "@/templates/project-pro/Template";
import type { ResumeData, SiteTemplateId } from "@/types/resume";

type TemplateShowcaseProps = {
  data?: ResumeData;
  templateId: SiteTemplateId;
};

export function TemplateShowcase({ data, templateId }: TemplateShowcaseProps) {
  const overrides = createDefaultTemplateOverrides(templateId);
  const showcaseData = data || getTemplateReviewData(templateId);

  if (templateId === "project-pro") {
    return <ProjectProTemplate data={showcaseData} overrides={overrides} />;
  }

  if (templateId === "growth-warm") {
    return <GrowthWarmTemplate data={showcaseData} overrides={overrides} />;
  }

  if (templateId === "portfolio-grid") {
    return <PortfolioGridTemplate data={showcaseData} overrides={overrides} />;
  }

  return <GrowthStoryTemplate data={showcaseData} overrides={overrides} />;
}
