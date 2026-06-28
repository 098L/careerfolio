import type { ResumeData, ResumeLink } from "@/types/resume";

type UnknownRecord = Record<string, unknown>;

export type ResumeNormalizationResult = {
  data: ResumeData;
  warnings: string[];
};

export function normalizeResumeData(input: unknown): ResumeNormalizationResult {
  const root = asRecord(input);
  const profile = asRecord(root.profile);

  const data: ResumeData = {
    profile: {
      name: text(profile.name) || "未识别姓名",
      headline: text(profile.headline) || "求职展示页候选人",
      summary: text(profile.summary) || "简历中暂未识别出稳定的个人摘要，可在生成后手动补充。",
      location: optionalText(profile.location),
      email: optionalText(profile.email),
      phone: optionalText(profile.phone),
      avatarUrl: optionalText(profile.avatarUrl),
      links: normalizeLinks(profile.links),
    },
    education: arrayOfRecords(root.education).map((item) => ({
      sourceBlockId: optionalText(item.sourceBlockId),
      rawText: optionalText(item.rawText),
      school: text(item.school) || "未识别学校",
      degree: optionalText(item.degree),
      major: optionalText(item.major),
      startDate: optionalText(item.startDate),
      endDate: optionalText(item.endDate),
      highlights: stringArray(item.highlights),
    })),
    experiences: arrayOfRecords(root.experiences).map((item) => ({
      sourceBlockId: optionalText(item.sourceBlockId),
      rawText: optionalText(item.rawText),
      company: text(item.company) || "未识别组织",
      department: optionalText(item.department),
      role: text(item.role) || "未识别角色",
      startDate: optionalText(item.startDate),
      endDate: optionalText(item.endDate),
      summary: optionalText(item.summary),
      highlights: stringArray(item.highlights),
    })),
    projects: arrayOfRecords(root.projects).map((item) => ({
      sourceBlockId: optionalText(item.sourceBlockId),
      rawText: optionalText(item.rawText),
      title: text(item.title) || "未识别项目",
      role: optionalText(item.role),
      organization: optionalText(item.organization),
      location: optionalText(item.location),
      period: optionalText(item.period),
      summary: text(item.summary) || "简历中暂未识别出稳定的项目摘要，可在生成后手动补充。",
      problem: optionalText(item.problem),
      actions: stringArray(item.actions),
      result: optionalText(item.result),
      highlights: stringArray(item.highlights),
      tags: stringArray(item.tags),
      imageUrl: optionalText(item.imageUrl),
      link: optionalText(item.link),
    })),
    works: arrayOfRecords(root.works).map((item) => ({
      title: text(item.title) || "未识别作品",
      type: optionalText(item.type),
      summary: optionalText(item.summary),
      imageUrl: optionalText(item.imageUrl),
      link: optionalText(item.link),
      tags: stringArray(item.tags),
    })),
    skills: arrayOfRecords(root.skills).map((item) => ({
      category: text(item.category) || "Skills",
      items: stringArray(item.items),
    })),
    traits: arrayOfRecords(root.traits).map((item) => ({
      title: text(item.title) || "未识别特质",
      description: text(item.description) || "简历中暂未识别出稳定的特质说明。",
      evidence: optionalText(item.evidence),
    })),
  };

  return {
    data,
    warnings: buildWarnings(data),
  };
}

function buildWarnings(data: ResumeData) {
  const warnings: string[] = [];

  if (data.profile.name === "未识别姓名") {
    warnings.push("未识别到姓名，已使用占位内容。");
  }

  if (!data.profile.email && !data.profile.phone && (!data.profile.links || data.profile.links.length === 0)) {
    warnings.push("未识别到联系方式，生成页面前建议手动补充。");
  }

  if (data.projects.length === 0) {
    warnings.push("未识别到项目经历，模板推荐会更依赖教育、经历和个人特质。");
  }

  return warnings;
}

function normalizeLinks(value: unknown): ResumeLink[] {
  return arrayOfRecords(value)
    .map((item) => ({
      label: text(item.label) || "Link",
      url: text(item.url),
    }))
    .filter((item) => item.url.length > 0);
}

function arrayOfRecords(value: unknown): UnknownRecord[] {
  return Array.isArray(value) ? value.map(asRecord).filter((item) => Object.keys(item).length > 0) : [];
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map(text).filter(Boolean);
}

function asRecord(value: unknown): UnknownRecord {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as UnknownRecord;
  }

  return {};
}

function optionalText(value: unknown) {
  const normalized = text(value);
  return normalized || undefined;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
