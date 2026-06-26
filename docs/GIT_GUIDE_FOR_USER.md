# Git 小白指南

你不需要自己操作 Git。这份文档只是帮你理解 Codex 在做什么。

## Git 是什么

Git 像项目的存档系统。每完成一个阶段，我们会保存一次清晰记录，这样后面出问题可以回头看。

## main 是什么

`main` 是稳定主线。

只有阶段性可运行、经过检查的版本才会放回 `main`。

## feature 分支是什么

feature 分支像临时工作区。

例如：

- `feature/project-setup`：只做项目初始化。
- `feature/design-shell`：只做首页和基础视觉外壳。
- `feature/templates`：只做模板体系。

这样做的好处是：如果某个阶段做坏了，不会影响稳定版本。

## commit 是什么

commit 是一次存档。

好的 commit 会说明这次改了什么，例如：

```text
chore: initialize project setup
```

## merge 是什么

merge 是把 feature 分支里的成果合并回 `main`。

只有验证通过后才会合并。

## 你需要做什么

你只需要 review 阶段结果：

- 页面方向是否符合预期。
- 交互流程是否顺。
- 生成结果是否能交给面试官。
- 文档是否能帮助你讲清项目。

Git 的创建、提交、合并和回滚都由 Codex 处理。
