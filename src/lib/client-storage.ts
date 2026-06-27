import type { ResumeParseResponse } from "./resume-parse-response";

export const RESUME_PARSE_STORAGE_KEY = "careerfolio.resumeParseResult";
const RESUME_PARSE_STORAGE_EVENT = "careerfolio:resumeParseResult";

let cachedRaw: string | null = null;
let cachedResult: ResumeParseResponse | null = null;

export function readStoredResumeParseResult(): ResumeParseResponse | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(RESUME_PARSE_STORAGE_KEY);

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
  window.sessionStorage.setItem(RESUME_PARSE_STORAGE_KEY, raw);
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
