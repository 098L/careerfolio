import type { ResumeData } from "@/types/resume";

type ExperienceAnchor = {
  experienceIndex: number;
  lineIndex: number;
};

export function repairExperienceRawTextBoundaries(data: ResumeData, sourceText: string): ResumeData {
  if (data.experiences.length < 2 || !sourceText.trim()) {
    return data;
  }

  const lines = sourceText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const anchors = data.experiences
    .map((experience, experienceIndex) => {
      const lineIndex = findExperienceAnchorLine(lines, experience);
      return lineIndex === null ? null : { experienceIndex, lineIndex };
    })
    .filter((anchor): anchor is ExperienceAnchor => Boolean(anchor))
    .sort((a, b) => a.lineIndex - b.lineIndex);

  if (anchors.length < 2) {
    return data;
  }

  const anchorsByExperience = new Map(anchors.map((anchor, sortedIndex) => [anchor.experienceIndex, { ...anchor, sortedIndex }]));
  const experiences = data.experiences.map((experience, experienceIndex) => {
    const anchor = anchorsByExperience.get(experienceIndex);

    if (!anchor) {
      return experience;
    }

    const nextAnchor = anchors[anchor.sortedIndex + 1];
    const endLineIndex = nextAnchor?.lineIndex ?? findNextSectionBoundary(lines, anchor.lineIndex + 1);
    const rawText = lines.slice(anchor.lineIndex, endLineIndex).join("\n").trim();

    return rawText ? { ...experience, rawText } : experience;
  });

  return { ...data, experiences };
}

function findExperienceAnchorLine(
  lines: string[],
  experience: ResumeData["experiences"][number],
): number | null {
  const directAnchor = findBestAnchorLine(lines, experience, 1);

  if (directAnchor !== null) {
    return directAnchor;
  }

  return findBestAnchorLine(lines, experience, 5);
}

function findBestAnchorLine(
  lines: string[],
  experience: ResumeData["experiences"][number],
  windowSize: number,
): number | null {
  let bestLineIndex: number | null = null;
  let bestScore = 0;

  lines.forEach((_, lineIndex) => {
    const windowText = lines.slice(lineIndex, lineIndex + windowSize).join(" ");
    const score = scoreExperienceWindow(windowText, experience);

    if (score > bestScore) {
      bestScore = score;
      bestLineIndex = lineIndex;
    }
  });

  return bestScore >= 5 ? bestLineIndex : null;
}

function scoreExperienceWindow(windowText: string, experience: ResumeData["experiences"][number]) {
  const compactWindow = compact(windowText);
  let score = 0;

  if (experience.company && compactWindow.includes(compact(experience.company))) {
    score += 4;
  }

  if (experience.role && compactWindow.includes(compact(experience.role))) {
    score += 3;
  }

  if (dateDigits(experience.startDate) && compactWindow.includes(dateDigits(experience.startDate))) {
    score += 2;
  }

  if (dateDigits(experience.endDate) && compactWindow.includes(dateDigits(experience.endDate))) {
    score += 2;
  }

  return score;
}

function compact(value = "") {
  return value.replace(/\s+/g, "").replace(/[./年月\-–—至~到]/g, "");
}

function dateDigits(value?: string) {
  return value?.replace(/\D/g, "") || "";
}

function findNextSectionBoundary(lines: string[], startIndex: number): number | undefined {
  const boundaryIndex = lines.findIndex((line, index) => index >= startIndex && isResumeSectionHeading(line));
  return boundaryIndex === -1 ? undefined : boundaryIndex;
}

function isResumeSectionHeading(line: string) {
  return /^(教育经历|教育背景|项目经历|项目经验|作品|作品成果|技能|技能证书|荣誉|奖项|自我评价|个人总结)(\s*[:：])?$/.test(line);
}
