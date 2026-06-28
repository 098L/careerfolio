# Open Source Notes

本文件记录项目中直接使用、深度改造或重要参考的开源资源。

## Libraries

| Name | Link | Purpose | License | Status |
| --- | --- | --- | --- | --- |
| Next.js | https://nextjs.org | Web 应用框架 | MIT | 已使用 |
| React | https://react.dev | UI 组件框架 | MIT | 已使用 |
| Tailwind CSS | https://tailwindcss.com | 样式系统 | MIT | 已使用 |
| pdfjs-dist | https://github.com/mozilla/pdf.js | 文本型 PDF 提取 | Apache-2.0 | 计划使用 |

## Template References

前端设计线程确认参考模板后补充。

| Name | Link | Purpose | License | Usage |
| --- | --- | --- | --- | --- |
| Picto - Personal Portfolio Free Template (Community) | https://www.figma.com/design/7GD2KOFr8sTH3QbSucxzR1/Picto---Personal-Portfolio-Free-Template--Community---Community-?node-id=2-5 | Growth Story 视觉和结构参考 | Figma Community resource; 上线前需复核作者授权 | MCP 已读取 frame `135:701`，作为视觉参考重写为 React/Tailwind 模板包 |
| Portfolio (Community) | https://www.figma.com/design/D5XwFdutkL36NZkMIhFKx9/Portfolio--Community-?node-id=0-1 | Growth Story 第二个具体模板视觉参考 | Figma Community resource; 上线前需复核作者授权 | 作为 `growth-warm` 暖黄色/深蓝成长叙事模板的视觉参考重写 |
| Portfolio Website Sample (Community) | https://www.figma.com/design/Yx1p0vnTortOHSfX6WscVU/Portfolio-Website-Sample--Community-?node-id=1-3 | Project Pro 视觉和结构参考 | Figma Community resource; 上线前需复核作者授权 | MCP 已读取 frame `3:131`，作为项目经历型模板的视觉参考重写 |
| Vibrant Designer Portfolio (Community) | https://www.figma.com/site/1i5A8apjfK9Kz0cUu6Lmg1/Vibrant-Designer-Portfolio--Community-?node-id=0-1 | Portfolio Grid 视觉和结构参考 | Figma Community resource; 上线前需复核作者授权 | 作为作品宫格型模板的视觉参考重写，当前需补截图或设计上下文复核 |

## Usage Rules

- license 不清楚的模板只作为视觉参考，不直接复制代码。
- 直接复制或深度改造的代码必须记录来源和 license。
- P0 优先复用成熟库解决 PDF、框架和部署问题，把精力放在求职表达链路上。
