import assert from "node:assert/strict";
import test from "node:test";

import { normalizeResumeDisplayText } from "./resume-text-format.ts";

test("normalizeResumeDisplayText merges PDF visual wraps inside sentences", () => {
  const text = [
    "场景定义与体验设计:基于用户需求挖掘温度舒适、氛围营造等高价值座舱场景,梳理定义13个核心场景的",
    "体验目标,围绕用户表",
    "达、情境记忆能力、Prompt 调优与功能策略设计等内容,沉淀 Agent 场景配置范式。",
  ].join("\n");

  assert.equal(
    normalizeResumeDisplayText(text),
    "场景定义与体验设计:基于用户需求挖掘温度舒适、氛围营造等高价值座舱场景,梳理定义13个核心场景的体验目标,围绕用户表达、情境记忆能力、Prompt 调优与功能策略设计等内容,沉淀 Agent 场景配置范式。",
  );
});

test("normalizeResumeDisplayText preserves semantic paragraph starts", () => {
  const text = [
    "智能座舱Agent架构升级项目",
    "背景简述:为了提升车载语音助手NOMI的智能感。",
    "场景定义与体验设计:沉淀 Agent 场景配置范式。",
    "评测验收与迭代优化:",
    "模型验收评测:参与模型训练验收方案设计。",
  ].join("\n");

  assert.equal(
    normalizeResumeDisplayText(text),
    [
      "智能座舱Agent架构升级项目",
      "背景简述:为了提升车载语音助手NOMI的智能感。",
      "场景定义与体验设计:沉淀 Agent 场景配置范式。",
      "评测验收与迭代优化:",
      "模型验收评测:参与模型训练验收方案设计。",
    ].join("\n"),
  );
});
