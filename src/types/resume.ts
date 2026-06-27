export type ResumeLink = {
  label: string;
  url: string;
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
    school: string;
    degree?: string;
    major?: string;
    startDate?: string;
    endDate?: string;
    highlights?: string[];
  }[];
  experiences: {
    company: string;
    role: string;
    startDate?: string;
    endDate?: string;
    summary?: string;
    highlights: string[];
  }[];
  projects: {
    title: string;
    role?: string;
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
