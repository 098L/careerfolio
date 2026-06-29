import type { ResumeData } from "@/types/resume";

export const defaultSkillGroups = ["Main Software", "Main Skills", "做事风格"] as const;

export type EditableResumeSection = "experiences" | "projects" | "works";
export type PreviewGenerationMode = "restore-cache" | "request-llm";

export function normalizePreviewResumeData(data: ResumeData): ResumeData {
  return {
    ...data,
    skills: ensureDefaultSkillGroups(data.skills),
  };
}

export function addEditableSectionItem(data: ResumeData, section: EditableResumeSection): ResumeData {
  return normalizePreviewResumeData({
    ...data,
    [section]: [...data[section], createEmptySectionItem(section)],
  });
}

export function removeEditableSectionItem(
  data: ResumeData,
  section: EditableResumeSection,
  indexToRemove: number,
): ResumeData {
  return normalizePreviewResumeData({
    ...data,
    [section]: data[section].filter((_, index) => index !== indexToRemove),
  });
}

export function ensureDefaultSkillGroups(skills: ResumeData["skills"]) {
  const existingByCategory = new Map(skills.map((group) => [group.category, group]));
  const defaultCategorySet = new Set<string>(defaultSkillGroups);
  const ungroupedItems = skills
    .filter((group) => !defaultCategorySet.has(group.category))
    .flatMap((group) => group.items || []);

  return defaultSkillGroups.map((category) => {
    const existing = existingByCategory.get(category);
    if (category === "Main Skills" && ungroupedItems.length) {
      return { category, items: [...(existing?.items || []), ...ungroupedItems] };
    }
    return existing ? { ...existing, items: existing.items || [] } : { category, items: [] };
  });
}

export function createEmptySectionItem(section: EditableResumeSection) {
  if (section === "experiences") {
    return {
      company: "新增经历",
      role: "职位 / 角色",
      startDate: "",
      endDate: "",
      summary: "点击预览中的文字补充这段经历。",
      highlights: [],
    };
  }

  if (section === "works") {
    return {
      title: "新增作品",
      type: "作品类型",
      summary: "点击预览中的文字补充作品说明。",
      tags: [],
    };
  }

  return {
    title: "新增项目",
    organization: "个人项目",
    period: "",
    summary: "点击预览中的文字补充项目背景、负责内容和关键产出。",
    result: "",
    tags: [],
  };
}

export function resolvePreviewGenerationMode({
  hasCachedPreview,
  hasInstruction,
  hasPreviousHtml,
}: {
  hasCachedPreview: boolean;
  hasInstruction: boolean;
  hasPreviousHtml: boolean;
}): PreviewGenerationMode {
  if (!hasInstruction && !hasPreviousHtml && hasCachedPreview) {
    return "restore-cache";
  }

  return "request-llm";
}
