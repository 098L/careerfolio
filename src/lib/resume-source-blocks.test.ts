import assert from "node:assert/strict";
import test from "node:test";

import { extractResumeSourceBlocks } from "./resume-source-blocks.ts";

test("extractResumeSourceBlocks keeps adjacent internships in separate source blocks", () => {
  const sourceText = [
    "实习经历",
    "蔚来 AI产品经理实习生 2025-09 - 2026-02",
    "智能座舱Agent架构升级项目",
    "场景定义与体验设计：沉淀 Agent 场景配置范式。",
    "链路推进与协同落地：推进10+轮实车测试。",
    "",
    "好未来 产品经理实习生 2025-06 - 2025-09",
    "学习机应用商店商业化优化项目",
    "特征模型构建：对90+APP深度特征提取。",
    "结果验证：下载成功率由33%提升至42%。",
  ].join("\n");

  const blocks = extractResumeSourceBlocks(sourceText);
  const experienceBlocks = blocks.filter((block) => block.type === "experience");

  assert.equal(experienceBlocks.length, 2);
  assert.match(experienceBlocks[0].rawText, /蔚来/);
  assert.doesNotMatch(experienceBlocks[0].rawText, /好未来/);
  assert.doesNotMatch(experienceBlocks[0].rawText, /学习机应用商店/);
  assert.match(experienceBlocks[1].rawText, /好未来/);
  assert.match(experienceBlocks[1].rawText, /学习机应用商店/);
});
