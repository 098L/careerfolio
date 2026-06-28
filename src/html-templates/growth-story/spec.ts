import type { HtmlTemplatePackage } from "../project-pro/spec.ts";

export const growthStoryHtmlPackage: HtmlTemplatePackage = {
  id: "growth-story",
  name: "Growth Story",
  categoryId: "growth",
  label: "淡雅职业",
  description: "白底、紫色强调、职业化叙事的成长型展示页模板。",
  identity:
    "Growth Story HTML Template Package：淡雅职业作品集。它应该像清晰、可信、面向面试官的职业成长页，而不是花哨落地页或传统简历。",
  suitableFor: ["转专业、复合背景或经历分散但成长逻辑清楚的校招生", "希望突出学习路径、个人特质和项目证明的人"],
  visualDna: [
    "白色主背景，紫色 #a53dff 作为唯一强强调，灰蓝文字层级克制。",
    "Hero 是左侧大标题/介绍/指标，右侧大人像或视觉图，整体明亮职业化。",
    "About 使用白色浮层卡片，Process 使用浅灰分区和错位步骤卡。",
    "Portfolio 是三列作品卡，技能像 service/strength 证明模块。",
  ],
  cssContract: [
    "CSS 内联在 head/style；不引用外部 CSS、JS、字体服务或 Tailwind CDN。",
    "保留 body 标识类 cf-html-growth-story。",
    "主要最大宽度为 1280px，按钮半径 4px，卡片半径 6-12px。",
  ],
  sectionGrammar: [
    "必须包含 hero、about、process、portfolio、skills、contact。",
    "Hero 使用候选人姓名和求职方向；Process 从 traits/timeline 中取最多 4 个证明点。",
    "Portfolio 使用项目作为证明卡，缺作品时不能显示占位文案。",
  ],
  contentContract: [
    "只能使用 ResumeData 中已有事实，不编造学校、公司、项目、指标或链接。",
    "可以压缩 summary 和项目描述，但不能改变事实含义。",
    "成长路径优先使用 education 和 experience，项目证明优先使用 projects。",
  ],
  aiEditableScope: [
    "可调整 hero 文案、about 摘要、process 证明点排序、项目排序和模块详略。",
    "不可改变白底紫色职业化骨架、卡片结构、section 顺序和整体视觉风格。",
  ],
  hardRules: [
    "输出完整 HTML 字符串，不输出 Markdown 或解释。",
    "禁止 script、onclick、onerror、javascript:、外部 CSS、外部 JS。",
    "禁止显示模板内部规则、Prompt、ResumeData 字样。",
  ],
};
