# Careerfolio 生成链路架构备忘

## 背景

本文件记录 2026-06-29 对 Careerfolio HTML-first 生成链路的复盘，以及对 `zarazhangrui/frontend-slides` 的借鉴思考。

当前线上 demo 已经跑通：

```text
简历解析 -> 模板选择 -> 预览页 -> /api/site/generate-html -> DeepSeek 内容编排 JSON -> 固定 HTML renderer -> iframe 预览 / 下载 HTML
```

但用户在预览页选择“极简”模板时，仍然会等待较久。这个问题暴露出一个重要认知差异：

- “极简模板”当前只代表视觉样式极简。
- 它不代表生成链路极简。
- 当前首次预览仍然会等待 LLM 内容编排完成。

## 当前链路的真实含义

当前主链路不是：

```text
LLM 调用固定 HTML 模板包 -> 直接生成 HTML
```

而是：

```text
LLM 读取模板包说明文本 -> 输出 TemplateComposition JSON -> 本地固定 renderer 生成 HTML
```

这里的“模板包”对 LLM 来说不是可执行代码，而是 prompt 中的一组规则说明，包括：

- visual DNA
- CSS contract
- section grammar
- content contract
- hard rules
- 输出 JSON shape

真正生成 HTML 的是项目里的本地 renderer，例如：

```text
src/html-templates/project-pro/template.ts
src/html-templates/growth-story/template.ts
src/html-templates/growth-warm/template.ts
src/html-templates/portfolio-grid/template.ts
```

所以慢的地方不是 HTML 渲染，而是：

```text
等待 DeepSeek 基于简历和模板规则生成 composition JSON
```

固定 renderer 本身是毫秒级的。

## 固定兜底模板与 AI 编排模板的差别

两者使用的视觉 renderer 可以是同一个，差别在于内容是否经过 LLM 编排。

### 固定兜底模板

流程：

```text
ResumeData -> normalizeResumeData -> templatePackage.render(data)
```

特点：

- 不调 DeepSeek。
- 很快，适合秒开预览。
- 直接使用简历字段，例如 `profile.summary`、`projects.title`、`projects.summary`、`skills`。
- 结构稳定，但文案更像简历搬运。
- 适合兜底、离线预览、首屏占位。

### AI 内容编排模板

流程：

```text
ResumeData + templateId -> buildHtmlTemplateMessages -> DeepSeek -> TemplateComposition JSON -> templatePackage.render(data, { composition })
```

特点：

- 会调 DeepSeek。
- 慢，主要等待模型。
- 能做内容判断，例如：
  - hero 文案是否更像作品集首页。
  - 哪些项目应该优先展示。
  - 实习经历是否应该被提炼成项目证明。
  - 项目正文如何压缩成两段短叙事。
  - 成长叙事模板如何组织 timeline / trait cards。
- 视觉结构仍由本地 renderer 控制。
- 适合生成最终质量更好的版本。

## 为什么当前选择“LLM JSON + 本地 renderer”

我们没有让 LLM 直接生成整页 HTML，主要是为了稳定性和安全边界。

### 1. LLM 直接生成 HTML 不稳定

直接让 LLM 输出 HTML 时，常见风险包括：

- 改掉模板结构。
- 漏闭合标签。
- 输出 Markdown fence 或解释文字。
- 生成多余 CSS。
- 把模板风格写歪。
- 加入未经允许的 `<script>` 或事件属性。
- 同一份输入多次生成视觉差异过大。

这对面试 demo 风险很高。

### 2. 本地 renderer 能锁住视觉和安全边界

固定 renderer 负责：

- HTML 结构。
- CSS。
- 响应式边界。
- 空 section 隐藏。
- 安全转义。
- 禁止脚本。
- 模板 marker class。

LLM 只负责内容判断，不负责拼装页面。

这是更像成熟产品的分层方式：

```text
LLM 负责不确定的内容编排。
代码负责确定的视觉结构和输出安全。
```

### 3. 便于测试和回归

本地 renderer 可以写单元测试，例如：

- 是否输出完整 HTML。
- 是否包含姓名、联系方式、项目或作品。
- 是否没有 `<script>`。
- 是否隐藏空 section。
- 是否使用 composition 控制排序。

如果整页 HTML 完全由 LLM 输出，测试会变成大量快照和浏览器校验，稳定性更差。

## frontend-slides 的技术路线

参考 repo：

```text
https://github.com/zarazhangrui/frontend-slides
```

它不是线上 SaaS 产品，而是 coding-agent skill。

它的典型工作流是：

```text
用户需求 -> agent 读取 SKILL.md / 模板说明 -> agent 直接写出一个自包含 HTML 文件 -> 本地打开或部署
```

它的输出目标是：

```text
单个 self-contained HTML presentation
```

所以它确实更接近：

```text
LLM / agent 直接生成最终 HTML + CSS + JS
```

这也是它看起来快的原因之一：生成发生在 agent 工作过程中，而不是线上产品首屏等待一个 API。

## frontend-slides 为什么能控制风格一致

它没有固定 renderer，但用另一套方法控制风格。

### 1. 固定 1920x1080 舞台

所有 slide 都在固定 16:9 舞台里生成：

```text
1920 x 1080 fixed stage -> scale to viewport
```

这减少了响应式布局的不确定性。

每个 deck 都要包含 `viewport-base.css`，用固定舞台统一 slide 尺寸、导航和缩放方式。

### 2. 模板是 design system，不只是 HTML

它的 bold template pack 中，每个模板有 `design.md`，描述：

- 字体体系。
- 色彩变量。
- spacing rhythm。
- grid 规则。
- 装饰元素。
- slide 类型。
- 必须保留的视觉 DNA。
- 禁止事项。

LLM 不是凭空写，而是照着一份很细的视觉说明书写。

### 3. 渐进读取，减少风格污染

frontend-slides 明确要求：

```text
selection-index.json -> 候选 preview.md -> 用户选中 -> 只读该模板 design.md -> 生成最终 deck
```

它不会一次性把所有模板完整说明塞给 LLM。

这一点非常值得 Careerfolio 借鉴。

### 4. 生成后浏览器验证

因为它没有 renderer 锁结构，所以必须靠后验检查：

- 文字是否溢出。
- panel 是否重叠。
- slide 是否保持 16:9。
- PDF 导出是否正常。
- 截图是否看起来正确。

它的稳定性不是由 renderer 天然保证，而是由 agent 生成后反复检查和修正保证。

## frontend-slides 快的真正原因

frontend-slides 快，不是因为“LLM 写 HTML 天然比 JSON + renderer 更快”，而是因为运行形态不同。

### 1. 它是离线 agent 生成

用户等待的是：

```text
Codex / Claude 正在生成文件
```

不是：

```text
网页按钮 loading 等待线上 API
```

等待位置不同，用户感受也不同。

### 2. 它直接产物化

agent 一次性写出最终 HTML 文件，不需要：

- 浏览器请求 API。
- Vercel serverless 冷启动。
- 外部模型返回 JSON。
- API 再交给 renderer。
- iframe 更新状态。

### 3. 它不要求每个普通用户实时生成

frontend-slides 是“由 agent 帮用户生成一个文件”的工作流。

Careerfolio 是“产品用户点击按钮后生成页面”的工作流。

后者对等待时间更敏感。

## 对 Careerfolio 的借鉴方向

不建议完全照搬 frontend-slides 的“LLM 直接写整页 HTML”到线上预览主链路。

更适合的方向是混合架构。

## 推荐改造方向：秒开固定模板 + 后台 AI 精修

建议把预览体验改成：

```text
用户进入 /preview
-> 立即用固定 renderer 渲染 ResumeData
-> iframe 秒开
-> 后台请求 DeepSeek 生成 TemplateComposition
-> composition 返回后替换为 AI 精修版 HTML
-> 写入 session cache
```

这样可以同时满足：

- 面试演示时首屏不空。
- 用户立刻看到“已生成页面”。
- DeepSeek 慢也不会卡住体验。
- AI 回来后仍然能提升文案和排序。
- 模型失败时，固定模板已经可用。

### 体验文案建议

预览页可以显示两种状态：

```text
已先生成基础预览，AI 正在优化文案和项目排序。
```

AI 完成后：

```text
AI 已优化展示重点。
```

失败时：

```text
AI 优化暂时失败，当前展示页已使用固定模板生成，可继续编辑或下载。
```

## 模板包结构改造建议

借鉴 frontend-slides，把 Careerfolio 模板包拆得更清楚。

当前：

```text
src/html-templates/{template}/spec.ts
src/html-templates/{template}/template.ts
src/html-templates/{template}/view-model.ts
```

未来可以演进为：

```text
src/html-templates/
  selection-index.ts
  project-pro/
    preview.md
    design.md
    composition-contract.md
    renderer.ts
    view-model.ts
  growth-story/
    preview.md
    design.md
    composition-contract.md
    renderer.ts
    view-model.ts
```

### selection-index

用于模板推荐和候选选择，只保留轻量 metadata：

- template id
- category
- suitable user
- density
- tone
- best for
- avoid for

### preview.md

用于模板选择页和轻量预览，不参与完整生成。

### design.md

描述视觉系统，类似 frontend-slides 的 design-system 文档：

- layout grammar
- typography
- colors
- fixed sections
- responsive behavior
- image rules
- must / must not

### composition-contract.md

专门给 LLM 看的内容编排规则：

- 允许输出哪些字段。
- 每个字段字数限制。
- 哪些字段只能从 ResumeData 里选。
- 哪些字段可以改写。
- 哪些内容不能编造。
- 示例 JSON。

这样可以减少当前 `prompt.ts` 中混杂视觉规则、内容规则和 JSON shape 的复杂度。

## 可能的两条产品路线

### 路线 A：线上产品稳定路线

主链路：

```text
fixed renderer first -> AI composition background enhance -> fixed renderer again
```

适合：

- 当前 Careerfolio demo。
- 面试演示。
- 普通用户在线使用。
- 需要稳定可控输出。

优点：

- 快。
- 稳。
- 不怕模型失败。
- 容易测试。

缺点：

- 视觉变化受 renderer 限制。
- 新模板需要写代码。

### 路线 B：Agent skill 产物生成路线

主链路：

```text
Codex 读取简历 + 模板 design.md -> 直接生成最终自包含 HTML 文件
```

适合：

- 给高级用户或内部生成。
- 面试前快速定制单份作品页。
- 类似 frontend-slides 的“帮我生成一个页面文件”场景。

优点：

- 灵活。
- 可以快速生成新的视觉布局。
- 不需要产品 UI 承担全部生成逻辑。

缺点：

- 不适合作为普通线上用户的实时主链路。
- 需要浏览器截图验证。
- 容易有样式漂移。
- 回归测试难。

## 推荐短期下一步

优先做路线 A，不大改架构。

### Step 1：预览页秒开固定模板

当前 `/preview` 首次无缓存时等待 API。

改为：

```text
没有缓存 -> 立即 templatePackage.render(data) -> 展示基础预览 -> 同时请求 /api/site/generate-html
```

### Step 2：保留 AI 结果缓存

当 API 返回 AI composition 后：

```text
setState(ready, aiHtml)
writeStoredHtmlPreviewResult(...)
```

后续同一份简历 + 同一模板秒开 AI 版本。

### Step 3：区分基础预览和 AI 精修

在 UI 中区分：

- 基础预览：`usedFallback: true` 或 `source: "base-render"`
- AI 精修：`usedLlm: true`

### Step 4：给 API 增加耗时诊断

当前 `diagnostics.totalMs` 已存在，但前端没有充分展示。

可以补充：

```text
llmMs
renderMs
validationMs
modelName
```

方便定位慢在哪里。

### Step 5：模板 prompt 瘦身

借鉴 frontend-slides 的 progressive disclosure：

- 模板选择页只用 selection-index。
- 生成时只给当前模板的 composition contract。
- 不把过多视觉规则都塞给 LLM。

## 面试讲法

可以这样解释：

> 我一开始也考虑过让 LLM 直接生成整页 HTML，这会很像 frontend-slides 这种 agent skill 的路线。但在线上产品里，直接让模型生成 HTML 会带来结构不稳定、样式漂移和安全边界问题。所以我把链路拆成两层：LLM 负责内容编排，固定 renderer 负责最终 HTML。后来在体验上发现，首次预览不应该被 LLM 阻塞，因此下一步会改成固定 renderer 秒开，AI 在后台做增强。

这段话能体现：

- 有参考竞品 / 参考开源项目。
- 知道不同运行形态的差异。
- 不是盲目套用 LLM。
- 有工程稳定性意识。
- 有后续改造路径。

## 结论

frontend-slides 的核心启发不是“线上产品也应该让 LLM 每次直接写 HTML”。

真正值得借鉴的是：

- 模板包文档化。
- 渐进读取。
- 视觉系统先行。
- 固定舞台 / 固定输出边界。
- 生成后验证。
- agent 产物生成路线。

Careerfolio 更适合保留固定 renderer，同时优化首屏体验：

```text
固定模板秒开 + AI 后台精修 + 模板包 skill 化
```

