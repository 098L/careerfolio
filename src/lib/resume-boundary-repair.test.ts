import assert from "node:assert/strict";
import test from "node:test";

import { repairExperienceRawTextBoundaries } from "./resume-boundary-repair.ts";
import type { ResumeData } from "@/types/resume";

function baseResumeData(): ResumeData {
  return {
    profile: { name: "Zara", headline: "AI PM", summary: "" },
    education: [],
    experiences: [
      {
        company: "蔚来",
        role: "AI产品经理实习生",
        startDate: "2025-09",
        endDate: "2026-02",
        rawText: "蔚来 - 人工智能及情感体验团队 AI产品经理实习生 2025.09——2026.02\n智能座舱Agent架构升级项目\n学习机应用商店商业化优化项目",
        highlights: [],
      },
      {
        company: "好未来",
        role: "产品经理实习生",
        startDate: "2025-06",
        endDate: "2025-09",
        rawText: "好未来-硬件系统部 产品经理实习生 2025.06——2025.09",
        highlights: [],
      },
    ],
    projects: [],
    works: [],
    skills: [],
    traits: [],
  };
}

test("repairExperienceRawTextBoundaries restores adjacent internship text by original anchors", () => {
  const sourceText = [
    "实习 / 工作经历",
    "蔚来 - 人工智能及情感体验团队 AI产品经理实习生 2025.09——2026.02",
    "智能座舱Agent架构升级项目",
    "链路推进与协同落地：推进10+轮实车测试及4个关键版本迭代。",
    "好未来-硬件系统部 产品经理实习生 2025.06——2025.09",
    "学习机应用商店商业化优化项目",
    "结果验证：上线后应用月下载成功率由33%提升至42%。",
    "项目经历",
    "职业主页设计",
  ].join("\n");

  const repaired = repairExperienceRawTextBoundaries(baseResumeData(), sourceText);

  assert.match(repaired.experiences[0].rawText || "", /智能座舱Agent架构升级项目/);
  assert.doesNotMatch(repaired.experiences[0].rawText || "", /学习机应用商店商业化优化项目/);
  assert.match(repaired.experiences[1].rawText || "", /学习机应用商店商业化优化项目/);
  assert.doesNotMatch(repaired.experiences[1].rawText || "", /职业主页设计/);
});
