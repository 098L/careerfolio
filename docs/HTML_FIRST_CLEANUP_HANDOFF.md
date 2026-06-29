# HTML-first 模板链路交接文档

## 当前状态

截至 2026-06-29，本项目已经从旧 React 模板生成链路切到 HTML-first 生成链路。

外层产品仍然是 React / Next.js 交互网站，用户流程是：

```text
简历解析 -> 模板选择 -> 进入预览 -> LLM 内容编排 JSON -> 固定 HTML renderer -> 预览 / AI 对话修改 / 下载 HTML
```

核心原则已经落地：

- LLM 不直接生成整页 HTML。
- LLM 只输出 `TemplateComposition` JSON。
- 固定 HTML renderer 负责视觉、结构、安全边界和最终 HTML。
- 模板选择页只展示静态模板卡片/预览，不在这里生成用户个人站点。
- `/preview` 首次无缓存生成会请求 `/api/site/generate-html`，等待 LLM composition；只有已有匹配缓存时才秒开。
- `/preview` 当前不再把 API 或模型失败伪装成固定模板兜底成功；生成失败会显示错误，避免用户误以为已经得到 pro 模型编排结果。

## 已完成提交

关键提交顺序：

```text
41a57a3 chore: archive html-first spike before template cleanup
b863f6f chore: archive tuned growth html templates
13d0b73 fix: route first preview generation through llm composition
8f82d08 feat: switch template catalog and previews to html templates
5a8f097 chore: remove legacy react template pipeline
c8e5d40 feat: harden html-first llm composition pipeline
1ce1b6a feat: restore saved resume parse results
```

这些提交分别完成了：

- 创建清理前安全存档。
- 保存已调视觉的橙色活力 `growth-warm` 和淡雅职业 `growth-story` 模板包。
- 修复 `/preview` 首次生成绕过 LLM 的问题。
- 将模板 catalog 和静态预览迁移到 `src/html-templates`。
- 删除旧 React 模板链路。
- 硬化 LLM composition JSON + 固定 renderer 链路。
- 简历解析页可恢复上次解析结果。

## 当前验证结果

最新验证已通过：

```bash
npm test       # 99 tests passed
npm run lint  # passed
npm run build # passed
```

## 主要文件结构

HTML-first 模板包位于：

```text
src/html-templates/
```

关键文件：

```text
src/html-templates/registry.ts
src/html-templates/catalog.ts
src/html-templates/prompt.ts
src/html-templates/shared.ts
src/html-templates/types.ts
src/lib/html-site-generator.ts
src/app/api/site/generate-html/route.ts
src/app/preview/PreviewClient.tsx
```

四个模板：

```text
src/html-templates/project-pro/
src/html-templates/growth-story/
src/html-templates/growth-warm/
src/html-templates/portfolio-grid/
```

## 已完成模板

### Project Pro / 极简

状态：已完成当前闭环，可继续精调内容匹配。

已具备：

- 固定 renderer。
- HTML marker：`cf-html-project-pro`。
- LLM composition JSON。
- `featuredProjectRefs`，支持 `experience:0` 这类引用，让实习经历进入项目证明区。
- Hero 文案适配与校验。
- 项目正文适配，避免粗暴截断。
- 无假链接、无 `<script>`、无 `javascript:`。
- 空 section 不出现在 nav。

### Growth Warm / 橙色活力

状态：视觉包已按用户确认版本保存。

已提交在：

```text
src/html-templates/growth-warm/
```

注意：

- 视觉已确认。
- LLM 内容匹配规则仍需继续精调，目前只是接入全局 composition 链路。
- 当前已接入全局 composition 链路。

### Growth Story / 淡雅职业

状态：视觉包已按用户确认的 Ruby 版保存。

已提交在：

```text
src/html-templates/growth-story/
```

注意：

- 视觉已确认。
- LLM 内容匹配规则仍需继续精调，目前只是接入全局 composition 链路。
- 当前已接入全局 composition 链路。

### Portfolio Grid / 多巴胺

状态：暂缓。

用户明确说多巴胺改造遇到瓶颈，先不动它。

当前工作区仍有未提交的多巴胺相关改动：

```text
src/html-templates/portfolio-grid/spec.ts
src/html-templates/portfolio-grid/template.ts
src/html-templates/portfolio-grid/view-model.ts
src/html-templates/portfolio-grid/view-model.test.ts
```

这些文件不要随手提交。后续等用户重新确认多巴胺视觉方向后，再决定保留、重做或丢弃。

## 已删除旧链路

旧 React 模板链路已经删除并提交：

```text
src/templates/
src/app/api/site/compose/route.ts
src/lib/site-composer.ts
src/lib/site-composer.test.ts
src/lib/template-overrides.ts
src/lib/template-overrides.test.ts
src/html-templates/project-pro/prompt.ts
src/html-templates/project-pro/fallback.ts
```

当前运行时代码不再依赖 `src/templates`。

如需复核：

```bash
rg "@/templates|src/templates|site-composer|template-overrides|/api/site/compose" src
```

## 预览生成链路

前端入口：

```text
src/app/preview/PreviewClient.tsx
```

关键行为：

- `readStoredHtmlPreviewResult(data, templateId)` 有缓存：直接恢复。
- 无缓存：调用 `/api/site/generate-html`。
- 生成成功：写入 preview cache。
- API 失败：前端显示错误，不再客户端固定 renderer 兜底。

缓存 key 已升级为：

```text
careerfolio.htmlPreviewResult.v3
```

这样旧的“未走 LLM 直接 renderer”或“固定模板兜底 HTML”缓存会自动失效。

服务端入口：

```text
src/app/api/site/generate-html/route.ts
src/lib/html-site-generator.ts
```

服务端流程：

```text
ResumeData + templateId
-> buildHtmlTemplateMessages
-> DeepSeek generate-html
-> parse TemplateComposition
-> template-specific validation / repair
-> fixed renderer
-> validateGeneratedHtml
-> response
```

注意：

- `/api/site/generate-html` 为 P0 demo 稳定性使用 `generateHtmlSite(..., { fallbackMode: "render" })`，模型异常时返回固定模板兜底 HTML；`generateHtmlSite` 仍保留 `fallbackMode: "error"` 给严格测试或后续生产化策略使用。
- `/api/site/generate-html` 当前设置 `llmTimeoutMs: 20_000`；DeepSeek 内容编排超过 20 秒时直接返回固定模板兜底 HTML，避免预览页长时间 loading。
- API `maxDuration` 已提升到 180 秒，给 pro 模型内容编排留出等待时间。
- 生成器会先运行 `normalizeResumeData(data)`，补齐 `highlights/actions/tags` 等运行时可能缺失的数组字段。
- DeepSeek `generate-html` 调用启用 JSON response format，降低模型返回整页 HTML 或夹杂解释文本的概率。
- Project Pro 不再对内容密度失败发起第二次 pro repair 调用；模型返回后如果 Hero 或项目正文局部不合格，会在本地做轻量规整，避免一次预览生成变成两次慢模型调用。

## LLM / 模型配置

HTML 生成走：

```text
completeResumeTextWithDeepSeek(messages, "generate-html")
```

当前测试覆盖：

- 生成页首次渲染调用 LLM。
- 所有 concrete templates 首次渲染均走 LLM composition。
- LLM 返回完整 HTML 会被拒绝并 fallback。
- LLM JSON 非法会 fallback。
- `/preview` API 严格模式下，LLM JSON 非法会返回错误，不再渲染固定模板兜底 HTML。
- 未识别模板 id fallback 到 `project-pro`。

## 当前未提交状态

多巴胺暂缓时，工作区可能仍有未提交内容：

```text
M  src/html-templates/portfolio-grid/spec.ts
M  src/html-templates/portfolio-grid/template.ts
?? src/html-templates/portfolio-grid/view-model.ts
?? src/html-templates/portfolio-grid/view-model.test.ts
```

其中：

- `portfolio-grid/*`：多巴胺暂缓，不要提交。

## 下一步建议

优先级从高到低：

1. 用浏览器完整跑一遍真实流程：简历解析 -> 模板选择 -> `/preview` 生成。
2. 重点精调橙色活力和淡雅职业的 template-specific prompt/spec，让它们不只是通用 composition，而是符合各自模板内容密度和叙事方式。
3. 对橙色活力、淡雅职业继续做 template-specific prompt/spec 精调。
4. 多巴胺等用户重新确认视觉后再继续，不要基于当前半成品推进。
5. 若要继续清理工作区，先决定多巴胺未提交改动是保留、暂存还是丢弃。
