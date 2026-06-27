import assert from "node:assert/strict";
import test from "node:test";

import { getDefaultResumeParseProvider, parseResumeWithLLM } from "./llm-resume-parser.ts";

test("getDefaultResumeParseProvider prefers OpenAI-compatible provider when configured", () => {
  assert.equal(getDefaultResumeParseProvider({ OPENAI_API_KEY: "sk-test" }), "openai-compatible");
  assert.equal(getDefaultResumeParseProvider({ DEEPSEEK_API_KEY: "sk-test" }), "deepseek");
});

test("parseResumeWithLLM normalizes valid model JSON", async () => {
  const result = await parseResumeWithLLM("Zara Zhang resume", {
    completeJson: async () =>
      JSON.stringify({
        profile: {
          name: "Zara Zhang",
          headline: "AI Product Intern",
          summary: "Builds AI product demos.",
          email: "zara@example.com",
        },
        projects: [{ title: "Careerfolio", summary: "Generated portfolio sites from resumes." }],
      }),
  });

  assert.equal(result.data.profile.name, "Zara Zhang");
  assert.equal(result.data.projects.length, 1);
});

test("parseResumeWithLLM retries once when the model returns invalid JSON", async () => {
  let calls = 0;
  const result = await parseResumeWithLLM("Zara Zhang resume", {
    completeJson: async () => {
      calls += 1;
      if (calls === 1) {
        return "not json";
      }

      return JSON.stringify({
        profile: {
          name: "Zara Zhang",
          headline: "AI Product Intern",
          summary: "Builds AI product demos.",
        },
      });
    },
  });

  assert.equal(calls, 2);
  assert.equal(result.data.profile.name, "Zara Zhang");
  assert.match(result.warnings.join("\n"), /重新解析/);
});

test("parseResumeWithLLM restores raw text from source blocks by sourceBlockId", async () => {
  const sourceText = [
    "实习经历",
    "蔚来 AI产品经理实习生 2025-09 - 2026-02",
    "智能座舱Agent架构升级项目",
    "场景定义与体验设计：沉淀 Agent 场景配置范式。",
    "",
    "好未来 产品经理实习生 2025-06 - 2025-09",
    "学习机应用商店商业化优化项目",
    "结果验证：下载成功率由33%提升至42%。",
  ].join("\n");

  const result = await parseResumeWithLLM(sourceText, {
    completeJson: async () =>
      JSON.stringify({
        profile: { name: "Zara" },
        education: [],
        experiences: [
          {
            sourceBlockId: "experience-1",
            company: "蔚来",
            role: "AI产品经理实习生",
            summary: "被模型简化的蔚来内容",
            highlights: [],
          },
          {
            sourceBlockId: "experience-2",
            company: "好未来",
            role: "产品经理实习生",
            summary: "被模型简化的好未来内容",
            highlights: [],
          },
        ],
        projects: [],
        works: [],
        skills: [],
        traits: [],
      }),
  });

  assert.match(result.data.experiences[0].rawText || "", /智能座舱Agent架构升级项目/);
  assert.doesNotMatch(result.data.experiences[0].rawText || "", /学习机应用商店/);
  assert.match(result.data.experiences[1].rawText || "", /学习机应用商店商业化优化项目/);
  assert.doesNotMatch(result.data.experiences[1].rawText || "", /智能座舱Agent/);
});

test("parseResumeWithLLM can send the original resume text instead of local source blocks", async () => {
  const sourceText = [
    "实习经历",
    "蔚来 AI产品经理实习生 2025-09 - 2026-02",
    "智能座舱Agent架构升级项目",
    "好未来 产品经理实习生 2025-06 - 2025-09",
    "学习机应用商店商业化优化项目",
  ].join("\n");

  const result = await parseResumeWithLLM(sourceText, {
    inputMode: "rawText",
    completeJson: async (messages) => {
      const userMessage = messages.find((message) => message.role === "user")?.content || "";

      assert.match(userMessage, /原始简历文本/);
      assert.match(userMessage, /学习机应用商店商业化优化项目/);
      assert.doesNotMatch(userMessage, /ResumeSourceBlocks/);

      return JSON.stringify({
        profile: { name: "Zara" },
        education: [],
        experiences: [
          {
            company: "蔚来",
            role: "AI产品经理实习生",
            startDate: "2025-09",
            endDate: "2026-02",
            rawText: "蔚来 AI产品经理实习生 2025-09 - 2026-02\n智能座舱Agent架构升级项目",
          },
          {
            company: "好未来",
            role: "产品经理实习生",
            startDate: "2025-06",
            endDate: "2025-09",
            rawText: "好未来 产品经理实习生 2025-06 - 2025-09\n学习机应用商店商业化优化项目",
          },
        ],
        projects: [],
        works: [],
        skills: [],
        traits: [],
      });
    },
  });

  assert.equal(result.data.experiences.length, 2);
  assert.match(result.data.experiences[1].rawText || "", /学习机应用商店/);
});
