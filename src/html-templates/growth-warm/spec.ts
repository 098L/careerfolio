import type { ResumeData } from "@/types/resume";

export type HtmlTemplatePackage = {
  id: string;
  name: string;
  categoryId: string;
  label: string;
  description: string;
  identity: string;
  suitableFor: string[];
  visualDna: string[];
  cssContract: string[];
  sectionGrammar: string[];
  contentContract: string[];
  aiEditableScope: string[];
  hardRules: string[];
};

export const growthWarmHtmlPackage: HtmlTemplatePackage = {
  id: "growth-warm",
  name: "Growth Warm",
  categoryId: "growth",
  label: "橙色活力成长型",
  description: "突出成长路径、个人特质、转向逻辑和项目证据的温暖叙事型求职展示页模板。",
  identity:
    "Growth Warm 是一个 HTML-first 成长叙事型模板。它不是简历表格，也不是单纯作品集，而是帮助候选人把“我是谁、为什么适合这个方向、用什么证据证明”讲清楚。模板适合用温暖、有活力的视觉语言承载复合背景、转专业、成长路径和个人特质。",
  suitableFor: [
    "转专业、复合背景、经历较分散但成长逻辑清晰的校招生",
    "希望展示个人动机、学习能力、方法论和职业转向逻辑的人",
    "适合 AI 产品、AI 应用开发、产品工程、设计转产品、建筑/文科/安全等复合背景候选人",
    "项目不一定特别多，但能用 1-2 个项目证明能力方法和真实产出的人",
  ],
  visualDna: [
    "奶油黄到暖橙色背景，主文字使用深蓝 #05036f，section 大标题使用高饱和橙色 #ff8a1f。",
    "整体气质明亮、温暖、有个人感；相比 Project Pro 更活泼，相比作品网格模板更叙事。",
    "Hero 使用超大标题、圆形头像或抽象视觉占位、轻量装饰符号，形成第一屏记忆点。",
    "Section 标题固定为 about. / work. / traits. / contact.，使用超大橙色字和暖黄色阴影。",
    "About 区不是普通自我介绍，而是成长路径开场；标题下方一句话简介应控制行宽，避免中文词语被生硬断行。",
    "Growth Timeline 是核心模块，用 3-4 个时间节点解释能力形成过程、专业转向和当前求职方向。",
    "Work 区是项目证明，不承担完整项目复盘；每个卡片包含图片或温暖视觉占位、时间、标题、一句话证据和标签。",
    "Traits 区用 3 张特质卡片承接个人特质，每个特质必须有经历证据，不能写成空泛夸奖。",
  ],
  cssContract: [
    "必须输出完整 HTML 字符串，包含 doctype、html/head/body 和内联 style。",
    "CSS 必须内联在 head 的 style 标签里；不引用外部 CSS、外部 JS、字体服务或 Tailwind CDN。",
    "必须保留 body marker class：cf-html-growth-warm。",
    "保留语义类名：hero、hero-title、portrait-wrap、section-title、timeline、work-grid、work-card、trait-grid、contact、footer。",
    "禁止 script、onclick、onerror、javascript:。",
    "移动端必须自然变为单栏，保留大标题、时间线、作品卡片和温暖视觉气质。",
  ],
  sectionGrammar: [
    "顶部导航只放锚点：About、Work、Traits、Contact；如果对应 section 为空，导航项应隐藏。",
    "Hero：左侧为问候、超大身份标题和一句方向说明；右侧为头像或抽象圆形视觉占位。Hero 可以更有个人表达，但不要写成长篇自传。",
    "About：先用一段 80-130 字的中文说明解释候选人的成长路径和转向逻辑；下方用 Growth Timeline 展示 3-4 个阶段。",
    "Growth Timeline：优先来自 composition.growthPath；没有 composition 时从 education、experiences、projects 中提取时间、标题和描述，不编造不存在的阶段。",
    "Work：优先展示 works，其次展示 projects，数量控制在 2-4 个；它们是能力证据，不是完整简历项目区。",
    "Work 卡片正文应为 1-2 句话，强调“基于什么、做出了什么、证明什么能力”，不要堆技术栈。",
    "Traits：优先使用 ResumeData.traits；如果 LLM 生成 traitCards，必须基于 ResumeData 中已有经历证据。",
    "Contact：展示联系说明、邮箱、电话和已有链接；没有真实链接时不要渲染可点击假链接。",
  ],
  contentContract: [
    "只能使用 ResumeData 中已有事实；严禁编造学校、公司、项目、奖项、指标、链接或技术栈。",
    "可以压缩和重写表达，但不得改变事实含义，不得凭空扩大影响力。",
    "Growth Warm 的文字要有人味，但不要过度鸡汤、空泛、营销化。",
    "Hero 和 About 可以表达动机与转向逻辑，但必须回到事实证据：教育、项目、实习、作品或技能。",
    "项目证明不使用省略号、截断痕迹或 Lorem ipsum。",
    "内容为空时隐藏对应 section，不显示 Coming soon、示例项目、虚假头像或虚假链接。",
    "图片缺失时使用模板自带暖色视觉占位，不依赖 Unsplash 或外部默认图。",
  ],
  aiEditableScope: [
    "可以调整 Hero 问候、Hero 大标题、Hero 方向说明和 About 成长叙事。",
    "可以生成 growthPath、traitCards、selectedProjectTitles、selectedWorkTitles 和 contactNote。",
    "可以选择哪些项目作为能力证据，并压缩项目摘要。",
    "可以根据用户经历让表达更偏 AI 产品、AI 应用开发、产品工程、设计转产品或复合背景叙事。",
    "不能改动视觉骨架、CSS contract、body marker class 和 section grammar。",
    "不能让 LLM 直接生成整页 HTML；LLM 只应输出内容编排 JSON，再由固定 renderer 生成页面。",
  ],
  hardRules: [
    "最终页面必须由固定 renderer 生成，不允许 LLM 临场写完整 HTML。",
    "禁止 script、onclick、onerror、javascript:、外部 CSS、外部 JS。",
    "禁止把模板名、内部规则、Prompt、ResumeData 字样显示在页面正文中。",
    "禁止把 Growth Warm 做成 Project Pro 的换皮；它必须优先讲成长路径、个人特质和项目证据。",
    "必须包含姓名或个人身份信息，至少一个成长路径/项目/特质模块，以及可用联系方式中的至少一种。",
  ],
};

export function summarizeResumeForPrompt(data: ResumeData) {
  return {
    profile: data.profile,
    education: data.education,
    experiences: data.experiences,
    projects: data.projects,
    works: data.works,
    skills: data.skills,
    traits: data.traits,
  };
}
