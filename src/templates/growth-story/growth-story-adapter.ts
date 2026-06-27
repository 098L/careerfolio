import { isTemplateModuleHidden } from "../../lib/template-overrides.ts";
import type { ResumeData, ResumeLink, TemplateImageOverride, TemplateOverrides } from "@/types/resume";

type TimelineItem = {
  id: string;
  period: string;
  title: string;
  description: string;
  source: "education" | "experience";
  sourceIndex: number;
};

export const growthStoryDefaultImages: Record<string, TemplateImageOverride> = {
  hero: {
    src: "https://images.unsplash.com/photo-1520813792240-56fc4a3765a7?auto=format&fit=crop&w=900&q=80",
    alt: "Warm portrait placeholder",
  },
  "project:0": {
    src: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
    alt: "Workspace project placeholder",
  },
  "project:1": {
    src: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    alt: "Digital product placeholder",
  },
  contact: {
    src: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80",
    alt: "Contact placeholder",
  },
};

export function buildGrowthStoryViewModel(data: ResumeData, overrides?: TemplateOverrides) {
  const educationTimeline: TimelineItem[] = data.education.map((item, index) => ({
    id: `education:${index}`,
    period: formatPeriod(item.startDate, item.endDate),
    title: [item.school, item.major].filter(Boolean).join(" · "),
    description: item.highlights?.join(" ") || item.degree || "Education experience",
    source: "education",
    sourceIndex: index,
  }));

  const experienceTimeline: TimelineItem[] = data.experiences.map((item, index) => ({
    id: `experience:${index}`,
    period: formatPeriod(item.startDate, item.endDate),
    title: [item.role, item.company].filter(Boolean).join(" · "),
    description: item.rawText || item.summary || item.highlights.join("\n"),
    source: "experience",
    sourceIndex: index,
  }));

  const timeline = applyTimelineOrder(
    [...educationTimeline, ...experienceTimeline].filter((item) => !isTemplateModuleHidden(overrides, item.id)),
    overrides?.composition?.timelineOrder,
  );

  const projects = data.projects
    .map((project, index) => ({
      ...project,
      summary: project.rawText || project.summary,
      id: `project:${index}`,
      sourceIndex: index,
      image: resolveImage(overrides, `project:${index}`),
    }))
    .filter((project) => !isTemplateModuleHidden(overrides, project.id));

  const orderedProjects = applyProjectOrder(projects, overrides?.composition?.featuredProjectTitles);

  const contactLinks: ResumeLink[] = [
    data.profile.email ? { label: "Email", url: `mailto:${data.profile.email}` } : null,
    data.profile.phone ? { label: "Phone", url: `tel:${data.profile.phone}` } : null,
    ...(data.profile.links || []),
  ].filter((item): item is ResumeLink => Boolean(item));

  return {
    hero: {
      name: data.profile.name,
      headline: overrides?.composition?.heroHeadline || data.profile.headline,
      location: data.profile.location,
      image: resolveImage(overrides, "hero"),
    },
    about: overrides?.composition?.about || data.profile.summary,
    traits: data.traits.slice(0, 3),
    timeline,
    featuredProjects: orderedProjects.slice(0, 2),
    otherProjects: orderedProjects.slice(2),
    skills: data.skills,
    contactLinks,
    contactImage: resolveImage(overrides, "contact"),
  };
}

function resolveImage(overrides: TemplateOverrides | undefined, slotId: string): TemplateImageOverride {
  return overrides?.imageOverrides[slotId] || growthStoryDefaultImages[slotId] || growthStoryDefaultImages["project:0"];
}

function applyTimelineOrder(items: TimelineItem[], order: string[] | undefined) {
  if (!order?.length) {
    return items;
  }

  return [...items].sort((a, b) => {
    const aIndex = order.indexOf(a.id);
    const bIndex = order.indexOf(b.id);

    if (aIndex === -1 && bIndex === -1) return 0;
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });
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

  if (startDate) {
    return startDate;
  }

  if (endDate) {
    return endDate;
  }

  return "Selected period";
}
