# Task Breakdown

## Phase 0: Project Setup

状态：完成

- 初始化 Git 仓库。
- 创建 `feature/project-setup` 分支。
- 创建 Next.js / React / TypeScript / Tailwind 项目骨架。
- 写入 README 和项目管理文档。
- 运行 lint 与 build 验证。
- 合并回 `main`。

## Phase 1: Design Shell

等待前端设计沟通结论。

- 确认整体视觉方向。
- 整理首页、模板选择页和展示页模块。
- 建立基础页面结构。
- 实现首页 / 简历输入页。
- 实现示例体验入口。

## Phase 2: Template System

- 当前先跑通 4 个已给模板在三类模板方向中的选择和预览闭环。
- 定义 `ResumeData`、`TemplateCategoryId`、`SiteTemplateId`。
- 创建 `sampleResumeData`。
- 实现模板选择卡片。
- 实现 `project-pro` 项目型模板。
- 实现 `growth-story` / `growth-warm` 两个成长叙事型模板。
- 实现 `portfolio-grid` 作品宫格型模板。
- 支持同一份数据切换模板。

## Phase 3: Resume Flow

- 实现简历文本输入。
- 先用 Mock API 返回 `ResumeData`。
- 实现模板推荐逻辑和推荐理由。
- 接入 LLM 解析。
- 加入解析失败兜底。
- 实现基础编辑面板。

## Phase 4: PDF And Delivery Enhancements

- 使用开源库提取文本型 PDF。
- PDF 失败时提示用户粘贴文本。
- 支持图片 URL 替换。
- 补充 Demo 说明文档。
- 准备 Vercel 部署。

## Phase 5: Final Review

- 桌面端浏览器验收。
- 移动端浏览器验收。
- 完整主流程验收。
- README 和演示脚本检查。
- 整理面试讲解要点。
