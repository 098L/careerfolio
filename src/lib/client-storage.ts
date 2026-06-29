import type { ResumeParseResponse } from "./resume-parse-response";
import type { ResumeData, SiteTemplateId } from "@/types/resume";

export const RESUME_PARSE_STORAGE_KEY = "careerfolio.resumeParseResult";
const RESUME_PARSE_STORAGE_EVENT = "careerfolio:resumeParseResult";
const HTML_PREVIEW_STORAGE_KEY = "careerfolio.htmlPreviewResult.v2";

let cachedRaw: string | null = null;
let cachedResult: ResumeParseResponse | null = null;

export type StoredHtmlPreviewResult = {
  html: string;
  warnings: string[];
  templateId: SiteTemplateId;
  resumeSignature: string;
  updatedAt: number;
};

export function readStoredResumeParseResult(): ResumeParseResponse | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = readStoredResumeParseRaw();

  if (!raw) {
    cachedRaw = null;
    cachedResult = null;
    return null;
  }

  if (raw === cachedRaw) {
    return cachedResult;
  }

  try {
    cachedRaw = raw;
    cachedResult = JSON.parse(raw) as ResumeParseResponse;
    return cachedResult;
  } catch {
    window.localStorage.removeItem(RESUME_PARSE_STORAGE_KEY);
    window.sessionStorage.removeItem(RESUME_PARSE_STORAGE_KEY);
    cachedRaw = null;
    cachedResult = null;
    return null;
  }
}

export function writeStoredResumeParseResult(result: ResumeParseResponse) {
  if (typeof window === "undefined") {
    return;
  }

  const raw = JSON.stringify(result);
  cachedRaw = raw;
  cachedResult = result;
  window.localStorage.setItem(RESUME_PARSE_STORAGE_KEY, raw);
  window.sessionStorage.removeItem(RESUME_PARSE_STORAGE_KEY);
  window.dispatchEvent(new Event(RESUME_PARSE_STORAGE_EVENT));
}

export function subscribeStoredResumeParseResult(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  function handleStorage(event: StorageEvent) {
    if (!event.key || event.key === RESUME_PARSE_STORAGE_KEY) {
      cachedRaw = null;
      cachedResult = null;
      onStoreChange();
    }
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener(RESUME_PARSE_STORAGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(RESUME_PARSE_STORAGE_EVENT, onStoreChange);
  };
}

function readStoredResumeParseRaw() {
  const localRaw = window.localStorage.getItem(RESUME_PARSE_STORAGE_KEY);

  if (localRaw) {
    return localRaw;
  }

  const sessionRaw = window.sessionStorage.getItem(RESUME_PARSE_STORAGE_KEY);

  if (sessionRaw) {
    window.localStorage.setItem(RESUME_PARSE_STORAGE_KEY, sessionRaw);
  }

  return sessionRaw;
}

export function readStoredHtmlPreviewResult(
  data: ResumeData,
  templateId: SiteTemplateId,
): StoredHtmlPreviewResult | null {
  if (typeof window === "undefined") {
    return null;
  }

  const resumeSignature = createResumeSignature(data);
  const raw = window.sessionStorage.getItem(HTML_PREVIEW_STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const store = JSON.parse(raw) as Record<string, StoredHtmlPreviewResult>;
    const item = store[htmlPreviewStoreKey(templateId, resumeSignature)];
    return item && item.resumeSignature === resumeSignature && item.templateId === templateId ? item : null;
  } catch {
    window.sessionStorage.removeItem(HTML_PREVIEW_STORAGE_KEY);
    return null;
  }
}

export function writeStoredHtmlPreviewResult(
  data: ResumeData,
  templateId: SiteTemplateId,
  result: Pick<StoredHtmlPreviewResult, "html" | "warnings">,
) {
  if (typeof window === "undefined") {
    return;
  }

  const resumeSignature = createResumeSignature(data);
  let store: Record<string, StoredHtmlPreviewResult> = {};

  try {
    store = JSON.parse(window.sessionStorage.getItem(HTML_PREVIEW_STORAGE_KEY) || "{}") as Record<
      string,
      StoredHtmlPreviewResult
    >;
  } catch {
    store = {};
  }

  store[htmlPreviewStoreKey(templateId, resumeSignature)] = {
    ...result,
    templateId,
    resumeSignature,
    updatedAt: Date.now(),
  };
  window.sessionStorage.setItem(HTML_PREVIEW_STORAGE_KEY, JSON.stringify(store));
}

export function createResumeSignature(data: ResumeData) {
  const raw = JSON.stringify(data);
  let hash = 0;

  for (let index = 0; index < raw.length; index++) {
    hash = Math.imul(31, hash) + raw.charCodeAt(index);
  }

  return `${data.profile.name || "anonymous"}:${hash >>> 0}`;
}

function htmlPreviewStoreKey(templateId: SiteTemplateId, resumeSignature: string) {
  return `${templateId}:${resumeSignature}`;
}
