# Careerfolio 项目现状与代码审阅

> 文档用途：提供给另一台电脑上的 Fable5 开发模型，帮助其在写代码前完整理解产品、现有实现、历史尝试和真实问题，并独立判断应当保留、重构还是重建。
>
> 审阅日期：2026-07-22（Asia/Shanghai）
>
> 仓库目录：`通用-个人网站快速搭建MVP-html-first`
>
> 审阅范围：产品流程、Next.js 应用、简历解析、模板系统、HTML 生成、预览编辑、浏览器存储、导出部署、测试、依赖和工作区状态。

## 1. 一页结论

Careerfolio 是一个面向校招生和求职者的 AI 求职展示页生成器。它希望把普通简历里的教育、实习、项目、作品、技能和个人特质，整理成一个比 PDF 简历更容易被面试官浏览和记住的个人网站。

当前仓库不是空壳，已经具备一条可以演示的产品链路、四个 HTML 模板、简历解析、结构化编辑、AI 内容编排、HTML 预览、直接编辑和导出能力。基础工程也不是当前主要障碍：本次审阅中 106 个单元测试、ESLint 和生产构建均通过。

真正的问题集中在系统边界和主链路设计：

- 用户第一次进入预览页时必须等待运行时模型完成内容编排，模型成为“看到结果”的阻塞依赖。
- 已有真实诊断显示，本地模板渲染只需毫秒级，但模型调用经常达到 10–20 秒并超时；更早的实验曾达到约 30–68 秒。
- 当前未提交实验把超时时间从 20 秒提高到 90 秒，并从“超时后显示固定模板”改成“超时后直接失败”。这是诊断实验，不是适合交付给用户的稳定状态。
- 系统同时维护 `ResumeData`、AI composition、iframe 内被直接修改的 HTML、`localStorage` 和 `sessionStorage` 多份状态，缺少明确的唯一数据源。
- AI 修改会把完整 HTML 再次发送给模型，输入变大，但模型最终仍只输出 composition JSON，成本与收益不匹配。
- API、浏览器存储、预览 iframe、真实简历诊断文件和运行时模型配置都存在需要优先处理的边界问题。
- 项目文档经历过多轮架构变化，部分说明与当前代码、当前工作区实验互相矛盾，不能把旧文档当成唯一事实来源。

因此，请先做架构评估，不要直接沿着当前分支继续堆补丁。是否重建应由评估结论决定，而不是由本文预先决定。

## 2. 用户真正想做的产品

### 2.1 产品定位

目标产品不是通用建站工具，也不是简历润色器。它解决的是：

> 求职者已经有一份简历，但 PDF 简历难以突出项目过程、作品、个人方法和成长故事。系统帮助用户把已有事实重新组织成一个可浏览、可编辑、可导出的求职个人网站。

### 2.2 目标用户

- 校招生、实习生和工作年限较短的求职者。
- 没有前端开发能力，但希望拥有个人求职主页的人。
- 有项目、实习、作品或复合背景，单靠一页简历难以讲清楚的人。
- 需要快速生成一个可以发给面试官的静态网站的人。

### 2.3 核心价值

- 从简历中提取事实，而不是凭空创造经历。
- 根据不同候选人的材料选择更合适的展示方式。
- 把“简历字段”转化成更适合网页浏览的叙事和证据。
- 用户不写代码也能检查、修改和导出最终页面。
- 模型或第三方服务不稳定时，用户仍然能完成基本流程。

### 2.4 不是当前 P0 的内容

仓库原始项目简报明确排除了以下能力：

- 账号、登录和多用户系统。
- 数据库和云端长期保存。
- 自由拖拽式页面搭建器或通用 CMS。
- 付费、套餐和用量系统。
- 自定义域名自动购买或托管。
- 访问统计和复杂分享分析。

当前页面虽然显示“登录”按钮，但登录并没有实现，也不应被误解为已有能力。

## 3. 当前用户路径

当前产品页面路径是：

```text
首页 /
  -> 简历解析 /resume
  -> 模板选择 /templates
  -> 预览与编辑 /preview
  -> 下载 HTML
  -> 部署教程 /deploy
```

### 3.1 首页

首页说明产品价值、三步流程和三类模板方向，并引导用户进入简历解析页。

当前文案中存在能力超前承诺：`src/app/page.tsx` 声称可以“自由编辑内容与样式，一键分享给面试官”，但当前实际支持的是有限文字编辑、图片 URL 替换、下载/复制 HTML，以及部署教程；没有样式编辑器，也没有一键托管或一键分享。

### 3.2 简历导入和解析

用户可以：

- 上传 PDF。
- 粘贴简历文本。
- 使用示例简历。

解析完成后，页面展示 `ResumeData`，用户可以编辑基础信息、教育、经历、项目和技能。结果被写入浏览器存储，然后进入模板选择页。

### 3.3 模板推荐和选择

系统根据 projects、works、traits 等结构化数据运行本地规则推荐模板类别。当前有三类、四个具体模板：

| 类别 | 模板 | 当前定位 |
| --- | --- | --- |
| 项目经历型 | `project-pro` | 极简项目型 |
| 成长叙事型 | `growth-story` | 淡雅职业 |
| 成长叙事型 | `growth-warm` | 橙色活力成长型 |
| 作品型 | `portfolio-grid` | 多巴胺作品索引 |

模板选择页还显示两个 “Coming Soon” 插槽。左右箭头按钮有可交互外观，但当前没有实际功能。

如果没有找到用户解析结果，模板页会静默使用示例数据。用户选择模板后，选择结果会覆盖写回同一份浏览器存储对象。

### 3.4 预览、AI 修改和直接编辑

预览页会读取浏览器中的简历数据和模板选择：

1. 如果 `sessionStorage` 中存在匹配“简历签名 + 模板”的 HTML 缓存，直接恢复。
2. 如果没有缓存，调用 `/api/site/generate-html`。
3. API 调用模型生成 `TemplateComposition` JSON。
4. 固定 renderer 使用 `ResumeData + composition` 生成完整 HTML。
5. HTML 放进 `iframe srcDoc` 显示。

用户有两种修改方式：

- AI 对话修改：把用户指令、当前 ResumeData 和当前完整 HTML 发送给 API，再生成新的 composition 和 HTML。
- 直接编辑：向 iframe HTML 注入编辑脚本和 `contenteditable` 属性，让用户直接改文字、增删部分模块或替换图片 URL，然后保存修改后的 HTML。

这两种修改方式操作的不是同一种数据：简历编辑修改 `ResumeData`，直接预览编辑修改最终 HTML。当前没有可靠的双向同步机制。

### 3.5 导出和部署

用户可以下载 `index.html` 或复制 HTML。导出物主要是自包含静态 HTML。

`/deploy` 不是自动部署功能，而是 GitHub Pages、Vercel Drop 和自定义域名教程，并提供一份可以复制给其他 AI Agent 的部署提示词。

## 4. 当前技术链路

### 4.1 技术栈

| 项目 | 当前版本/方式 |
| --- | --- |
| Next.js | 16.2.9，App Router，Turbopack 构建 |
| React | 19.2.4 |
| TypeScript | 5.x |
| Tailwind CSS | 4.x，但大量产品样式集中在手写全局 CSS |
| 模型 SDK | `openai` 6.x，同时用于 OpenAI-compatible 和 DeepSeek |
| PDF | `pdfjs-dist` 6.x |
| 测试 | Node 内置 test runner，TypeScript 测试文件 |
| 客户端持久化 | `localStorage` + `sessionStorage` |

开发脚本运行在 `http://localhost:8000`，但 README 仍写 `http://localhost:3000`。

### 4.2 简历解析链路

当前 PDF 解析存在两条分支：

```text
PDF + ResumeSDK 配置完整
  -> 直接把 PDF 转成 base64 调用 ResumeSDK
  -> map 为 ResumeData

否则
  -> pdfjs 本地提取文本，或读取用户粘贴文本
  -> OpenAI-compatible 或 DeepSeek 解析为 JSON
  -> normalizeResumeData
```

运行时 Provider 选择规则是：只要存在 `OPENAI_API_KEY`，LLM 简历解析就优先选择 OpenAI-compatible；否则选择 DeepSeek。这个选择是隐式环境变量优先级，不是显式产品配置。

任何解析异常都会被 `/api/resume/parse` 捕获，并以 HTTP 200 返回示例简历，同时设置 `usedFallback: true`。这保证 Demo 能继续，但也会把“用户简历解析失败”和“主动选择示例数据”混在同一条体验里。

### 4.3 HTML 生成链路

当前设计并不是让模型直接写整页 HTML：

```text
ResumeData
  -> normalizeResumeData
  -> 生成模板 prompt
  -> DeepSeek 输出 TemplateComposition JSON
  -> 本地校验和局部修正
  -> 固定模板 renderer
  -> HTML validator
  -> iframe 预览 / 下载
```

这种“模型负责不确定内容、代码负责确定结构”的方向有合理性，但当前把模型放在首次预览的关键阻塞路径上，导致稳定性问题。

HTML 生成目前硬编码调用 DeepSeek。简历解析虽然有多个 Provider，HTML 生成尚未形成同等清晰的 Provider 抽象。

### 4.4 状态和缓存

当前主要状态包括：

| 状态 | 保存位置 | 生命周期 |
| --- | --- | --- |
| `ResumeParseResponse`，包含完整简历和 `sourceText` | `localStorage` | 跨会话长期存在，直到被覆盖或手动清理 |
| 生成后的 HTML | `sessionStorage` | 当前浏览器标签会话 |
| 当前模板 | 嵌在 `ResumeParseResponse.recommendation` | 随简历结果一起保存 |
| iframe 直接编辑结果 | HTML 缓存 | 不回写 ResumeData |
| AI 对话记录 | React 内存状态 | 刷新即丢失 |

缓存键通过 JSON 字符串的简单整数 hash 生成，不是稳定版本化领域模型，也没有运行时 schema 校验。

## 5. 代码结构与维护情况

### 5.1 核心目录

```text
src/app/                         Next.js 页面和 Route Handlers
src/app/resume/                  简历导入、解析结果和编辑 UI
src/app/templates/               模板推荐与选择
src/app/preview/                 生成、预览、AI 对话和直接编辑
src/app/api/resume/parse/        简历解析 API
src/app/api/site/generate-html/  HTML 生成 API
src/lib/                         模型客户端、解析、存储、校验和生成逻辑
src/html-templates/              四个 HTML-first 模板包
src/types/resume.ts              ResumeData 和 TemplateComposition
docs/                            多轮设计、架构和交接记录
output/                          本地诊断产物，目前未被 gitignore 忽略
```

### 5.2 复杂度集中点

| 文件 | 约行数 | 主要问题 |
| --- | ---: | --- |
| `src/app/globals.css` | 2245 | 所有页面样式集中，边界不清，修改容易产生跨页面影响 |
| `src/app/resume/ResumeParseClient.tsx` | 644 | 导入、请求、状态、展示、五类编辑器集中在一个文件 |
| `src/app/preview/PreviewClient.tsx` | 623 | 网络请求、缓存、状态机、AI 对话、下载、iframe 编辑运行时集中 |
| `src/lib/html-site-generator.ts` | 621 | 模型编排、超时、解析、内容校验、本地修复、渲染和诊断集中 |
| `src/html-templates/prompt.ts` | 448 | 通用 prompt、模板细节和 Project Pro 专用实验混在一起 |
| `src/app/deploy/page.tsx` | 439 | 大量教程内容硬编码在页面组件内 |

部分模板使用 `src/html-templates/shared.ts` 的公共工具，另一些模板又各自复制 URL 清洗、HTML 转义、类型定义和渲染辅助函数。模板 metadata、运行时 registry 和页面 catalog 也是分开维护的，存在漂移风险。

## 6. 本次审阅已验证的事实

### 6.1 工程验证

在当前未提交工作区上执行：

| 检查 | 结果 |
| --- | --- |
| `npm test` | 106 个测试全部通过 |
| `npm run lint` | 通过 |
| `npm run build` | 通过 |
| Next.js 生产路由收集 | 5 个静态页面组、2 个动态 API 正常生成 |

这说明项目当前可编译、类型检查可通过，主要风险不是明显语法错误。

### 6.2 已有测试覆盖

现有单元测试主要覆盖：

- ResumeData 规范化。
- PDF 文本提取辅助逻辑。
- ResumeSDK 签名和映射。
- 模型 JSON 解析和修复。
- 模板推荐。
- 四个模板的视图模型或 HTML 输出。
- HTML 安全基础校验。
- HTML 生成器的模型返回、超时和 fallback。
- 浏览器存储和预览辅助函数。

当前没有正式的端到端浏览器测试、视觉回归测试、API 压力/滥用测试或真实 Provider 契约测试。

### 6.3 真实链路诊断

仓库中的现有诊断文件表明：

- ResumeSDK 解析真实 PDF 曾约 0.8 秒完成。
- Growth Story 首次生成 prompt 约 8.5k 字符，在 20 秒超时后使用固定模板。
- Project Pro 旧版本首次生成 prompt 约 11k 字符，也发生模型等待和 fallback。
- AI 修改因为额外附带完整 HTML，prompt 增长到约 19k–21k 字符。
- 固定 renderer 和 HTML 校验通常是 0–2ms，主要耗时明确集中在模型调用。
- 更早的 Project Pro 诊断记录过约 65–68 秒的模型耗时；后续拆分实验曾降至约 30 秒，但仍不适合阻塞首次预览。

这些数据足以证明性能问题发生在模型编排边界，而不是 HTML 字符串渲染。

## 7. 当前工作区和历史实验状态

### 7.1 Git 状态

以下状态记录的是 2026-07-22 审阅时的原始工作区。为了跨电脑交接，后续另外创建了 `codex/fable5-source-snapshot` 分支，将下述源码实验保存为独立提交；因此在该快照分支上阅读本文时，这些实验可能已经是已提交状态，但仍不代表稳定产品决策。

当前分支：`codex/project-pro-prompt-slimming`。当前 HEAD 提交为：

```text
292acb8 docs: add generation architecture notes
```

工作区存在大量未提交修改和未跟踪文件。主要未提交实验包括：

- Project Pro 首次生成拆成 Hero 和项目卡两个并行模型请求。
- 添加 prompt 字符数和各阶段耗时诊断。
- API 超时从提交版本的 20 秒提高到 90 秒。
- `fallbackMode` 从 `render` 改为 `error`。
- 预览页增加诊断标签和失败页面。
- HTML 缓存版本从 v3 改为 v4。

这意味着“Git HEAD 的行为”“当前工作区行为”和“旧交接文档描述”是三种不同状态。下一位开发者必须先决定实验代码如何处理，不能直接假设当前工作区就是稳定基线。

### 7.2 历史尝试

项目大致经历了以下变化：

1. Next.js + React 模板原型。
2. 从 React 模板链路迁移到 HTML-first 模板包。
3. 采用 “LLM composition JSON + 固定 renderer”。
4. 增加 LLM 超时和固定模板 fallback。
5. 为了观察真实模型质量，又关闭 fallback、放宽超时并增加诊断。
6. 为缩短 Project Pro 生成时间，尝试压缩 prompt 和并行拆分任务。

这些尝试产生了有价值的结论，但也让产品稳定策略反复切换。当前需要重新确定目标体验，再选择架构，而不是继续只优化单个 prompt。

## 8. 值得保留的资产

以下内容已有实质价值，重建时不应默认丢弃：

### 8.1 产品资产

- “简历到求职展示页”的明确定位。
- 首页、解析、模板选择、预览编辑、导出的完整用户旅程。
- 三类模板策略：项目证明、成长叙事、作品展示。
- 当前中文产品文案和页面信息结构，可作为内容基线继续校准。

### 8.2 数据资产

- `ResumeData` 已覆盖 profile、education、experiences、projects、works、skills 和 traits。
- `TemplateComposition` 已表达 Hero、排序、项目卡、成长路径、特质和联系文案。
- ResumeSDK 映射、本地 PDF 提取、source block 和 boundary repair 等已有测试资产。

### 8.3 模板资产

- 四个固定 HTML renderer 都能输出自包含 HTML。
- `project-pro`、`growth-story`、`growth-warm` 已经过多轮视觉调整。
- 模板已有空内容隐藏、HTML 转义、链接过滤和移动端布局。
- 模板测试可以作为重构后的兼容性和回归样例。

### 8.4 诊断资产

- 已有真实简历解析和生成阶段耗时。
- 已证明模型调用是主要耗时点。
- 已有 prompt 字符数、LLM、解析、渲染和校验分段指标的实验代码。

## 9. 主要问题清单

### P0：在继续扩展功能前必须处理

#### P0-1 首次预览被模型阻塞

无缓存时，用户进入预览必须等待 `/api/site/generate-html`。固定 renderer 本可以立即输出页面，但当前只有模型完成 composition 后才显示正常结果。

影响：

- 用户看到长时间 loading。
- 模型超时、限流或网络问题会让核心流程失败。
- 面试演示的最大风险集中在一个不可控外部依赖上。

#### P0-2 当前诊断实验牺牲了可用性

未提交代码把超时提升到 90 秒并关闭固定模板 fallback。这适合测量模型上限，不适合用户体验。若直接交给下一台电脑继续开发，很容易把实验状态误当成产品决策。

#### P0-3 缺少唯一数据源

系统同时维护 ResumeData、composition 和最终 HTML：

- 简历页编辑 ResumeData。
- AI 修改根据 ResumeData + 当前 HTML 重新生成 composition。
- 直接编辑只修改 iframe HTML。
- 直接编辑不会反向更新 ResumeData 或 composition。
- 切换模板会基于旧 ResumeData 重新生成，直接编辑内容可能丢失。
- 继续 AI 修改时，模型看到的是完整 HTML，但系统没有结构化理解用户改过哪些字段。

这会造成“页面上看见的内容”和“系统认为的数据”逐步分叉。

#### P0-4 API 输入和成本边界不完整

`/api/site/generate-html` 直接把请求 JSON 强制断言为 TypeScript 类型，没有运行时 schema、字段长度、数组长度或请求体大小限制。

`/api/resume/parse` 的本地 PDF 分支有 5MB 和 8 页限制，但当 ResumeSDK 配置存在时，PDF 会在进入本地校验前直接转 base64 发送，绕过相同的类型和大小边界。

文本输入没有明确最大长度。两个模型 API 都没有鉴权或速率限制。如果公开部署，第三方可以直接调用昂贵模型接口。

#### P0-5 简历隐私和诊断文件风险

- 完整 `ResumeParseResponse` 包括原始 `sourceText`，默认长期写入 `localStorage`。
- UI 没有清除本地简历、保存期限或隐私说明。
- `output/` 没有被 `.gitignore` 忽略。
- 当前 `output/` 中存在真实简历诊断 JSON，包含个人联系方式和完整经历，虽然尚未被 Git 跟踪，但有误提交风险。
- 错误响应可能把第三方服务返回文本直接展示给用户，需要避免泄漏不必要的内部信息。

本文不复制任何真实个人信息或密钥。

#### P0-6 预览隔离边界不足

预览 iframe 没有 `sandbox`。直接编辑模式会向 iframe 注入可执行脚本。当前固定 renderer 会转义大部分用户文本，但预览、编辑、未来模型变化和用户粘贴行为都可能扩大攻击面。

HTML validator 只检查 `<script>`、`onclick`、`onerror` 和 `javascript:` 等少数模式，不是完整 HTML sanitizer，也不是 iframe 安全边界。

### P1：影响稳定性和可维护性

#### P1-1 AI 修改发送整份 HTML

`src/html-templates/prompt.ts` 在 AI edit 时把当前完整 HTML加入 prompt。现有诊断显示 HTML 本身增加约 8k–12k 字符。模型仍被要求只输出 composition JSON，因此大量视觉 CSS 和标签对内容修改没有必要，还会增加延迟、费用和不确定性。

#### P1-2 Provider 和错误语义混乱

- 简历解析 Provider 由环境变量是否存在隐式决定。
- HTML 生成只使用 DeepSeek。
- `usedLlm` 在模型调用过但失败时会被记录为 false，容易和“完全没有尝试模型”混淆。
- 解析失败返回 HTTP 200 + 示例数据；生成失败返回 500；不同阶段的 fallback 语义不统一。
- UI 中“解析失败后使用示例”“主动使用示例”和“模型成功”状态区分不够清晰。

#### P1-3 浏览器存储缺少 schema 和迁移机制

读取 `localStorage` 后直接 `JSON.parse` 并断言类型。除了 JSON 是否可解析，没有验证字段、模板 ID 或版本。

`getTemplateRegistryItem` 对未知 ID 默认返回 `growth-story`，而 HTML registry 对未知 ID 默认返回 `project-pro`。如果旧缓存或损坏数据包含非法模板 ID，界面和服务端可能选择不同模板。

#### P1-4 文件职责过大

几个 400–2200 行文件同时承担 UI、领域状态、网络、编辑器、样式和模型逻辑。单元测试覆盖了辅助函数，但核心 React 交互和跨页面状态仍难以独立验证。

#### P1-5 模板包定义重复且不一致

- `HtmlTemplatePackage` 在多个 spec 中重复定义或从某个具体模板导入。
- metadata catalog、runtime registry 和 prompt package map 分开维护。
- HTML 转义、URL 清洗、日期格式和文本压缩在模板中有重复实现。
- 某些模板遵循 shared helper，某些模板使用自己的 HTML document 结构。

#### P1-6 文档和产品文案漂移

- README 端口错误。
- 旧交接文档同时出现“API 失败显示错误”和“API 使用固定模板 fallback”的矛盾描述。
- 旧文档记录缓存 v3，当前实验为 v4。
- 首页承诺样式自由编辑和一键分享，当前未实现。
- 模板页和导航中存在无功能按钮或未来功能入口。

#### P1-7 缺少完整运行观测

当前只有生成 API 的临时 `console.info` 诊断，没有：

- 跨请求 trace/request ID。
- Provider 错误分类。
- 成功率、超时率和 fallback 率统计。
- 浏览器端关键路径耗时。
- 用户取消和重复请求处理。
- 线上隐私安全的日志规范。

#### P1-8 缺少 E2E 和错误边界

`src/app` 没有 `error.tsx`、`global-error.tsx` 或正式 loading/error route 边界。当前没有覆盖“导入 → 编辑 → 选择模板 → 预览 → 修改 → 下载”的自动化端到端测试。

### P2：可以在主链路稳定后处理

- 进一步拆分客户端 bundle 和大 Client Component。
- 统一设计 token 和页面级样式组织。
- 键盘操作、焦点管理和对话框无障碍完善。
- 模板视觉回归、移动端截图回归和打印检查。
- SEO、Open Graph、分享封面和导出文件元数据。
- 自动部署、账号和云端项目管理。

## 10. 依赖和安全审阅

### 10.1 版本状态

本次检查时，Next.js、React、OpenAI SDK、pdfjs 等均存在可用的小版本或后续版本，但不应直接批量升级。仓库的 `AGENTS.md` 明确要求：此 Next.js 版本包含 breaking changes，写代码前必须先阅读 `node_modules/next/dist/docs/` 中对应版本文档。

### 10.2 npm audit

使用官方 npm registry 检查生产依赖时，audit 报告了 1 个 moderate 和 2 个 high，来源是 Next.js 依赖树内的 PostCSS 和 Sharp/libvips。npm 给出的自动修复建议异常地指向旧版 Next.js，不能盲目执行。

下一位开发者应：

1. 核对当前 Next.js 官方补丁版本和其依赖树。
2. 在独立分支做小版本升级。
3. 重新运行 audit、单元测试、构建和浏览器回归。
4. 不要为了让 audit 归零而降级到不兼容的大版本。

## 11. 环境变量契约

当前本地环境文件使用了以下变量名；本文不包含任何值：

```text
DEEPSEEK_API_KEY
DEEPSEEK_MODEL
DEEPSEEK_HTML_MODEL
OPENAI_API_KEY
OPENAI_BASE_URL
OPENAI_PARSE_MODEL
RESUMESDK_PROVIDER
RESUMESDK_API_URL
RESUMESDK_SECRET_ID
RESUMESDK_SECRET_KEY
RESUMESDK_USAGE_PLAN_ID
```

其中部分变量在当前源码中没有直接使用或没有形成清晰配置文档。重构时应建立 `.env.example`，写明是否必填、作用、默认值、敏感级别和所服务的任务。

## 12. 交给 Fable5 的评估问题

请先回答以下问题，再决定是否写代码：

1. 当前 `ResumeData` 是否足以作为未来系统的核心领域模型？哪些字段需要保留、合并或重新定义？
2. 基础预览是否应该依赖运行时模型？如果不依赖，AI 应该在哪些明确节点增强内容？
3. ResumeData、composition、用户编辑和最终 HTML 中，哪一个是唯一数据源？其他产物如何派生？
4. 直接编辑 HTML 是否值得保留，还是应改为结构化编辑并统一重新渲染？
5. 当前四个 renderer 能否迁移到新模板接口，还是重写成本更低？
6. 浏览器本地存储是否满足 MVP，如何解决版本、隐私、清除和迁移？
7. 解析和生成 Provider 应如何抽象，才能让模型失败不破坏核心流程？
8. 是否需要数据库或后台任务？如果只为 MVP，能否避免引入不必要基础设施？
9. 现有 Next.js 项目哪些部分值得保留，哪些已经形成高耦合重写点？
10. 如何分阶段迁移，保证每一步都有可运行、可回退的版本？

## 13. 对现状的中立判断

当前项目不是“完全不能用”，也不是“修几个超时就可以稳定交付”。它已经验证了产品概念、数据模型、模板方向和部分技术可行性，但主链路、状态边界和隐私安全仍需要系统性重新设计。

下一步可以是：

- 保留现有 Next.js 外壳并重构核心链路。
- 保留数据和模板资产，重写应用状态和 API。
- 创建新应用，再逐个迁移已验证资产。

本文不指定必须选择哪一种。Fable5 应基于本文件、需求文档、源码和实际验证，先提交评估报告，再由用户确认重建策略。
