export type ResumeLink = {
  label: string;
  url: string;
};

export type TemplateCategoryId = "project" | "growth" | "portfolio";

export type SiteTemplateId = "project-pro" | "growth-story" | "growth-warm" | "portfolio-grid";

export type TemplateImageOverride = {
  src: string;
  alt?: string;
};

export type TemplateComposition = {
  heroHeadline?: string;
  about?: string;
  featuredProjectTitles?: string[];
  timelineOrder?: string[];
  warnings?: string[];
};

export type TemplateOverrides = {
  templateId: SiteTemplateId;
  imageOverrides: Record<string, TemplateImageOverride>;
  hiddenModuleIds: string[];
  composition?: TemplateComposition;
};

export type ResumeSourceBlockType = "profile" | "education" | "experience" | "project" | "skills" | "unknown";

export type ResumeSourceBlock = {
  id: string;
  type: ResumeSourceBlockType;
  rawText: string;
  lineRange: [number, number];
  heading?: string;
};

export type ResumeData = {
  profile: {
    name: string;
    headline: string;
    summary: string;
    location?: string;
    email?: string;
    phone?: string;
    avatarUrl?: string;
    links?: ResumeLink[];
  };
  education: {
    sourceBlockId?: string;
    rawText?: string;
    school: string;
    degree?: string;
    major?: string;
    startDate?: string;
    endDate?: string;
    highlights?: string[];
  }[];
  experiences: {
    sourceBlockId?: string;
    rawText?: string;
    company: string;
    department?: string;
    role: string;
    startDate?: string;
    endDate?: string;
    summary?: string;
    highlights: string[];
  }[];
  projects: {
    sourceBlockId?: string;
    rawText?: string;
    title: string;
    role?: string;
    organization?: string;
    location?: string;
    period?: string;
    summary: string;
    problem?: string;
    actions?: string[];
    result?: string;
    highlights?: string[];
    tags?: string[];
    imageUrl?: string;
    link?: string;
  }[];
  works: {
    title: string;
    type?: string;
    summary?: string;
    imageUrl?: string;
    link?: string;
    tags?: string[];
  }[];
  skills: {
    category: string;
    items: string[];
  }[];
  traits: {
    title: string;
    description: string;
    evidence?: string;
  }[];
};
