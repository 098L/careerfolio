import type { HtmlTemplatePackage } from "../project-pro/spec.ts";

export const growthStoryHtmlPackage: HtmlTemplatePackage = {
  id: "growth-story",
  name: "Growth Story",
  categoryId: "growth",
  label: "淡雅职业",
  description: "Ruby 版白底紫色、轻职业叙事的个人展示页模板。",
  identity:
    "Growth Story HTML Template Package：淡雅职业 Ruby 视觉版。它应该像清晰、可信、面向面试官的职业成长页，而不是花哨落地页、营销站或传统简历。",
  suitableFor: ["转专业、复合背景或经历分散但成长逻辑清楚的校招生", "希望突出学习路径、个人特质和项目证明的人"],
  visualDna: [
    "白色主背景，紫色 #a53dff 作为唯一强强调，灰蓝文字层级克制。",
    "Hero 使用左侧大字号问候、两段简介、三项指标，右侧圆角大视觉图；背景是非常轻的紫/青径向光感。",
    "About 是居中的白色浮层卡片，左侧为成长路径小卡，右侧为职业故事摘要与 CTA。",
    "Process 使用浅灰整宽分区和 2x2 步骤卡，节奏轻、职业化、留白充足。",
    "Portfolio 是三列紧凑作品卡，图片高度固定；Strengths 是浅灰区里的能力卡片，首卡带紫色左边条。",
    "中文简历必须自然使用中文导航：首页、关于我、方法、项目、能力、联系我；英文简历才使用英文导航。",
  ],
  cssContract: [
    "CSS 内联在 head/style；不引用外部 CSS、JS、字体服务或 Tailwind CDN。",
    "保留 body 标识类 cf-html-growth-story。",
    "主要最大宽度为 900-1080px，按钮半径 4px，项目卡半径 6px，浮层卡片半径 8px。",
    "必须保留 hero-wrap、about-card、path-item、section-gray、project-grid、strengths-wrap 等稳定结构类。",
  ],
  sectionGrammar: [
    "Hero 和 contact 必须存在；about/process/portfolio/strengths 根据简历内容动态显示。",
    "Hero 使用候选人姓名、求职方向和克制的职业故事开场，不直接复制简历 summary。",
    "About 左侧优先使用 education/experience 作为成长路径；Process 从 traits、timeline、projects 中取最多 4 个证明点。",
    "Portfolio 使用项目作为证明卡，缺项目时不显示项目导航和项目区，不显示假链接。",
    "Strengths 优先使用 skills，其次使用 traits；缺内容时不显示能力导航和能力区。",
    "中文候选人不要输出硬翻译英文句子，例如 professional learner、This template turns、Projects become proof cards。",
  ],
  contentContract: [
    "只能使用 ResumeData 中已有事实，不编造学校、公司、项目、指标或链接。",
    "可以压缩 summary 和项目描述，但不能改变事实含义。",
    "成长路径优先使用 education 和 experience，项目证明优先使用 projects。",
    "项目卡正文应压缩为 1 段清晰说明，避免长篇简历粘贴；不要出现省略号或截断痕迹。",
    "中英文切换：中文简历使用中文导航和辅助说明；英文简历使用英文导航和辅助说明。",
  ],
  aiEditableScope: [
    "可调整 hero 文案、about 摘要、process 证明点排序、项目排序和模块详略。",
    "可选择哪些 timeline/project/skill 进入首屏指标、成长路径、项目证明和能力卡。",
    "不可改变白底紫色 Ruby 骨架、卡片结构、section 顺序和整体视觉风格。",
  ],
  hardRules: [
    "LLM 只输出 composition JSON，不直接输出完整 HTML、Markdown 或解释。",
    "最终 HTML 必须由固定 renderer 生成。",
    "禁止 script、onclick、onerror、javascript:、外部 CSS、外部 JS。",
    "禁止显示模板内部规则、Prompt、ResumeData 字样。",
  ],
};
