type PreviewSrcDocStateKind = "loading" | "ready" | "no-data" | "error";

export function resolvePreviewSrcDoc({
  editing,
  errorHtml,
  errorMessage,
  loadingHtml,
  readyHtml,
  stateKind,
  toEditableHtml,
}: {
  editing: boolean;
  errorHtml: string;
  errorMessage?: string;
  loadingHtml: string;
  readyHtml: string;
  stateKind: PreviewSrcDocStateKind;
  toEditableHtml: (html: string, editing: boolean) => string;
}) {
  if (stateKind === "ready") {
    return toEditableHtml(readyHtml, editing);
  }

  if (stateKind === "error" && errorHtml) {
    return errorHtml;
  }

  if (stateKind === "error") {
    return errorPreviewHtml(errorMessage || "生成失败，请查看页面提示。");
  }

  return loadingHtml;
}

function errorPreviewHtml(message: string) {
  return `<!DOCTYPE html><html lang="zh-CN"><body style="margin:0;display:grid;min-height:100vh;place-items:center;background:#f3f3f3;color:#606060;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;"><main style="max-width:640px;padding:32px;text-align:center;"><h1 style="margin:0 0 12px;color:#181717;font-size:24px;">生成失败</h1><p style="margin:0;line-height:1.7;">${escapeHtml(message)}</p></main></body></html>`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
