import { isTemplateModuleHidden } from "../../lib/template-overrides.ts";
import type { ResumeData, ResumeLink, TemplateImageOverride, TemplateOverrides } from "@/types/resume";

type WorkView = {
  id: string;
  title: string;
  type?: string;
  summary?: string;
  link?: string;
  tags?: string[];
  source: "work" | "project";
  sourceIndex: number;
  image: TemplateImageOverride;
};

type CaseStudyView = ResumeData["projects"][number] & {
  id: string;
  sourceIndex: number;
};

export const portfolioGridDefaultImages: Record<string, TemplateImageOverride> = {
  hero: {
    src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
    alt: "Portfolio workspace placeholder",
  },
  "work:0": {
    src: "https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=1200&q=80",
    alt: "Portfolio visual placeholder",
  },
  "work:1": {
    src: "https://images.unsplash.com/photo-1559028006-448665bd7c7f?auto=format&fit=crop&w=1200&q=80",
    alt: "Interface work placeholder",
  },
  "work:2": {
    src: "https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=1200&q=80",
    alt: "Gallery work placeholder",
  },
};

export function buildPortfolioGridViewModel(data: ResumeData, overrides?: TemplateOverrides) {
  const workItems = data.works.map<WorkView>((work, index) => ({
    id: `work:${index}`,
    title: work.title,
    type: work.type,
    summary: work.summary,
    link: work.link,
    tags: work.tags,
    source: "work",
    sourceIndex: index,
    image: resolveImage(overrides, `work:${index}`, work.imageUrl),
  }));

  const projectWorkItems = data.projects.map<WorkView>((project, index) => ({
    id: `project:${index}`,
    title: project.title,
    type: project.role || "Case Study",
    summary: project.rawText || project.summary,
    link: project.link,
    tags: project.tags,
    source: "project",
    sourceIndex: index,
    image: resolveImage(overrides, `project:${index}`, project.imageUrl),
  }));

  const galleryItems = (workItems.length ? workItems : projectWorkItems)
    .filter((item) => !isTemplateModuleHidden(overrides, item.id));

  const caseStudies = data.projects
    .map<CaseStudyView>((project, index) => ({
      ...project,
      summary: project.rawText || project.summary,
      id: `project:${index}`,
      sourceIndex: index,
    }))
    .filter((project) => !isTemplateModuleHidden(overrides, project.id));

  const contactLinks: ResumeLink[] = [
    data.profile.email ? { label: "Email", url: `mailto:${data.profile.email}` } : null,
    data.profile.phone ? { label: "Phone", url: `tel:${data.profile.phone}` } : null,
    ...(data.profile.links || []),
  ].filter((item): item is ResumeLink => Boolean(item));

  return {
    hero: {
      name: data.profile.name,
      headline: overrides?.composition?.heroHeadline || data.profile.headline,
      summary: overrides?.composition?.about || data.profile.summary,
      location: data.profile.location,
      image: resolveImage(overrides, "hero", data.profile.avatarUrl),
    },
    featuredWorks: galleryItems.slice(0, 6),
    otherWorks: galleryItems.slice(6),
    caseStudies,
    skills: data.skills,
    contactLinks,
  };
}

function resolveImage(
  overrides: TemplateOverrides | undefined,
  slotId: string,
  sourceImageUrl?: string,
): TemplateImageOverride {
  if (overrides?.imageOverrides[slotId]) {
    return overrides.imageOverrides[slotId];
  }

  if (sourceImageUrl) {
    return {
      src: sourceImageUrl,
      alt: "Portfolio item image",
    };
  }

  return portfolioGridDefaultImages[slotId] || portfolioGridDefaultImages[`work:${Number(slotId.split(":")[1] || 0) % 3}`] || portfolioGridDefaultImages["work:0"];
}
