import type { ResumeData, ResumeLink } from "@/types/resume";

type TimelineItem = {
  period: string;
  title: string;
  description: string;
};

export function buildGrowthStoryViewModel(data: ResumeData) {
  const educationTimeline: TimelineItem[] = data.education.map((item) => ({
    period: formatPeriod(item.startDate, item.endDate),
    title: [item.school, item.major].filter(Boolean).join(" · "),
    description: item.highlights?.join(" ") || item.degree || "Education experience",
  }));

  const experienceTimeline: TimelineItem[] = data.experiences.map((item) => ({
    period: formatPeriod(item.startDate, item.endDate),
    title: [item.role, item.company].filter(Boolean).join(" · "),
    description: item.summary || item.highlights.join(" "),
  }));

  const contactLinks: ResumeLink[] = [
    data.profile.email ? { label: "Email", url: `mailto:${data.profile.email}` } : null,
    data.profile.phone ? { label: "Phone", url: `tel:${data.profile.phone}` } : null,
    ...(data.profile.links || []),
  ].filter((item): item is ResumeLink => Boolean(item));

  return {
    hero: {
      name: data.profile.name,
      headline: data.profile.headline,
      location: data.profile.location,
      avatarUrl: data.profile.avatarUrl,
    },
    about: data.profile.summary,
    traits: data.traits.slice(0, 3),
    timeline: [...educationTimeline, ...experienceTimeline],
    featuredProjects: data.projects.slice(0, 2),
    otherProjects: data.projects.slice(2),
    skills: data.skills,
    contactLinks,
  };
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
