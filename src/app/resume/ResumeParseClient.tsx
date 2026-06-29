"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { CareerfolioShell, EditIcon } from "@/components/careerfolio/Shell";
import { sampleResumeData } from "@/data/sampleResumeData";
import { readStoredResumeParseResult, writeStoredResumeParseResult } from "@/lib/client-storage";
import type { ResumeParseResponse } from "@/lib/resume-parse-response";
import { recommendTemplate } from "@/lib/template-recommendation";
import type { ResumeData } from "@/types/resume";

type ImportMode = "pdf" | "text" | "sample";
type EditSection = "profile" | "education" | "experiences" | "projects" | "skills";

export function ResumeParseClient() {
  const [mode, setMode] = useState<ImportMode>("pdf");
  const [resumeText, setResumeText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [result, setResult] = useState<ResumeParseResponse | null>(null);
  const [editingSection, setEditingSection] = useState<EditSection | null>(null);
  const [editData, setEditData] = useState<ResumeData | null>(null);
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const data = result?.data;

  useEffect(() => {
    const storedResult = readStoredResumeParseResult();

    if (!storedResult) {
      return;
    }

    queueMicrotask(() => {
      setMode(storedResult.inputKind);
      setResult(storedResult);
      setStatus(storedResult.usedFallback ? "error" : "ready");
      setMessage("已恢复上次解析结果，可继续检查或重新解析。");
    });
  }, []);

  async function parseResume() {
    if (mode === "sample") {
      loadSampleResume();
      return;
    }

    setStatus("loading");
    setMessage("正在整理简历素材...");

    const formData = new FormData();

    if (mode === "text") {
      formData.set("resumeText", resumeText);
    }

    if (mode === "pdf" && file) {
      formData.set("pdfFile", file);
    }

    try {
      const response = await fetch("/api/resume/parse", {
        method: "POST",
        body: formData,
      });
      const nextResult = (await response.json()) as ResumeParseResponse;
      setResult(nextResult);
      writeStoredResumeParseResult(nextResult);
      setStatus(nextResult.usedFallback ? "error" : "ready");
      setMessage(nextResult.usedFallback ? "解析失败，已使用示例数据兜底。" : "解析完成，请检查信息是否准确。");
    } catch (error) {
      loadSampleResume(error instanceof Error ? error.message : "解析失败，已使用示例数据兜底。");
    }
  }

  function loadSampleResume(extraWarning?: string) {
    const nextResult: ResumeParseResponse = {
      data: sampleResumeData,
      sourceText: "",
      warnings: extraWarning ? [extraWarning, "当前使用示例简历，可继续体验模板生成流程。"] : ["当前使用示例简历。"],
      recommendation: recommendTemplate(sampleResumeData),
      inputKind: "sample",
      usedFallback: Boolean(extraWarning),
    };
    setMode("sample");
    setResult(nextResult);
    writeStoredResumeParseResult(nextResult);
    setStatus("ready");
    setMessage("已载入示例简历。");
  }

  function startEditing(section: EditSection) {
    if (!data) {
      return;
    }

    setEditingSection(section);
    setEditData(cloneResumeData(data));
  }

  function cancelEditing() {
    setEditingSection(null);
    setEditData(null);
  }

  function saveEditing() {
    if (!result || !editData) {
      return;
    }

    const nextResult: ResumeParseResponse = {
      ...result,
      data: editData,
      recommendation: recommendTemplate(editData),
    };
    setResult(nextResult);
    writeStoredResumeParseResult(nextResult);
    setEditingSection(null);
    setEditData(null);
    setStatus("ready");
    setMessage("修改已保存，后续模板会使用当前内容。");
  }

  return (
    <CareerfolioShell active="resume">
      <section className="cf-main">
        <div className="cf-page-head">
          <div>
            <p className="cf-eyebrow">Resume to Profile</p>
            <h1 className="cf-title">
              解析简历，整理成<span className="cf-accent">可展示</span>的素材。
            </h1>
            <p className="cf-lead">
              上传或粘贴简历后，Careerfolio 会把基础信息、教育经历、实习项目、作品成果、技能证书和联系方式匹配到对应栏目。你只需要检查内容是否准确，再继续选择展示模板。
            </p>
          </div>
        </div>

        <div className="cf-workspace">
          <aside>
            <section className="cf-upload-panel" aria-label="上传简历">
              <h2 className="cf-panel-title">简历导入</h2>
              <p className="cf-panel-copy">MVP 阶段支持 PDF 上传、文本粘贴和示例简历三种入口。</p>

              <div className="cf-upload-tabs" aria-label="导入方式">
                <button className={tabClass(mode === "pdf")} onClick={() => setMode("pdf")} type="button">
                  上传 PDF
                </button>
                <button className={tabClass(mode === "text")} onClick={() => setMode("text")} type="button">
                  粘贴文本
                </button>
                <button className={tabClass(mode === "sample")} onClick={() => loadSampleResume()} type="button">
                  示例简历
                </button>
              </div>

              {mode === "pdf" ? (
                <div className="cf-drop-zone">
                  <input
                    accept="application/pdf,.pdf"
                    className="cf-file-input"
                    onChange={(event) => setFile(event.target.files?.[0] || null)}
                    ref={fileInputRef}
                    type="file"
                  />
                  <div>
                    <div className="cf-upload-icon">PDF</div>
                    <p className="cf-drop-title">{file ? file.name : "拖入 PDF，或点击上传"}</p>
                    <p className="cf-drop-copy">建议使用一页或两页文本型 PDF。扫描件请改用粘贴文本。</p>
                    <button className="cf-choose-btn" onClick={() => fileInputRef.current?.click()} type="button">
                      选择简历文件
                    </button>
                  </div>
                </div>
              ) : null}

              {mode === "text" ? (
                <textarea
                  className="cf-resume-textarea"
                  onChange={(event) => setResumeText(event.target.value)}
                  placeholder="粘贴你的简历文本。系统只提取原文里的内容，不会凭空改写经历。"
                  value={resumeText}
                />
              ) : null}

              <button className="cf-primary-action" disabled={status === "loading"} onClick={parseResume} type="button">
                {status === "loading" ? "正在解析..." : "解析简历"}
              </button>

              <div className="cf-helper-row">
                <span>支持 PDF</span>
                <span>可手动编辑</span>
                <span>不会自动发布</span>
              </div>
            </section>
          </aside>

          <section className="cf-parse-column">
            <div className="cf-parse-card">
              <div className="cf-parse-top">
                <div>
                  <h2 className="cf-parse-title">解析结果</h2>
                  <p className="cf-parse-copy">系统只把简历里的内容提取并匹配到对应栏目，用户再检查和微调。</p>
                </div>
                <span className={`cf-status-badge ${status === "ready" ? "is-ready" : ""}`}>
                  {statusLabel(status)}
                </span>
              </div>

              {message ? <p className="cf-inline-message">{message}</p> : null}
              {result?.diagnostics ? <p className="cf-inline-message">{formatDiagnostics(result.diagnostics)}</p> : null}
              {result?.warnings.length ? (
                <div className="cf-warning-list">
                  {result.warnings.map((warning) => (
                    <p key={warning}>{warning}</p>
                  ))}
                </div>
              ) : null}

              <ResumeExtract data={data} onEdit={startEditing} />
            </div>

            <div className="cf-bottom-bar">
              <Link className={`cf-next-btn ${result ? "" : "is-muted"}`} href={result ? "/templates" : "/resume"}>
                确认信息，继续选择模板 →
              </Link>
            </div>
          </section>
        </div>
      </section>

      {editingSection && editData ? (
        <ResumeEditDialog
          data={editData}
          onCancel={cancelEditing}
          onChange={setEditData}
          onSave={saveEditing}
          section={editingSection}
        />
      ) : null}
    </CareerfolioShell>
  );
}

function ResumeExtract({ data, onEdit }: { data?: ResumeData; onEdit: (section: EditSection) => void }) {
  const hasSkills = Boolean(data?.skills.length);

  return (
    <div className="cf-extract-stack">
      <ExtractCard onEdit={() => onEdit("profile")} title="基础信息">
        <div className="cf-extract-grid four">
          <Field label="姓名" value={data?.profile.name} />
          <Field label="求职方向" value={data?.profile.headline} />
          <Field label="电话" value={data?.profile.phone} />
          <Field label="邮箱" value={data?.profile.email} />
          <Field label="自我介绍" value={data?.profile.summary} wide />
        </div>
      </ExtractCard>

      <ExtractCard onEdit={() => onEdit("education")} title="教育经历">
        <EntryList
          empty="如简历中没有教育经历，可暂不显示。"
          items={data?.education.map((item) => ({
            title: item.school,
            fields: [
              ["学历阶段", item.degree],
              ["学校", item.school],
              ["专业", item.major],
              ["就读时间", [item.startDate, item.endDate].filter(Boolean).join(" - ")],
            ],
          }))}
        />
      </ExtractCard>

      <ExtractCard onEdit={() => onEdit("experiences")} title="实习 / 工作经历">
        <EntryList
          empty="未识别；保留简历中的职责和成果描述。"
          items={data?.experiences.map((item) => ({
            title: item.role,
            fields: [
              ["公司名称", item.company],
              ["岗位", item.role],
              ["时间", [item.startDate, item.endDate].filter(Boolean).join(" - ")],
              ["工作内容 / 成果", item.rawText || compactStrings([item.summary, ...item.highlights])],
            ],
          }))}
        />
      </ExtractCard>

      <ExtractCard onEdit={() => onEdit("projects")} title="项目经历">
        <EntryList
          empty="未识别；直接提取简历中关于项目的文字。"
          items={data?.projects.map((item) => ({
            title: item.title,
            fields: [
              ["项目名称", item.title],
              ["角色", item.role],
              ["项目内容 / 成果", item.rawText || compactStrings([item.summary, ...(item.actions || []), item.result, ...(item.highlights || [])])],
            ],
          }))}
        />
      </ExtractCard>

      <ExtractCard title="作品成果">
        <div className="cf-extract-grid">
          <Field label="链接 1" value={data?.works[0]?.link || data?.profile.links?.[0]?.url} />
          <Field label="链接 2" value={data?.works[1]?.link || data?.profile.links?.[1]?.url} />
        </div>
      </ExtractCard>

      {hasSkills ? (
        <ExtractCard onEdit={() => onEdit("skills")} title="技能 / 证书 / 其他">
          <div className="cf-extract-grid three">
            {data?.skills.map((group) => <Field key={group.category} label={group.category} value={group.items.join("、")} />)}
          </div>
        </ExtractCard>
      ) : null}
    </div>
  );
}

function ExtractCard({ children, onEdit, title }: { children: React.ReactNode; onEdit?: () => void; title: string }) {
  return (
    <section className="cf-extract-card">
      <div className="cf-extract-card-head">
        <h3>{title}</h3>
        {onEdit ? (
          <button className="cf-edit-icon" onClick={onEdit} type="button" aria-label={`编辑${title}`}>
            <EditIcon />
          </button>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function ResumeEditDialog({
  data,
  onCancel,
  onChange,
  onSave,
  section,
}: {
  data: ResumeData;
  onCancel: () => void;
  onChange: (data: ResumeData) => void;
  onSave: () => void;
  section: EditSection;
}) {
  return (
    <div className="cf-edit-backdrop" role="dialog" aria-modal="true" aria-label={`编辑${sectionTitle(section)}`}>
      <div className="cf-edit-dialog">
        <div className="cf-edit-dialog-head">
          <div>
            <p className="cf-eyebrow">Edit ResumeData</p>
            <h2>{sectionTitle(section)}</h2>
          </div>
          <button className="cf-edit-close" onClick={onCancel} type="button" aria-label="关闭编辑面板">×</button>
        </div>

        <div className="cf-edit-dialog-body">
          {section === "profile" ? <ProfileEditor data={data} onChange={onChange} /> : null}
          {section === "education" ? <EducationEditor data={data} onChange={onChange} /> : null}
          {section === "experiences" ? <ExperienceEditor data={data} onChange={onChange} /> : null}
          {section === "projects" ? <ProjectEditor data={data} onChange={onChange} /> : null}
          {section === "skills" ? <SkillsEditor data={data} onChange={onChange} /> : null}
        </div>

        <div className="cf-edit-actions">
          <button className="cf-secondary-action" onClick={onCancel} type="button">取消</button>
          <button className="cf-primary-action compact" onClick={onSave} type="button">保存修改</button>
        </div>
      </div>
    </div>
  );
}

function ProfileEditor({ data, onChange }: { data: ResumeData; onChange: (data: ResumeData) => void }) {
  return (
    <div className="cf-edit-grid">
      <TextControl label="姓名" value={data.profile.name} onChange={(value) => onChange({ ...data, profile: { ...data.profile, name: value } })} />
      <TextControl label="求职方向" value={data.profile.headline} onChange={(value) => onChange({ ...data, profile: { ...data.profile, headline: value } })} />
      <TextControl label="电话" value={data.profile.phone || ""} onChange={(value) => onChange({ ...data, profile: { ...data.profile, phone: value } })} />
      <TextControl label="邮箱" value={data.profile.email || ""} onChange={(value) => onChange({ ...data, profile: { ...data.profile, email: value } })} />
      <TextAreaControl
        label="自我介绍"
        value={data.profile.summary}
        onChange={(value) => onChange({ ...data, profile: { ...data.profile, summary: value } })}
      />
    </div>
  );
}

function EducationEditor({ data, onChange }: { data: ResumeData; onChange: (data: ResumeData) => void }) {
  return (
    <RepeatedEditor
      addLabel="新增教育经历"
      emptyItem={{ school: "", degree: "", major: "", startDate: "", endDate: "", highlights: [] }}
      items={data.education}
      onChange={(education) => onChange({ ...data, education })}
      renderItem={(item, index, update) => (
        <div className="cf-edit-grid">
          <TextControl label="学校" value={item.school} onChange={(value) => update(index, { ...item, school: value })} />
          <TextControl label="学历阶段" value={item.degree || ""} onChange={(value) => update(index, { ...item, degree: value })} />
          <TextControl label="专业" value={item.major || ""} onChange={(value) => update(index, { ...item, major: value })} />
          <TextControl label="开始时间" value={item.startDate || ""} onChange={(value) => update(index, { ...item, startDate: value })} />
          <TextControl label="结束时间" value={item.endDate || ""} onChange={(value) => update(index, { ...item, endDate: value })} />
        </div>
      )}
      title={(item, index) => item.school || `教育经历 ${index + 1}`}
    />
  );
}

function ExperienceEditor({ data, onChange }: { data: ResumeData; onChange: (data: ResumeData) => void }) {
  return (
    <RepeatedEditor
      addLabel="新增经历"
      emptyItem={{ company: "", role: "", startDate: "", endDate: "", rawText: "", summary: "", highlights: [] }}
      items={data.experiences}
      onChange={(experiences) => onChange({ ...data, experiences })}
      renderItem={(item, index, update) => (
        <div className="cf-edit-grid">
          <TextControl label="公司名称" value={item.company} onChange={(value) => update(index, { ...item, company: value })} />
          <TextControl label="岗位" value={item.role} onChange={(value) => update(index, { ...item, role: value })} />
          <TextControl label="开始时间" value={item.startDate || ""} onChange={(value) => update(index, { ...item, startDate: value })} />
          <TextControl label="结束时间" value={item.endDate || ""} onChange={(value) => update(index, { ...item, endDate: value })} />
          <TextAreaControl label="工作内容 / 成果" value={item.rawText || ""} onChange={(value) => update(index, { ...item, rawText: value })} />
        </div>
      )}
      title={(item, index) => item.role || item.company || `经历 ${index + 1}`}
    />
  );
}

function ProjectEditor({ data, onChange }: { data: ResumeData; onChange: (data: ResumeData) => void }) {
  return (
    <RepeatedEditor
      addLabel="新增项目"
      emptyItem={{ title: "", role: "", period: "", rawText: "", summary: "", actions: [], result: "", highlights: [], tags: [] }}
      items={data.projects}
      onChange={(projects) => onChange({ ...data, projects })}
      renderItem={(item, index, update) => (
        <div className="cf-edit-grid">
          <TextControl label="项目名称" value={item.title} onChange={(value) => update(index, { ...item, title: value })} />
          <TextControl label="角色" value={item.role || ""} onChange={(value) => update(index, { ...item, role: value })} />
          <TextControl label="时间" value={item.period || ""} onChange={(value) => update(index, { ...item, period: value })} />
          <TextAreaControl label="项目内容 / 成果" value={item.rawText || ""} onChange={(value) => update(index, { ...item, rawText: value })} />
        </div>
      )}
      title={(item, index) => item.title || `项目 ${index + 1}`}
    />
  );
}

function SkillsEditor({ data, onChange }: { data: ResumeData; onChange: (data: ResumeData) => void }) {
  return (
    <RepeatedEditor
      addLabel="新增技能组"
      emptyItem={{ category: "技能", items: [] }}
      items={data.skills}
      onChange={(skills) => onChange({ ...data, skills })}
      renderItem={(item, index, update) => (
        <div className="cf-edit-grid">
          <TextControl label="分类" value={item.category} onChange={(value) => update(index, { ...item, category: value })} />
          <TextAreaControl
            label="内容"
            value={item.items.join("、")}
            onChange={(value) => update(index, { ...item, items: splitListInput(value) })}
          />
        </div>
      )}
      title={(item, index) => item.category || `技能组 ${index + 1}`}
    />
  );
}

function RepeatedEditor<T>({
  addLabel,
  emptyItem,
  items,
  onChange,
  renderItem,
  title,
}: {
  addLabel: string;
  emptyItem: T;
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T, index: number, update: (index: number, item: T) => void) => React.ReactNode;
  title: (item: T, index: number) => string;
}) {
  function updateItem(index: number, item: T) {
    onChange(items.map((current, currentIndex) => (currentIndex === index ? item : current)));
  }

  return (
    <div className="cf-edit-repeated">
      {items.map((item, index) => (
        <section className="cf-edit-item" key={index}>
          <div className="cf-edit-item-head">
            <h3>{title(item, index)}</h3>
            <button className="cf-text-action" onClick={() => onChange(items.filter((_, currentIndex) => currentIndex !== index))} type="button">
              删除
            </button>
          </div>
          {renderItem(item, index, updateItem)}
        </section>
      ))}
      <button className="cf-secondary-action full" onClick={() => onChange([...items, cloneValue(emptyItem)])} type="button">
        {addLabel}
      </button>
    </div>
  );
}

function TextControl({ label, onChange, value }: { label: string; onChange: (value: string) => void; value: string }) {
  return (
    <label className="cf-edit-control">
      <span>{label}</span>
      <input onChange={(event) => onChange(event.target.value)} value={value} />
    </label>
  );
}

function TextAreaControl({ label, onChange, value }: { label: string; onChange: (value: string) => void; value: string }) {
  return (
    <label className="cf-edit-control wide">
      <span>{label}</span>
      <textarea onChange={(event) => onChange(event.target.value)} rows={7} value={value} />
    </label>
  );
}

function EntryList({
  empty,
  items,
}: {
  empty: string;
  items?: { title: string; fields: [string, string | string[] | undefined][] }[];
}) {
  const visibleItems = items?.length ? items : [{ title: "待识别", fields: [["内容", empty]] }];

  return (
    <div className="cf-entry-list">
      {visibleItems.slice(0, 2).map((item, index) => (
        <div className="cf-resume-entry" key={`${item.title}-${index}`}>
          <h4 className="cf-resume-entry-title">{item.title || `经历 ${index + 1}`}</h4>
          <div className="cf-extract-grid three">
            {item.fields.map(([label, value]) => (
              <Field key={label} label={label} value={value} wide={label.includes("内容")} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Field({ label, value, wide = false }: { label: string; value?: string | string[]; wide?: boolean }) {
  const hasArrayValue = Array.isArray(value) && value.length > 0;
  const hasTextValue = typeof value === "string" && value.length > 0;

  return (
    <div className={`cf-extract-field ${wide ? "wide" : ""}`}>
      <p className="cf-block-label">{label}</p>
      {hasArrayValue ? (
        <ul className="cf-block-list">
          {value.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className={`cf-block-value ${hasTextValue ? "" : "is-placeholder"}`}>{hasTextValue ? value : "未识别"}</p>
      )}
    </div>
  );
}

function statusLabel(status: "idle" | "loading" | "ready" | "error") {
  if (status === "loading") return "解析中";
  if (status === "ready") return "已完成";
  if (status === "error") return "已兜底";
  return "等待上传";
}

function tabClass(active: boolean) {
  return `cf-tab ${active ? "is-active" : ""}`;
}

function compactStrings(values: (string | undefined)[]) {
  return values.filter((value): value is string => Boolean(value));
}

function formatDiagnostics(diagnostics: NonNullable<ResumeParseResponse["diagnostics"]>) {
  const parts = [
    `总耗时 ${diagnostics.totalMs}ms`,
    diagnostics.pdfExtractMs !== undefined ? `PDF ${diagnostics.pdfExtractMs}ms` : `输入 ${diagnostics.inputMs}ms`,
    diagnostics.llmModel ? `模型 ${diagnostics.llmModel}` : undefined,
    diagnostics.llmProvider ? `Provider ${providerLabel(diagnostics.llmProvider)}` : undefined,
    `LLM ${diagnostics.llmMs}ms`,
    `规范化 ${diagnostics.normalizeMs}ms`,
  ].filter((part): part is string => Boolean(part));

  if (diagnostics.llmRetry) {
    parts.push("JSON 修复 1 次");
  }

  return parts.join(" · ");
}

function providerLabel(provider: string) {
  return provider === "openai-compatible" ? "GPT" : provider;
}

function sectionTitle(section: EditSection) {
  const titles: Record<EditSection, string> = {
    profile: "基础信息",
    education: "教育经历",
    experiences: "实习 / 工作经历",
    projects: "项目经历",
    skills: "技能 / 证书 / 其他",
  };

  return titles[section];
}

function cloneResumeData(data: ResumeData) {
  return cloneValue(data);
}

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function splitListInput(value: string) {
  return value
    .split(/[、,，;；\n\r]/)
    .map((item) => item.trim())
    .filter(Boolean);
}
