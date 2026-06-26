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
