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

export const projectProHtmlPackage: HtmlTemplatePackage = {
  id: "project-pro",
  name: "Project Pro",
  categoryId: "project",
  label: "极简项目型",
  description: "突出项目经历、Agent/AI 应用能力、工程实现和结果证据的极简求职展示页模板。",
  identity:
    "Project Pro 是一个 HTML-first 极简项目型模板。它像成熟候选人的个人项目作品集，而不是简历表格、营销落地页或自由建站页面。模板核心是帮助面试官快速理解候选人做过什么、怎么做、能证明什么。",
  suitableFor: [
    "有 2 个以上项目、实习、科研、产品 Demo 或工程实践的校招生",
    "希望优先展示项目链路、个人贡献、技术栈和结果证据的人",
    "适合 AI 应用开发、Agent 工程、产品工程、AI 产品、数据、研究等项目驱动型求职方向",
  ],
  visualDna: [
    "浅灰纸面背景 #f3f3f3，主文字 #181717，辅助文字 #606060，链接点缀 #2429af。",
    "页面最大版心约 1040px，桌面端保留明显安全留白；整体克制、安静、精致。",
    "Hero 左侧使用英文问候与姓名：Hello, I’m / Name.；右侧使用中文候选人定位，字号小于标题，顶部对齐。",
    "项目模块是页面核心：每个重点项目为横向项目行，左侧文字，右侧大图或极简占位块，行与行之间用 1px 分隔线。",
    "项目标题下方 meta 必须分两行：第一行为时间、项目类型、地点或角色；第二行为技术栈。不要把技术栈挤在时间信息后面。",
    "经历、教育、技能是证明模块，视觉层级低于项目。学习经历中的学校与学历/专业应在同一行内横向排列。",
    "技能区保持两列清单：左侧中文小标题带下划线，右侧技能内容，风格接近极简 resume section。",
  ],
  cssContract: [
    "必须输出完整 HTML 字符串，包含 doctype、html/head/body 和内联 style。",
    "CSS 必须内联在 head 的 style 标签里；不引用外部 CSS、外部 JS、字体服务或 Tailwind CDN。",
    "必须保留 body marker class：cf-html-project-pro。",
    "保留语义类名：hero、hero-title、hero-copy、projects、project-row、project-title、project-copy、project-image、experience、skills、footer。",
    "禁止 script、onclick、onerror、javascript:。",
    "移动端必须从双栏自然变为单栏，不改变模板气质，不改成卡片瀑布流。",
  ],
  sectionGrammar: [
    "顶部导航只放锚点：项目、经历、技能、联系；如果对应 section 为空，导航项应隐藏。",
    "Hero：左侧为英文问候和姓名，右侧为 hero_intro_generator 生成的 2 句话中文定位说明；总字数约 60-90 字，不要在 Hero 写长篇自传。",
    "Projects：优先展示 ResumeData.projects 中的 2-3 个代表项目；如果 experiences 中的实习/工作内容更能证明项目能力，可通过 featuredProjectRefs 使用 experience:0 这类引用进入项目区排序。",
    "对 experience:* 项目卡，LLM 应用 projectCards 提炼具体项目名；标题不要停留在公司/岗位，例如应是“智能座舱 Agent 架构升级项目”。",
    "项目正文必须由 project_copy_compressor 语义压缩为 2 段，每段 1 句话，总字数约 90-130 字；不要只截取 rawText 局部句子，也不要堆成长简历段落。",
    "项目 meta：第一行展示 period、role、organization/location；第二行展示 techStack 或 tags。",
    "Experience/Education：作为项目证明的补充。工作经历保留 1-2 句话，不重复项目区全部细节。",
    "Skills：按 ResumeData.skills 分组输出，标题可为开发工具、工程技能、做事风格等中文小标题。",
    "Contact：页脚三列布局，左侧姓名与年份，中间邮箱，右侧电话；如果缺字段则自然留空或显示已有链接。",
  ],
  contentContract: [
    "只能使用 ResumeData 中已有事实；严禁编造学校、公司、项目、奖项、指标、链接或技术栈。",
    "可以压缩和重写表达，但不得改变事实含义，不得凭空扩大影响力。",
    "项目描述应保留技术链路和个人贡献，不要压缩到只剩泛泛的网页文案。",
    "projectCards.bodyParagraphs 可以重写项目正文，但必须来自 ResumeData 已有经历、项目、highlights 或 rawText，并保持短段落。",
    "projectCards.bodyParagraphs 不允许出现省略号、截断痕迹或第一人称表达，例如“我负责”“我主导”“我参与”。",
    "内容为空时隐藏对应 section，不显示 Lorem ipsum、Coming soon、示例项目等占位文案。",
    "如果用户要求突出某个项目，只能在已有 projects 或 experiences 中选择和排序。",
    "当实习经历比个人项目更贴近求职定位时，优先用 featuredProjectRefs 选择 experience:*，不要凭空改写为不存在的项目。",
  ],
  aiEditableScope: [
    "可以调整 Hero 定位文案、项目排序、项目详略、技能分组顺序和经历是否出现。",
    "可以根据用户指令让页面更偏 AI 应用开发、Agent 工程、产品工程或 AI 产品表达。",
    "不能改动视觉骨架、CSS contract、body marker class 和 section grammar。",
    "不能让 LLM 直接生成整页 HTML；LLM 只应输出内容编排 JSON，再由固定 renderer 生成页面。",
  ],
  hardRules: [
    "最终页面必须由固定 renderer 生成，不允许 LLM 临场写完整 HTML。",
    "禁止 script、onclick、onerror、javascript:、外部 CSS、外部 JS。",
    "禁止把模板名、内部规则、Prompt、ResumeData 字样显示在页面正文中。",
    "禁止额外添加统计卡、能力徽章、渐变背景、玻璃拟态卡片或营销 CTA。",
    "必须包含姓名、至少一个项目或经历模块，以及可用联系方式中的至少一种。",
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
