import type { HtmlTemplatePackage } from "../project-pro/spec.ts";

export const growthWarmHtmlPackage: HtmlTemplatePackage = {
  id: "growth-warm",
  name: "Growth Warm",
  categoryId: "growth",
  label: "橙色活力",
  description: "暖黄底、深蓝字、橙色强调的成长叙事模板。",
  identity:
    "Growth Warm HTML Template Package：橙色活力成长故事页。它应该像有能量、有转折、有个人特质的学生作品集，而不是商务 SaaS 页面。",
  suitableFor: ["希望表达成长路径、个人特质和行动力的校招生", "经历不一定最多，但故事线和态度鲜明的人"],
  visualDna: [
    "背景 #fbf8cc，主文字 #03045e，橙色 #f77f00 作为路径与能量强调。",
    "Hero 左侧大标题，右侧深蓝粗边圆形头像。",
    "Traits 使用橙色横向色带和带投影的暖黄卡片。",
    "Selected Work 使用深蓝整段背景，项目卡带橙色图像区域。",
  ],
  cssContract: [
    "CSS 内联在 head/style；不引用外部 CSS、JS、字体服务或 Tailwind CDN。",
    "保留 body 标识类 cf-html-growth-warm。",
    "粗体、高对比、圆形头像、深蓝边线是硬骨架。",
  ],
  sectionGrammar: [
    "必须包含 hero、traits/about、timeline、selected work、skills/contact。",
    "Timeline 从教育和经历生成，不编造阶段。",
    "Selected Work 从 projects 生成，保留项目标题和摘要。",
  ],
  contentContract: [
    "只能使用 ResumeData 中已有事实。",
    "可以把经历压缩成成长节点，但不能夸大职位、成果或影响力。",
    "traits 可作为个人特质卡，缺 traits 时用 about 承接。",
  ],
  aiEditableScope: [
    "可调整成长节点排序、hero 文案、about 摘要、项目排序。",
    "不可改变暖黄/深蓝/橙色配色、圆形头像、橙色 trait band、深蓝 work band。",
  ],
  hardRules: [
    "输出完整 HTML 字符串，不输出 Markdown 或解释。",
    "禁止 script、onclick、onerror、javascript:、外部 CSS、外部 JS。",
    "禁止显示模板内部规则、Prompt、ResumeData 字样。",
  ],
};
