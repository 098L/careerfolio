import { isTemplateModuleHidden } from "../../lib/template-overrides.ts";
import type { ResumeData, ResumeLink, TemplateImageOverride, TemplateOverrides } from "@/types/resume";

type ProjectView = ResumeData["projects"][number] & {
  id: string;
  sourceIndex: number;
  image: TemplateImageOverride;
};

type ExperienceView = ResumeData["experiences"][number] & {
  id: string;
  sourceIndex: number;
  period: string;
};

export const projectProDefaultImages: Record<string, TemplateImageOverride> = {
  hero: {
    src: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80",
    alt: "Focused workspace placeholder",
  },
  "project:0": {
    src: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1200&q=80",
    alt: "Product project placeholder",
  },
  "project:1": {
    src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
    alt: "Team project placeholder",
  },
  contact: {
    src: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    alt: "Digital product placeholder",
  },
};

export function buildProjectProViewModel(data: ResumeData, overrides?: TemplateOverrides) {
  const projects = data.projects
    .map<ProjectView>((project, index) => ({
      ...project,
      summary: project.rawText || compactText([project.summary, project.problem, ...(project.actions || []), project.result]),
      id: `project:${index}`,
      sourceIndex: index,
      image: resolveImage(overrides, `project:${index}`),
    }))
    .filter((project) => !isTemplateModuleHidden(overrides, project.id));

  const orderedProjects = applyProjectOrder(projects, overrides?.composition?.featuredProjectTitles);

  const experiences = data.experiences
    .map<ExperienceView>((experience, index) => ({
      ...experience,
      summary: experience.rawText || compactText([experience.summary, ...experience.highlights]),
      id: `experience:${index}`,
      sourceIndex: index,
      period: formatPeriod(experience.startDate, experience.endDate),
    }))
    .filter((experience) => !isTemplateModuleHidden(overrides, experience.id));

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
      image: resolveImage(overrides, "hero"),
    },
    stats: [
      { label: "Projects", value: String(data.projects.length) },
      { label: "Experience", value: String(data.experiences.length) },
      { label: "Skill groups", value: String(data.skills.length) },
    ],
    featuredProjects: orderedProjects.slice(0, 2),
    otherProjects: orderedProjects.slice(2),
    experiences,
    skills: data.skills,
    contactLinks,
    contactImage: resolveImage(overrides, "contact"),
  };
}

function resolveImage(overrides: TemplateOverrides | undefined, slotId: string): TemplateImageOverride {
  return overrides?.imageOverrides[slotId] || projectProDefaultImages[slotId] || projectProDefaultImages["project:0"];
}

function applyProjectOrder<T extends { title: string }>(projects: T[], titles: string[] | undefined) {
  if (!titles?.length) {
    return projects;
  }

  return [...projects].sort((a, b) => {
    const aIndex = titles.indexOf(a.title);
    const bIndex = titles.indexOf(b.title);

    if (aIndex === -1 && bIndex === -1) return 0;
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });
}

function formatPeriod(startDate?: string, endDate?: string) {
  if (startDate && endDate) {
    return `${startDate} - ${endDate}`;
  }

  return startDate || endDate || "Selected period";
}

function compactText(parts: Array<string | undefined>) {
  return parts.map((part) => part?.trim()).filter(Boolean).join("\n");
}
