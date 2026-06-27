"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { CareerfolioShell } from "@/components/careerfolio/Shell";
import { TemplatePreview } from "@/components/careerfolio/TemplatePreview";
import { sampleResumeData } from "@/data/sampleResumeData";
import {
  readStoredResumeParseResult,
  subscribeStoredResumeParseResult,
  writeStoredResumeParseResult,
} from "@/lib/client-storage";
import type { ResumeParseResponse } from "@/lib/resume-parse-response";
import { recommendTemplate } from "@/lib/template-recommendation";
import type { SiteTemplateId } from "@/types/resume";

const templateRows = [
  {
    id: "project-pro",
    kicker: "Project Pro",
    title: "项目经历型",
    copy: "把项目经历放在最前面，适合项目、实习、课程作品比较完整的同学。",
    suitable: "项目经历丰富，想快速证明实践能力。",
    highlight: "项目成果、个人贡献、技能标签、链接。",
    variant: "project",
    options: ["Product Builder", "Case Study"],
  },
  {
    id: "growth-story",
    kicker: "Growth Story",
    title: "成长叙事型",
    copy: "用时间线和关键转折组织经历，帮助面试官理解你为什么适合这个方向。",
    suitable: "转专业、复合背景、经历分散但成长逻辑清楚。",
    highlight: "学习路径、关键选择、个人特质、证据化经历。",
    variant: "growth",
    options: ["Story Timeline", "Growth Path"],
  },
  {
    id: "portfolio-grid",
    kicker: "Portfolio Grid",
    title: "作品宫格型",
    copy: "用作品、截图、链接和视觉成果说话，让页面更像一个清晰的作品集入口。",
    suitable: "有设计稿、Demo、研究报告、开发项目、论文或可视化成果。",
    highlight: "作品封面、成果链接、项目分类、视觉浏览效率。",
    variant: "grid",
    options: ["Selected Works", "Gallery Portfolio"],
  },
] as const;

export function TemplatesClient() {
  const storedResult = useSyncExternalStore(
    subscribeStoredResumeParseResult,
    readStoredResumeParseResult,
    () => null,
  );
  const result: ResumeParseResponse = storedResult || buildSampleResult();
  const recommendation = result?.recommendation;

  function selectTemplate(templateId: SiteTemplateId) {
    writeStoredResumeParseResult({
      ...result,
      recommendation: {
        templateId,
        reason: templateReason(templateId),
      },
    });
  }

  return (
    <CareerfolioShell active="templates">
      <section className="cf-main">
        <p className="cf-eyebrow">Choose a Template</p>
        <h1 className="cf-title">
          选择一种，最适合<span className="cf-accent">展示你</span>的方式。
        </h1>
        <p className="cf-lead">
          模板不是换皮肤，而是决定面试官先看见什么：项目能力、成长路径，还是作品成果。先选一个方向，后面还可以继续调整内容。
        </p>

        {recommendation ? (
          <div className="cf-recommendation">
            <strong>推荐：{templateLabel(recommendation.templateId)}</strong>
            <span>{recommendation.reason}</span>
          </div>
        ) : null}

        <div className="cf-template-list">
          {templateRows.map((row) => (
            <article className="cf-template-row" key={row.id}>
              <div className="cf-template-info">
                <p className="cf-template-kicker">{row.kicker}</p>
                <h2 className="cf-template-row-title">{row.title}</h2>
                <p className="cf-template-copy">{row.copy}</p>
                <div className="cf-meta-lines">
                  <div>
                    <strong>适合</strong>
                    <span>{row.suitable}</span>
                  </div>
                  <div>
                    <strong>突出</strong>
                    <span>{row.highlight}</span>
                  </div>
                </div>
              </div>

              <div className="cf-template-options" aria-label={`${row.title}模板选项`}>
                <button className="cf-arrow-btn" type="button" aria-label="上一组模板">
                  ‹
                </button>
                <div className="cf-template-track">
                  {row.options.map((option) => (
                    <div className={`cf-option-card ${recommendation?.templateId === row.id ? "is-recommended" : ""}`} key={option}>
                      <TemplatePreview title={option.replace(" ", "\n")} variant={row.variant} />
                      <h3 className="cf-option-name">{option}</h3>
                      <Link
                        className="cf-select-btn"
                        href="/preview"
                        onClick={() => selectTemplate(row.id)}
                      >
                        选择模板
                      </Link>
                    </div>
                  ))}
                </div>
                <button className="cf-arrow-btn" type="button" aria-label="下一组模板">
                  ›
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </CareerfolioShell>
  );
}

function buildSampleResult(): ResumeParseResponse {
  return {
    data: sampleResumeData,
    sourceText: "",
    warnings: ["未找到解析结果，当前使用示例简历。"],
    recommendation: recommendTemplate(sampleResumeData),
    inputKind: "sample",
    usedFallback: true,
  };
}


function templateLabel(templateId: SiteTemplateId) {
  if (templateId === "project-pro") return "Project Pro / 项目经历型";
  if (templateId === "portfolio-grid") return "Portfolio Grid / 作品宫格型";
  return "Growth Story / 成长叙事型";
}

function templateReason(templateId: SiteTemplateId) {
  if (templateId === "project-pro") return "你选择了项目经历型模板，预览页会优先展示项目与实践证明。";
  if (templateId === "portfolio-grid") return "你选择了作品宫格型模板，预览页会优先展示作品、链接与成果入口。";
  return "你选择了成长叙事型模板，预览页会优先展示时间线、个人特质和成长路径。";
}
