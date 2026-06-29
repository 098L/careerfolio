import { getTemplateReviewData } from "@/data/templateReviewData";
import { getHtmlTemplatePackage } from "@/html-templates/registry";
import type { ResumeData, SiteTemplateId } from "@/types/resume";

type TemplateShowcaseProps = {
  data?: ResumeData;
  templateId: SiteTemplateId;
};

export function TemplateShowcase({ data, templateId }: TemplateShowcaseProps) {
  const showcaseData = data || getTemplateReviewData(templateId);
  const templatePackage = getHtmlTemplatePackage(templateId);
  const html = templatePackage.render(showcaseData);

  return (
    <iframe
      className="cf-template-showcase-frame"
      srcDoc={html}
      title={`${templatePackage.name} 模板预览`}
    />
  );
}
