# AI 求职展示页生成器 MVP

这是一个面试作业项目：面向校招生的 AI 求职展示页生成器。

它的目标不是做一个低配建站工具，而是把简历中的项目、作品、技能和个人特质，转化成面试官更容易浏览和记住的个人展示页。

## 当前状态

第一阶段已经建立项目骨架：

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- ESLint
- Git 简单分支工作流

具体页面设计会在前端设计沟通完成后再实现。

## 本地运行

```bash
npm run dev
```

打开浏览器访问：

```text
http://localhost:3000
```

## 常用命令

```bash
npm run dev
npm run lint
npm run build
```

## 项目文档

- [项目简报](docs/PROJECT_BRIEF.md)
- [任务拆解](docs/TASK_BREAKDOWN.md)
- [Git 小白指南](docs/GIT_GUIDE_FOR_USER.md)
- [开源使用记录](docs/OPEN_SOURCE_NOTES.md)
- [关键决策记录](docs/DECISIONS.md)

## P0 交付目标

P0 要完成一个可在线演示的 Web Demo：

1. 用户粘贴简历文本或使用示例数据。
2. 系统解析为结构化 `ResumeData`。
3. 系统推荐适合的展示页模板。
4. 用户选择模板并生成个人展示页。
5. 用户可以轻量编辑关键字段。
6. Demo 可以部署并发给面试官体验。

## 分支策略

- `main`：稳定主线，只放阶段性可运行版本。
- `feature/project-setup`：项目初始化、README、基础工程。
- `feature/design-shell`：首页、输入页、基础视觉外壳。
- `feature/templates`：三个展示页模板和模板选择。
- `feature/resume-flow`：简历解析、推荐逻辑、编辑能力。
- `feature/deploy-docs`：部署、说明文档、演示脚本。

你不需要自己管理 Git。Codex 会负责创建分支、提交和合并，并在关键节点说明当前状态。
