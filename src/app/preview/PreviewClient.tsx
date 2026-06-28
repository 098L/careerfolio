"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";

import { CareerfolioShell } from "@/components/careerfolio/Shell";
import { sampleResumeData } from "@/data/sampleResumeData";
import { readStoredResumeParseResult, subscribeStoredResumeParseResult, writeStoredResumeParseResult } from "@/lib/client-storage";
import {
  createDefaultTemplateOverrides,
  hideTemplateModule,
  removeTemplateImageOverride,
  setTemplateImageOverride,
} from "@/lib/template-overrides";
import { recommendTemplate } from "@/lib/template-recommendation";
import { GrowthStoryTemplate } from "@/templates/growth-story/Template";
import { GrowthWarmTemplate } from "@/templates/growth-warm/Template";
import { PortfolioGridTemplate } from "@/templates/portfolio-grid/Template";
import { ProjectProTemplate } from "@/templates/project-pro/Template";
import { getTemplateRegistryItem, templateRegistry } from "@/templates/registry";
import type { ResumeParseResponse } from "@/lib/resume-parse-response";
import type { ResumeData, SiteTemplateId, TemplateOverrides } from "@/types/resume";

export function PreviewClient() {
  const result = useSyncExternalStore(
    subscribeStoredResumeParseResult,
    readStoredResumeParseResult,
    () => null,
  );

  const data = result?.data || sampleResumeData;
  const templateId = result?.recommendation.templateId || "growth-story";
  const overrides = useMemo(
    () => ensureTemplateOverrides(result?.templateOverrides, templateId),
    [result?.templateOverrides, templateId],
  );
  const selectedTemplate = getTemplateRegistryItem(templateId);

  useEffect(() => {
    if (!result || result.templateOverrides?.composition) {
      return;
    }

    let ignore = false;
    void fetch("/api/site/compose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: result.data,
        templateId,
      }),
    })
      .then((response) => response.json())
      .then((body: { overrides?: TemplateOverrides; warnings?: string[] }) => {
        if (!ignore && body.overrides) {
          writeResult({
            ...result,
            warnings: [...result.warnings, ...(body.warnings || [])],
            templateOverrides: mergeTemplateOverrides(overrides, body.overrides),
          });
        }
      })
      .catch((error: unknown) => {
        if (ignore) {
          return;
        }

        writeResult({
          ...result,
          warnings: [
            ...result.warnings,
            error instanceof Error ? error.message : "模板编排失败，已保留默认模板。",
          ],
          templateOverrides: overrides,
        });
      });

    return () => {
      ignore = true;
    };
  }, [overrides, result, templateId]);

  return (
    <>
      <CareerfolioShell active="preview">
        <section className="cf-preview-notice">
          <div>
            <p className="cf-eyebrow">Preview & Edit</p>
            <h1>预览生成结果</h1>
            <p>
              当前使用 {selectedTemplate.label}。同一份简历数据可以切换不同模板，内容编辑会继续保留。
            </p>
          </div>
          <span>{selectedTemplate.name}</span>
        </section>
        <section className="cf-template-switcher" aria-label="切换预览模板">
          {templateRegistry.map((template) => (
            <button
              className={`cf-template-chip ${template.id === templateId ? "is-active" : ""}`}
              key={template.id}
              onClick={() => switchTemplate(template.id)}
              type="button"
            >
              {template.label}
            </button>
          ))}
        </section>
        <section className="cf-editor-hint">
          <strong>{result && !result.templateOverrides?.composition ? "正在优化模板内容..." : "可编辑预览"}</strong>
          <span>点击页面中的编辑、换图、隐藏、增加按钮，修改会暂存在浏览器里。</span>
        </section>
      </CareerfolioShell>
      <SelectedTemplate
        data={data}
        editable
        onAddExperience={() => updateData(data, overrides, addExperience)}
        onAddProject={() => updateData(data, overrides, addProject)}
        onDeleteExperience={(index) => updateData(data, overrides, (draft) => deleteExperience(draft, index))}
        onDeleteProject={(index) => updateData(data, overrides, (draft) => deleteProject(draft, index))}
        onEditExperience={(index, field, currentValue) => {
          const nextValue = promptForValue("编辑经历内容", currentValue);
          if (nextValue !== null) {
            updateData(data, overrides, (draft) => {
              draft.experiences[index] = {
                ...draft.experiences[index],
                [field]: nextValue,
              };
            });
          }
        }}
        onEditProfile={(field, currentValue) => {
          const nextValue = promptForValue("编辑文字", currentValue);
          if (nextValue !== null) {
            updateData(data, overrides, (draft) => {
              draft.profile = { ...draft.profile, [field]: nextValue };
            });
          }
        }}
        onEditProject={(index, field, currentValue) => {
          const nextValue = promptForValue("编辑项目内容", currentValue);
          if (nextValue !== null) {
            updateData(data, overrides, (draft) => {
              draft.projects[index] = {
                ...draft.projects[index],
                [field]: nextValue,
              };
            });
          }
        }}
        onHideModule={(moduleId) => writeResultWithOverrides(data, hideTemplateModule(overrides, moduleId))}
        onReplaceImage={(slotId, currentSrc) => {
          const nextSrc = promptForValue("输入新的图片 URL", currentSrc);
          if (nextSrc !== null) {
            writeResultWithOverrides(data, setTemplateImageOverride(overrides, slotId, { src: nextSrc }));
          }
        }}
        onRestoreImage={(slotId) => writeResultWithOverrides(data, removeTemplateImageOverride(overrides, slotId))}
        overrides={overrides}
        templateId={templateId}
      />
    </>
  );

  function switchTemplate(nextTemplateId: SiteTemplateId) {
    if (nextTemplateId === templateId) {
      return;
    }

    writeResult({
      data,
      sourceText: result?.sourceText || "",
      warnings: result?.warnings || [],
      recommendation: {
        categoryId: getTemplateRegistryItem(nextTemplateId).categoryId,
        templateId: nextTemplateId,
        reason: `你切换到了 ${getTemplateRegistryItem(nextTemplateId).label}，预览将使用同一份简历重新渲染。`,
      },
      inputKind: result?.inputKind || "sample",
      usedFallback: result?.usedFallback || false,
      diagnostics: result?.diagnostics,
      templateOverrides: createDefaultTemplateOverrides(nextTemplateId),
    });
  }

  function updateData(
    currentData: ResumeData,
    currentOverrides: TemplateOverrides,
    mutate: (draft: ResumeData) => void,
  ) {
    const draft = cloneResumeData(currentData);
    mutate(draft);
    writeResultWithOverrides(draft, currentOverrides);
  }

  function writeResultWithOverrides(nextData: ResumeData, nextOverrides: TemplateOverrides) {
    writeResult({
      data: nextData,
      sourceText: result?.sourceText || "",
      warnings: result?.warnings || [],
      recommendation: result?.recommendation || recommendTemplate(nextData),
      inputKind: result?.inputKind || "sample",
      usedFallback: result?.usedFallback || false,
      diagnostics: result?.diagnostics,
      templateOverrides: nextOverrides,
    });
  }
}

function SelectedTemplate({
  data,
  editable,
  onAddExperience,
  onAddProject,
  onDeleteExperience,
  onDeleteProject,
  onEditExperience,
  onEditProfile,
  onEditProject,
  onHideModule,
  onReplaceImage,
  onRestoreImage,
  overrides,
  templateId,
}: {
  data: ResumeData;
  editable: boolean;
  onAddExperience: () => void;
  onAddProject: () => void;
  onDeleteExperience: (index: number) => void;
  onDeleteProject: (index: number) => void;
  onEditExperience: (index: number, field: "summary", currentValue: string) => void;
  onEditProfile: (field: "name" | "headline" | "summary" | "location", currentValue: string) => void;
  onEditProject: (index: number, field: "summary" | "result", currentValue: string) => void;
  onHideModule: (moduleId: string) => void;
  onReplaceImage: (slotId: string, currentSrc: string) => void;
  onRestoreImage: (slotId: string) => void;
  overrides: TemplateOverrides;
  templateId: SiteTemplateId;
}) {
  const sharedProps = {
    data,
    editable,
    onAddProject,
    onDeleteProject,
    onEditProfile,
    onEditProject,
    onHideModule,
    onReplaceImage,
    onRestoreImage,
    overrides,
  };

  if (templateId === "project-pro") {
    return (
      <ProjectProTemplate
        {...sharedProps}
        onAddExperience={onAddExperience}
        onDeleteExperience={onDeleteExperience}
        onEditExperience={onEditExperience}
      />
    );
  }

  if (templateId === "portfolio-grid") {
    return <PortfolioGridTemplate {...sharedProps} />;
  }

  if (templateId === "growth-warm") {
    return (
      <GrowthWarmTemplate
        {...sharedProps}
        onAddExperience={onAddExperience}
        onDeleteExperience={onDeleteExperience}
        onEditExperience={onEditExperience}
      />
    );
  }

  return (
    <GrowthStoryTemplate
      {...sharedProps}
      onAddExperience={onAddExperience}
      onDeleteExperience={onDeleteExperience}
      onEditExperience={onEditExperience}
    />
  );
}

function ensureTemplateOverrides(overrides: TemplateOverrides | undefined, templateId: SiteTemplateId) {
  if (overrides?.templateId === templateId) {
    return overrides;
  }

  return createDefaultTemplateOverrides(templateId);
}

function mergeTemplateOverrides(current: TemplateOverrides, incoming: TemplateOverrides): TemplateOverrides {
  return {
    ...current,
    composition: incoming.composition,
    hiddenModuleIds: Array.from(new Set([...current.hiddenModuleIds, ...incoming.hiddenModuleIds])),
    imageOverrides: {
      ...incoming.imageOverrides,
      ...current.imageOverrides,
    },
  };
}

function writeResult(result: ResumeParseResponse) {
  writeStoredResumeParseResult(result);
}

function cloneResumeData(data: ResumeData): ResumeData {
  return JSON.parse(JSON.stringify(data)) as ResumeData;
}

function promptForValue(label: string, currentValue: string) {
  return window.prompt(label, currentValue);
}

function addExperience(draft: ResumeData) {
  draft.experiences.push({
    company: "新组织",
    role: "新经历",
    summary: "在这里补充经历内容。",
    highlights: [],
  });
}

function addProject(draft: ResumeData) {
  draft.projects.push({
    title: "新项目",
    summary: "在这里补充项目内容。",
    highlights: [],
    tags: [],
  });
}

function deleteProject(draft: ResumeData, index: number) {
  draft.projects = draft.projects.filter((_, projectIndex) => projectIndex !== index);
}

function deleteExperience(draft: ResumeData, index: number) {
  draft.experiences = draft.experiences.filter((_, experienceIndex) => experienceIndex !== index);
}
