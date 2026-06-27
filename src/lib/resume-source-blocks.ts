import type { ResumeSourceBlock, ResumeSourceBlockType } from "@/types/resume";

type WorkingBlock = {
  type: ResumeSourceBlockType;
  startLine: number;
  lines: string[];
  heading?: string;
};

const sectionHeadingPatterns: { type: ResumeSourceBlockType; pattern: RegExp }[] = [
  { type: "experience", pattern: /^(实习|工作|经历|工作经历|实习经历|professional experience|experience)$/i },
  { type: "project", pattern: /^(项目|项目经历|projects?|project experience)$/i },
  { type: "education", pattern: /^(教育|教育经历|education)$/i },
  { type: "skills", pattern: /^(技能|技能证书|skills?|certifications?)$/i },
];

export function extractResumeSourceBlocks(sourceText: string): ResumeSourceBlock[] {
  const rawLines = sourceText.split(/\r?\n/);
  const blocks: ResumeSourceBlock[] = [];
  let currentSection: ResumeSourceBlockType = "unknown";
  let current: WorkingBlock | null = null;

  rawLines.forEach((rawLine, index) => {
    const lineNumber = index + 1;
    const line = normalizeLine(rawLine);

    if (!line) {
      return;
    }

    const sectionType = getSectionType(line);

    if (sectionType) {
      pushBlock(blocks, current);
      current = null;
      currentSection = sectionType;
      return;
    }

    const lineType = inferLineBlockType(line, currentSection);
    const shouldStartBlock = Boolean(lineType) && (!current || lineType !== current.type || isStrongBlockStart(line));

    if (shouldStartBlock) {
      pushBlock(blocks, current);
      current = {
        type: lineType || currentSection,
        startLine: lineNumber,
        lines: [line],
        heading: line,
      };
      return;
    }

    if (!current) {
      current = {
        type: currentSection,
        startLine: lineNumber,
        lines: [line],
        heading: line,
      };
      return;
    }

    current.lines.push(line);
  });

  pushBlock(blocks, current);

  return blocks.length ? assignBlockIds(blocks) : [{
    id: "unknown-1",
    type: "unknown",
    rawText: sourceText.trim(),
    lineRange: [1, rawLines.length],
  }];
}

function assignBlockIds(blocks: ResumeSourceBlock[]) {
  const counters = new Map<ResumeSourceBlockType, number>();

  return blocks.map((block) => {
    const nextCount = (counters.get(block.type) || 0) + 1;
    counters.set(block.type, nextCount);

    return {
      ...block,
      id: `${block.type}-${nextCount}`,
    };
  });
}

function pushBlock(blocks: ResumeSourceBlock[], block: WorkingBlock | null) {
  if (!block || block.lines.length === 0) {
    return;
  }

  blocks.push({
    id: "pending",
    type: block.type,
    rawText: block.lines.join("\n").trim(),
    lineRange: [block.startLine, block.startLine + block.lines.length - 1],
    heading: block.heading,
  });
}

function getSectionType(line: string): ResumeSourceBlockType | null {
  return sectionHeadingPatterns.find((item) => item.pattern.test(line))?.type || null;
}

function inferLineBlockType(line: string, currentSection: ResumeSourceBlockType): ResumeSourceBlockType | null {
  if (currentSection === "experience" && isExperienceStart(line)) {
    return "experience";
  }

  if (currentSection === "project" && isLikelyProjectStart(line)) {
    return "project";
  }

  if (currentSection === "education" && isEducationStart(line)) {
    return "education";
  }

  if (currentSection === "unknown" && isExperienceStart(line)) {
    return "experience";
  }

  return null;
}

function isStrongBlockStart(line: string) {
  return isExperienceStart(line) || isEducationStart(line);
}

function isExperienceStart(line: string) {
  return hasDateRange(line) && line.length <= 120 && !isBulletLine(line);
}

function isEducationStart(line: string) {
  return hasDateRange(line) && /(大学|学院|university|college|bachelor|master|硕士|本科)/i.test(line);
}

function isLikelyProjectStart(line: string) {
  return line.length <= 80 && !isBulletLine(line) && /(项目|系统|平台|工具|模型|agent|app|网站|应用|优化|研究)/i.test(line);
}

function hasDateRange(line: string) {
  return /20\d{2}[-./年]?\d{0,2}?\s*[-–—至~到]\s*(20\d{2}[-./年]?\d{0,2}?|至今|present|now)/i.test(line);
}

function isBulletLine(line: string) {
  return /^[-•·*]|^\d+[.)、]/.test(line);
}

function normalizeLine(line: string) {
  return line.replace(/\s+/g, " ").trim();
}
