# Decisions

## 2026-06-26: 项目入口

决定：项目代码直接放在当前文件夹 `/Users/zhangxinyin/Documents/通用-个人网站快速搭建MVP`。

原因：当前文件夹为空，直接作为项目根目录最简单，方便用户理解。

## 2026-06-26: Git 策略

决定：使用简单分支策略。

分支：

- `main`
- `feature/project-setup`
- `feature/design-shell`
- `feature/templates`
- `feature/resume-flow`
- `feature/deploy-docs`

原因：用户是 Git 小白，简单分支比 worktree 更容易解释，也足够支撑面试作业 Demo。

## 2026-06-26: 技术栈

决定：使用 Next.js、React、TypeScript、Tailwind CSS。

原因：符合 PRD 推荐技术栈，适合快速完成可部署 Web Demo。

## 2026-06-26: 设计实现节奏

决定：第一阶段只做工程和文档，不提前定最终视觉。

原因：用户会另开前端线程和 GPT 细化视觉风格、模块和参考图。主工程等待设计结论后再进入页面实现。

## 2026-06-27: 先跑通 Growth Story 单模板闭环

决定：先基于 Figma Community 的 Portfolio 设计实现 `Growth Story`，不同时推进三个模板。

原因：用户希望先验证一条完整路径：Figma 设计来源 -> React/Tailwind 模板包 -> `ResumeData` 数据驱动 -> 页面预览。这样可以先确认模板包方法可行，再扩展 `Project Pro` 和 `Portfolio Grid`。

实现边界：保留 Figma 的暖黄色背景、深蓝大字、圆形头像、about / timeline / work / contact 结构；代码不使用 Figma 导出的绝对定位，而是重写成响应式语义化 React 组件。

## 2026-06-27: 沉淀 Figma 到 ResumeData 模板包流程

决定：将“Figma 设计稿 -> React/Tailwind 模板包 -> ResumeData 数据驱动”的流程整理为项目内 skill 草案：`docs/skills/figma-to-resumedata-template/SKILL.md`。

原因：这个流程会反复用于 `Project Pro`、`Growth Story`、`Portfolio Grid` 以及后续新增模板。沉淀为 skill 可以避免每次都重新讨论 Figma 代码是否能直接用、模板坑位是否固定、如何记录来源和 license。

状态：当前是项目内草案，尚未安装到全局 Codex skills。官方 `quick_validate.py` 因本机 Python 缺少 `yaml` 依赖未能运行；已用轻量脚本检查 frontmatter、核心章节和 `agents/openai.yaml` 存在。
