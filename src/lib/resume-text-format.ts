const SEMANTIC_LINE_START = /^(背景|场景|模型|评测|实车|链路|产品|AI能力|协作|结果|漏斗|策略|特征|个性化|项目|职责|负责|成果|描述|简介|难点|方案|工作|技术|用户|数据|增长|商业化|教育|实习|经历|作品|技能)/;

export function normalizeResumeDisplayText(value: string) {
  const lines = value
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const output: string[] = [];

  for (const line of lines) {
    const previous = output[output.length - 1];

    if (!previous || shouldKeepNewLine(previous, line)) {
      output.push(line);
    } else {
      output[output.length - 1] = mergeWrappedLine(previous, line);
    }
  }

  return output.join("\n");
}

function shouldKeepNewLine(previous: string, current: string) {
  if (isShortHeading(previous) || isShortHeading(current)) {
    return true;
  }

  if (/[:：]$/.test(previous) || /^[\-•·*]/.test(current)) {
    return true;
  }

  if (SEMANTIC_LINE_START.test(current) && /[:：]/.test(current.slice(0, 14))) {
    return true;
  }

  return /[。.!?！？]$/.test(previous);
}

function isShortHeading(line: string) {
  return line.length <= 32 && !/[。.!?！？；;，,、]/.test(line);
}

function mergeWrappedLine(previous: string, current: string) {
  if (/[a-zA-Z0-9]$/.test(previous) && /^[a-zA-Z0-9]/.test(current)) {
    return `${previous} ${current}`;
  }

  return `${previous}${current}`;
}
