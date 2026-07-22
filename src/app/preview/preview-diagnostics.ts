export type PreviewGenerationDiagnostics = {
  totalMs?: number;
  usedLlm?: boolean;
  usedFallback?: boolean;
  mode?: "first-render" | "ai-edit";
  promptChars?: number;
  promptSystemChars?: number;
  promptUserChars?: number;
  previousHtmlChars?: number;
  llmMs?: number;
  parseMs?: number;
  contentValidationMs?: number;
  renderMs?: number;
  htmlValidationMs?: number;
};

export function formatPreviewDiagnostics(diagnostics?: PreviewGenerationDiagnostics) {
  if (!diagnostics) {
    return [];
  }

  return [
    diagnostics.mode === "ai-edit" ? "AI 对话" : "首次生成",
    formatDurationLabel("总耗时", diagnostics.totalMs),
    formatDurationLabel("LLM", diagnostics.llmMs),
    formatSizeLabel("Prompt", diagnostics.promptChars),
    diagnostics.previousHtmlChars ? formatSizeLabel("当前 HTML", diagnostics.previousHtmlChars) : "",
    formatDurationLabel("本地渲染", diagnostics.renderMs, { preferMs: true }),
    formatDurationLabel("HTML 校验", diagnostics.htmlValidationMs, { preferMs: true }),
    diagnostics.usedFallback ? "已兜底" : diagnostics.usedLlm ? "AI 完成" : "",
  ].filter(Boolean);
}

function formatDurationLabel(label: string, ms?: number, options: { preferMs?: boolean } = {}) {
  if (typeof ms !== "number") {
    return "";
  }

  if (options.preferMs || ms < 1000) {
    return `${label} ${Math.round(ms)}ms`;
  }

  return `${label} ${(ms / 1000).toFixed(1)}s`;
}

function formatSizeLabel(label: string, chars?: number) {
  if (typeof chars !== "number") {
    return "";
  }

  if (chars >= 1000) {
    return `${label} ${(chars / 1000).toFixed(1)}k 字`;
  }

  return `${label} ${chars} 字`;
}
