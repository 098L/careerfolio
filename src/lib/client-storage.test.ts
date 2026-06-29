import assert from "node:assert/strict";
import test from "node:test";

import {
  readStoredResumeParseResult,
  readStoredHtmlPreviewResult,
  writeStoredResumeParseResult,
  writeStoredHtmlPreviewResult,
} from "./client-storage.ts";
import type { ResumeParseResponse } from "./resume-parse-response.ts";
import type { ResumeData } from "@/types/resume";

const resumeData: ResumeData = {
  profile: {
    name: "Zara Zhang",
    headline: "AI 产品实习生",
    summary: "关注 AI 求职表达。",
    email: "zara@example.com",
  },
  education: [],
  experiences: [],
  projects: [
    {
      title: "AI 求职展示页生成器",
      summary: "把简历转成展示页。",
    },
  ],
  works: [],
  skills: [],
  traits: [],
};

const parseResult: ResumeParseResponse = {
  data: resumeData,
  sourceText: "Zara Zhang resume",
  warnings: [],
  recommendation: {
    categoryId: "project",
    templateId: "project-pro",
    reason: "Project-focused resume.",
  },
  inputKind: "text",
  usedFallback: false,
};

test("resume parse result persists in localStorage", () => {
  const storage = installFakeWindow();

  writeStoredResumeParseResult(parseResult);

  assert.equal(storage.local.get("careerfolio.resumeParseResult"), JSON.stringify(parseResult));
  assert.deepEqual(readStoredResumeParseResult(), parseResult);
});

test("resume parse result migrates from sessionStorage to localStorage", () => {
  const storage = installFakeWindow();
  storage.session.set("careerfolio.resumeParseResult", JSON.stringify(parseResult));

  const restored = readStoredResumeParseResult();

  assert.deepEqual(restored, parseResult);
  assert.equal(storage.local.get("careerfolio.resumeParseResult"), JSON.stringify(parseResult));
});

test("corrupt resume parse result is cleared from persistent storage", () => {
  const storage = installFakeWindow();
  storage.local.set("careerfolio.resumeParseResult", "{bad json");

  assert.equal(readStoredResumeParseResult(), null);
  assert.equal(storage.local.has("careerfolio.resumeParseResult"), false);
});

test("stored HTML preview restores by resume data and template", () => {
  installFakeWindow();

  writeStoredHtmlPreviewResult(resumeData, "project-pro", {
    html: "<!DOCTYPE html><html><body>edited html</body></html>",
    warnings: ["warning"],
  });

  const restored = readStoredHtmlPreviewResult(resumeData, "project-pro");
  assert.equal(restored?.html.includes("edited html"), true);
  assert.deepEqual(restored?.warnings, ["warning"]);
});

test("stored HTML preview is ignored for another template or changed resume", () => {
  installFakeWindow();

  writeStoredHtmlPreviewResult(resumeData, "project-pro", {
    html: "<!DOCTYPE html><html><body>edited html</body></html>",
    warnings: [],
  });

  const changedResume = {
    ...resumeData,
    profile: { ...resumeData.profile, name: "Changed Name" },
  };

  assert.equal(readStoredHtmlPreviewResult(resumeData, "growth-story"), null);
  assert.equal(readStoredHtmlPreviewResult(changedResume, "project-pro"), null);
});

function installFakeWindow() {
  const session = new Map<string, string>();
  const local = new Map<string, string>();

  function createStorage(values: Map<string, string>) {
    return {
      getItem: (key: string) => values.get(key) ?? null,
      removeItem: (key: string) => {
        values.delete(key);
      },
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
    };
  }

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: createStorage(local),
      sessionStorage: createStorage(session),
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
    },
  });

  return { local, session };
}
