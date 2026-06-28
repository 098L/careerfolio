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
  label: "极简",
  description: "突出项目经历、个人贡献和结果证据的求职展示页模板。",
  identity:
    "Project Pro HTML Template Package：极简灰底项目作品集。它应该像成熟产品经理、AI 产品实习生或项目型候选人的个人网站，而不是简历表格、学生社团介绍或通用落地页。",
  suitableFor: [
    "有 2 个以上项目、实习、科研或产品 Demo 的校招生",
    "希望面试官先看到项目贡献、方法和结果的人",
    "AI 产品、产品经理、运营、数据、研究、技术等项目驱动型求职方向",
  ],
  visualDna: [
    "整体使用 #f3f3f3 浅灰纸面，文字 #181717，辅助文字 #606060，链接/身份点缀 #2429af。",
    "页面最大宽度 1120px，桌面端居中，留白充足；不要做满屏 SaaS 卡片，也不要做简历表格。",
    "Hero 使用左侧大字号问候和姓名，右侧为候选人定位与一段浓缩介绍，语气成熟克制。",
    "项目模块是模板核心：每个重点项目是横向项目行，左侧文字，右侧大图，行与行之间用 1px #606060 分隔。",
    "项目区必须从 Hero 后直接开始，不要额外加 section 标题、标签栏、统计卡片、项目卡片容器或大片顶部留白。",
    "经历、教育、技能都是证明模块，视觉层级低于项目；它们应帮助解释候选人能力，而不是抢主角。",
    "所有 UI 细节保持极简：细线、少量下划线、无多彩渐变、无大圆角玻璃卡、无漂浮装饰。",
  ],
  cssContract: [
    "CSS 必须内联在 head 的 style 标签里；不引用外部 CSS、JS、字体服务或 Tailwind CDN。",
    "可使用系统字体栈：-apple-system, BlinkMacSystemFont, Segoe UI, PingFang SC, Microsoft YaHei, sans-serif。",
    "保留这些语义类名，方便后续编辑器识别：hero, hero-title, hero-copy, projects, project-row, project-title, project-copy, project-image, experience, skills, contact。",
    "图片使用 object-fit: cover；项目图最小高度约 320-380px；缺少图片时使用模板内的 Unsplash 占位图。",
    "项目行布局需接近原 React 极简模板：projects 最大宽度 1120px；project-row 桌面端 grid-template-columns: 340px 1fr；project-copy 段落 18px、line-height 1.25；project-image min-height 360px。",
    "移动端允许从双栏变单栏，但不要改变模板风格，不要把页面改成卡片瀑布流。",
  ],
  sectionGrammar: [
    "必须输出完整 HTML：doctype、html lang=zh-CN、head、meta charset、viewport、title、style、body。",
    "顶部导航只放锚点：项目、经历、技能、联系。移动端可以隐藏导航。",
    "Hero：姓名必须显著；headline 与 summary 需要合成一段面试官愿意看的介绍，不要机械拼字段。",
    "Projects：优先展示 2-3 个代表项目。实习项目也是项目，实习项目比个人项目更优先；如果 experiences 中包含实习/工作中完成的产品、研究、运营、数据、技术任务，应先作为项目证据展示，再展示个人项目。",
    "每个项目需包含标题、时间/组织信息、候选人动作、结果或证据；不要把原始简历整段堆上去。",
    "Experience/Education：只保留能支持求职定位的经历和教育信息；内容少时可以合并为“经历证据”。工作经历区只保留 1-2 句话，作为项目证据的补充，不要把全部 highlights 堆进工作经历区。",
    "Skills：按 ResumeData 的技能分组输出，必要时可重新排序，但不能发明技能。",
    "Contact：必须包含可用联系方式，来自 email、phone 或 links。",
  ],
  contentContract: [
    "只能使用 ResumeData 中已有事实；严禁编造学校、公司、项目、奖项、指标、链接、技术栈。",
    "可以对 summary、highlights、rawText 做展示页语气的压缩和重写，但不得改变事实含义。",
    "项目描述要从“背景/问题 -> 我的动作 -> 结果/产出”组织，缺字段时自然跳过，不写占位文案。",
    "当实习经历和个人项目都可用时，先把实习经历中最像项目的工作提炼为项目行；工作经历区只用简短概括承接，不重复项目区全部细节。",
    "如果用户要求突出某个项目，只能在已有 projects 中选择和强化。",
    "如果简历内容偏学生气，可以改表达方式，但不能凭空提升职位、结果或影响力。",
  ],
  aiEditableScope: [
    "可以调整项目排序、模块详略、Hero 文案、项目叙事角度、经历是否作为证明模块出现。",
    "可以根据用户指令让页面更像产品经理作品集、AI 产品作品集、项目案例页或求职个人站。",
    "可以在 previousHtml 基础上局部改写，但必须保持 Project Pro 的视觉 DNA 和 CSS contract。",
  ],
  hardRules: [
    "输出只能是完整 HTML 字符串，不要 Markdown 代码块，不要解释。",
    "禁止 script、onclick、onerror、javascript:、外部 CSS、外部 JS。",
    "禁止把模板名、内部规则、Prompt、ResumeData 字样显示在页面正文中。",
    "禁止输出“Coming soon”“Lorem ipsum”“示例项目”等占位内容。",
    "禁止额外添加项目标签、能力徽章、数字统计卡、渐变背景、玻璃拟态卡片或营销落地页式 CTA。",
    "必须包含姓名、联系方式，以及至少一个项目或经历模块。",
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
