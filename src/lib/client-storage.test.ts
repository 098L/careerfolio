import assert from "node:assert/strict";
import test from "node:test";

import {
  readStoredHtmlPreviewResult,
  writeStoredHtmlPreviewResult,
} from "./client-storage.ts";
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
  const values = new Map<string, string>();

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      sessionStorage: {
        getItem: (key: string) => values.get(key) ?? null,
        removeItem: (key: string) => {
          values.delete(key);
        },
        setItem: (key: string, value: string) => {
          values.set(key, value);
        },
      },
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
    },
  });
}
