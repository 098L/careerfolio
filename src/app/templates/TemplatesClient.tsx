"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

import { CareerfolioShell } from "@/components/careerfolio/Shell";
import { TemplatePreview } from "@/components/careerfolio/TemplatePreview";
import { TemplateShowcase } from "@/components/careerfolio/TemplateShowcase";
import { sampleResumeData } from "@/data/sampleResumeData";
import {
  readStoredResumeParseResult,
  subscribeStoredResumeParseResult,
  writeStoredResumeParseResult,
} from "@/lib/client-storage";
import type { ResumeParseResponse } from "@/lib/resume-parse-response";
import { recommendTemplate } from "@/lib/template-recommendation";
import { getTemplateCategory, getTemplateRegistryItem, templateCategories } from "@/html-templates/catalog";
import type { SiteTemplateId } from "@/types/resume";

export function TemplatesClient() {
  const storedResult = useSyncExternalStore(
    subscribeStoredResumeParseResult,
    readStoredResumeParseResult,
    () => null,
  );
  const result: ResumeParseResponse = storedResult || buildSampleResult();
  const recommendation = result.recommendation;
  const [previewTemplateId, setPreviewTemplateId] = useState<SiteTemplateId | null>(null);
  const recommendedCategory = getTemplateCategory(
    recommendation.categoryId || getTemplateRegistryItem(recommendation.templateId).categoryId,
  );

  function selectTemplate(templateId: SiteTemplateId) {
    const template = getTemplateRegistryItem(templateId);

    writeStoredResumeParseResult({
      ...result,
      recommendation: {
        categoryId: template.categoryId,
        templateId,
        reason: templateReason(templateId),
      },
    });
  }

  function selectTemplateIfAvailable(templateId?: SiteTemplateId) {
    if (templateId) {
      selectTemplate(templateId);
    }
  }

  return (
    <CareerfolioShell active="templates">
      <section className="cf-main">
        <p className="cf-eyebrow">Choose a Template</p>
        <h1 className="cf-title">
          选择一种，最适合<span className="cf-accent">展示你</span>的方式。
        </h1>
        <p className="cf-lead">
          先选三类模板方向，再在每一类里选择具体模板。当前已接入 4 个具体模板，未来会补齐到 6 个。
        </p>

        <div className="cf-recommendation">
          <strong>推荐类别：{recommendedCategory.title}</strong>
          <span>{recommendation.reason}</span>
        </div>

        <div className="cf-template-list">
          {templateCategories.map((row) => (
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
                  {row.slots.map((slot) => (
                    <div
                      className={`cf-option-card ${slot.id && recommendation.templateId === slot.id ? "is-recommended" : ""} ${
                        slot.status === "coming-soon" ? "is-disabled" : ""
                      }`}
                      key={slot.name}
                    >
                      <TemplatePreview title={slot.name.replace(" ", "\n")} variant={slot.previewVariant} />
                      <p className="cf-option-status">{slot.status === "available" ? "已接入" : "待补充"}</p>
                      <h3 className="cf-option-name">{slot.name}</h3>
                      {slot.id ? (
                        <div className="cf-option-actions">
                          <button
                            className="cf-select-btn cf-secondary-btn"
                            onClick={() => setPreviewTemplateId(slot.id || null)}
                            type="button"
                          >
                            查看模板
                          </button>
                          <Link
                            className="cf-select-btn"
                            href="/preview"
                            onClick={() => selectTemplateIfAvailable(slot.id)}
                          >
                            使用模板
                          </Link>
                        </div>
                      ) : (
                        <span className="cf-select-btn is-muted">等待模板</span>
                      )}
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
      {previewTemplateId ? (
        <TemplatePreviewDialog
          onClose={() => setPreviewTemplateId(null)}
          onUse={() => selectTemplate(previewTemplateId)}
          templateId={previewTemplateId}
        />
      ) : null}
    </CareerfolioShell>
  );
}

function TemplatePreviewDialog({
  onClose,
  onUse,
  templateId,
}: {
  onClose: () => void;
  onUse: () => void;
  templateId: SiteTemplateId;
}) {
  const template = getTemplateRegistryItem(templateId);

  return (
    <div className="cf-template-modal" role="dialog" aria-modal="true" aria-label={`${template.name} 模板预览`}>
      <button className="cf-template-modal-backdrop" onClick={onClose} type="button" aria-label="关闭模板预览" />
      <div className="cf-template-modal-panel">
        <div className="cf-template-modal-head">
          <div>
            <p className="cf-eyebrow">Template Preview</p>
            <h2>{template.name}</h2>
          </div>
          <div className="cf-template-modal-actions">
            <Link className="cf-select-btn" href="/preview" onClick={onUse}>
              使用模板
            </Link>
            <button className="cf-modal-close" onClick={onClose} type="button" aria-label="关闭模板预览">
              ×
            </button>
          </div>
        </div>
        <div className="cf-template-modal-body">
          <TemplateShowcase templateId={templateId} />
        </div>
      </div>
    </div>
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

function templateReason(templateId: SiteTemplateId) {
  const template = getTemplateRegistryItem(templateId);
  const category = getTemplateCategory(template.categoryId);

  return `你选择了 ${template.name}，属于${category.title}。预览页会用同一份简历内容渲染这个具体模板。`;
}
