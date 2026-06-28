import type { TemplatePreviewVariant } from "@/templates/registry";

type TemplatePreviewAsset = {
  alt: string;
  src: string;
};

export const templatePreviewAssets: Partial<Record<TemplatePreviewVariant, TemplatePreviewAsset>> = {
  "project-minimal": {
    alt: "极简模板项目卡片小预览",
    src: "/template-previews/project-minimal.png",
  },
};
