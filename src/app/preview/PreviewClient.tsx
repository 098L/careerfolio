"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { CareerfolioShell } from "@/components/careerfolio/Shell";
import { sampleResumeData } from "@/data/sampleResumeData";
import {
  readStoredResumeParseResult,
  subscribeStoredResumeParseResult,
  writeStoredResumeParseResult,
} from "@/lib/client-storage";
import { recommendTemplate } from "@/lib/template-recommendation";
import { getTemplateRegistryItem, templateRegistry } from "@/templates/registry";
import type { ResumeData, SiteTemplateId } from "@/types/resume";

type PreviewState =
  | { kind: "loading" }
  | { kind: "ready"; html: string; warnings: string[] }
  | { kind: "no-data" }
  | { kind: "error"; message: string; html: string };

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

type GenerateResponse = {
  html: string;
  warnings?: string[];
  diagnostics?: {
    usedLlm?: boolean;
    usedFallback?: boolean;
  };
};

export function PreviewClient() {
  const [state, setState] = useState<PreviewState>({ kind: "loading" });
  const [templateId, setTemplateId] = useState<SiteTemplateId>("project-pro");
  const [instruction, setInstruction] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: "assistant", text: "告诉我你想怎么调整这个页面，例如“突出第二个项目”或“更像产品经理作品集”。" },
  ]);
  const dataRef = useRef<ResumeData | null>(null);
  const htmlRef = useRef("");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const selectedTemplate = getTemplateRegistryItem(templateId);

  const generate = useCallback(
    async (
      data: ResumeData,
      nextTemplateId: SiteTemplateId,
      instructionText?: string,
      previousHtml?: string,
    ) => {
      setIsGenerating(true);

      try {
        const response = await fetch("/api/site/generate-html", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data,
            templateId: nextTemplateId,
            instruction: instructionText,
            previousHtml,
          }),
        });
        const body = (await response.json()) as GenerateResponse;

        htmlRef.current = body.html;
        setState({ kind: "ready", html: body.html, warnings: body.warnings || [] });

        if (instructionText) {
          setChatMessages((messages) => [
            ...messages,
            {
              role: "assistant",
              text: body.diagnostics?.usedFallback
                ? "模型生成不稳定，我先用极简模板兜底更新了预览。"
                : "已根据你的指令更新预览。",
            },
          ]);
        }
      } catch (error) {
        setState({
          kind: "error",
          message: error instanceof Error ? error.message : "生成失败",
          html: htmlRef.current,
        });
      } finally {
        setIsGenerating(false);
      }
    },
    [],
  );

  useEffect(() => {
    const result = readStoredResumeParseResult();
    const data = result?.data;

    if (!data) {
      queueMicrotask(() => setState({ kind: "no-data" }));
      return;
    }

    const initialTemplateId = result.recommendation.templateId;
    dataRef.current = data;
    queueMicrotask(() => setTemplateId(initialTemplateId));
    queueMicrotask(() => {
      void generate(data, initialTemplateId);
    });

    const unsubscribe = subscribeStoredResumeParseResult(() => {
      const updated = readStoredResumeParseResult();
      if (updated?.data && updated.data !== dataRef.current) {
        dataRef.current = updated.data;
        const nextTemplateId = updated.recommendation.templateId;
        setTemplateId(nextTemplateId);
        void generate(updated.data, nextTemplateId);
      }
    });

    return unsubscribe;
  }, [generate]);

  function handleUseSampleData() {
    writeStoredResumeParseResult({
      data: sampleResumeData,
      sourceText: "",
      warnings: [],
      recommendation: recommendTemplate(sampleResumeData),
      inputKind: "sample",
      usedFallback: false,
    });
    dataRef.current = sampleResumeData;
    setTemplateId("project-pro");
    setState({ kind: "loading" });
    void generate(sampleResumeData, "project-pro");
  }

  function handleSwitchTemplate(nextTemplateId: SiteTemplateId) {
    if (nextTemplateId === templateId) {
      return;
    }

    const data = dataRef.current;
    if (!data) {
      return;
    }

    setIsEditing(false);
    setTemplateId(nextTemplateId);
    setState({ kind: "loading" });
    void generate(data, nextTemplateId);
  }

  function handleSendInstruction() {
    const data = dataRef.current;
    const text = instruction.trim();

    if (!data || !text) {
      return;
    }

    const currentHtml = readIframeHtml() || htmlRef.current;
    setInstruction("");
    setIsEditing(false);
    setChatMessages((messages) => [...messages, { role: "user", text }]);
    void generate(data, templateId, text, currentHtml);
  }

  function handleStartEditing() {
    setIsEditing(true);
  }

  function handleSaveEditing() {
    const nextHtml = readIframeHtml();

    if (nextHtml && state.kind === "ready") {
      const cleanHtml = cleanEditablePreviewHtml(nextHtml);
      htmlRef.current = cleanHtml;
      setState({ kind: "ready", html: cleanHtml, warnings: state.warnings });
    }

    setIsEditing(false);
  }

  function handleCancelEditing() {
    setIsEditing(false);
    if (state.kind === "ready") {
      setState({ ...state });
    }
  }

  function handleDownload() {
    const html = state.kind === "ready" ? state.html : htmlRef.current;
    if (!html) return;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "index.html";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopy() {
    const html = state.kind === "ready" ? state.html : htmlRef.current;
    if (!html) return;
    await navigator.clipboard.writeText(html);
  }

  function readIframeHtml() {
    const doc = iframeRef.current?.contentDocument;
    if (!doc?.documentElement) {
      return "";
    }

    const doctype = doc.doctype ? `<!DOCTYPE ${doc.doctype.name}>` : "<!DOCTYPE html>";
    return `${doctype}\n${doc.documentElement.outerHTML}`;
  }

  if (state.kind === "no-data") {
    return (
      <CareerfolioShell active="preview">
        <section className="cf-preview-notice">
          <div>
            <p className="cf-eyebrow">Preview</p>
            <h1>预览生成结果</h1>
            <p>先导入简历，再选择模板生成可发给面试官的展示页。</p>
          </div>
        </section>
        <div className="cf-empty-preview">
          <p>暂无简历数据</p>
          <span>请先在简历解析页上传简历，或使用示例数据体验。</span>
          <button className="cf-primary-action compact" onClick={handleUseSampleData} type="button">
            使用示例数据
          </button>
        </div>
      </CareerfolioShell>
    );
  }

  return (
    <CareerfolioShell active="preview">
      <section className="cf-preview-notice">
        <div>
          <p className="cf-eyebrow">Preview & Edit</p>
          <h1>预览生成结果</h1>
          <p>
            当前使用 {selectedTemplate.label}。模板选择页保持不变，这里会基于所选模板包生成 HTML 预览。
          </p>
        </div>
        <span>{selectedTemplate.name}</span>
      </section>

      <section className="cf-template-switcher" aria-label="切换预览模板">
        {templateRegistry.map((template) => (
          <button
            className={`cf-template-chip ${template.id === templateId ? "is-active" : ""}`}
            disabled={isGenerating}
            key={template.id}
            onClick={() => handleSwitchTemplate(template.id)}
            type="button"
          >
            {template.label}
          </button>
        ))}
      </section>

      <section className="cf-html-workbench">
        <div className="cf-ai-panel">
          <div>
            <p className="cf-eyebrow">AI Rewrite</p>
            <h2>和 AI 说你想怎么改</h2>
          </div>
          <div className="cf-ai-messages" aria-label="AI 对话记录">
            {chatMessages.map((message, index) => (
              <p className={`cf-ai-message is-${message.role}`} key={`${message.role}-${index}`}>
                {message.text}
              </p>
            ))}
          </div>
          <div className="cf-ai-input-row">
            <textarea
              disabled={isGenerating}
              onChange={(event) => setInstruction(event.target.value)}
              onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                  handleSendInstruction();
                }
              }}
              placeholder="例如：突出第二个项目；减少学生气；把项目描述改成产品经理 case study..."
              value={instruction}
            />
            <button disabled={isGenerating || !instruction.trim()} onClick={handleSendInstruction} type="button">
              {isGenerating ? "生成中" : "发送"}
            </button>
          </div>
        </div>

        <div className="cf-edit-panel">
          <div>
            <p className="cf-eyebrow">Direct Edit</p>
            <h2>直接改预览</h2>
            <p>开启后可点击页面里的文字直接修改，点击图片可替换 URL。</p>
          </div>
          <div className="cf-edit-actions">
            {isEditing ? (
              <>
                <button className="primary" onClick={handleSaveEditing} type="button">
                  保存修改
                </button>
                <button onClick={handleCancelEditing} type="button">
                  退出编辑
                </button>
              </>
            ) : (
              <button className="primary" disabled={state.kind !== "ready"} onClick={handleStartEditing} type="button">
                编辑预览
              </button>
            )}
            <button disabled={state.kind !== "ready"} onClick={handleDownload} type="button">
              下载 HTML
            </button>
            <button disabled={state.kind !== "ready"} onClick={handleCopy} type="button">
              复制 HTML
            </button>
          </div>
        </div>
      </section>

      {state.kind === "ready" && state.warnings.length > 0 ? (
        <section className="cf-html-warnings">
          {state.warnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </section>
      ) : null}

      <section className="cf-editor-hint">
        <strong>{isEditing ? "正在直接编辑预览" : state.kind === "loading" ? "正在生成 HTML..." : "HTML 预览"}</strong>
        <span>
          {isEditing
            ? "修改后点击“保存修改”，当前 HTML 会作为下一次 AI 对话的基础。"
            : "AI 对话会基于当前 HTML 和所选模板包重新生成预览。"}
        </span>
      </section>

      <section className="cf-html-preview-shell">
        {state.kind === "error" ? <p className="cf-html-error">{state.message}</p> : null}
        <iframe
          className="cf-html-preview-frame"
          ref={iframeRef}
          srcDoc={state.kind === "ready" ? toPreviewHtml(state.html, isEditing) : loadingHtml()}
          title="个人展示页预览"
        />
      </section>
    </CareerfolioShell>
  );
}

function loadingHtml() {
  return `<!DOCTYPE html><html lang="zh-CN"><body style="margin:0;display:grid;min-height:100vh;place-items:center;background:#f3f3f3;color:#606060;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;">正在生成展示页...</body></html>`;
}

function toPreviewHtml(html: string, editing: boolean) {
  if (!editing) {
    return html;
  }

  return addEditableAttributes(injectEditableAssets(html));
}

function injectEditableAssets(html: string) {
  const assets = `<style id="careerfolio-edit-style">
[data-cf-editable="true"]{outline:2px dashed rgba(36,41,175,.55);outline-offset:4px;cursor:text}
[data-cf-editable-image="true"]{outline:3px solid rgba(36,41,175,.58);outline-offset:5px;cursor:pointer}
</style>
<script id="careerfolio-edit-script">
document.querySelectorAll('img').forEach(function(img){
  img.setAttribute('data-cf-editable-image','true');
  img.addEventListener('click',function(){
    var next = window.prompt('输入新的图片 URL', img.currentSrc || img.src);
    if (next && next.trim()) img.src = next.trim();
  });
});
</script>`;

  return html.includes("</head>") ? html.replace("</head>", `${assets}</head>`) : `${assets}${html}`;
}

function addEditableAttributes(html: string) {
  return html.replace(/<(h[1-3]|p|li|a|span)(\s[^>]*)?>/gi, (match, tagName: string, attrs = "") => {
    if (/data-cf-editable=|contenteditable=/i.test(attrs) || /class=["'][^"']*project-tag/i.test(attrs)) {
      return match;
    }
    return `<${tagName}${attrs} contenteditable="true" data-cf-editable="true">`;
  });
}

function cleanEditablePreviewHtml(html: string) {
  return html
    .replace(/<style id="careerfolio-edit-style">[\s\S]*?<\/style>/gi, "")
    .replace(/<script id="careerfolio-edit-script">[\s\S]*?<\/script>/gi, "")
    .replace(/\scontenteditable="true"/gi, "")
    .replace(/\sdata-cf-editable="true"/gi, "")
    .replace(/\sdata-cf-editable-image="true"/gi, "");
}
