type PreviewSrcDocStateKind = "loading" | "ready" | "no-data" | "error";

export function resolvePreviewSrcDoc({
  editing,
  errorHtml,
  loadingHtml,
  readyHtml,
  stateKind,
  toEditableHtml,
}: {
  editing: boolean;
  errorHtml: string;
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

  return loadingHtml;
}
