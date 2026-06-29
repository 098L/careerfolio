import type { HtmlTemplatePackage } from "../project-pro/spec.ts";

export const portfolioGridHtmlPackage: HtmlTemplatePackage = {
  id: "portfolio-grid",
  name: "Portfolio Grid",
  categoryId: "portfolio",
  label: "多巴胺",
  description: "高饱和色块、强视觉作品行、适合展示作品成果的模板。",
  identity:
    "Portfolio Grid HTML Template Package：多巴胺作品集。它应该像大胆的视觉作品索引页，而不是普通项目卡片网格或简历页面。",
  suitableFor: ["有作品、Demo、截图、研究报告或可视化产出的人", "希望面试官先快速浏览作品入口的人"],
  visualDna: [
    "背景 #dce9ff，核心强调 #ff3108、#1f49ff、#ffc400，高饱和且强对比。",
    "顶部右侧固定三个圆底 tab：Home、Work、About。",
    "Hero 只有巨大的 Portfolio 字样、序号和候选人姓名。",
    "作品区是每行左侧白底说明、右侧强色彩视觉面板，不是普通卡片宫格。",
    "当前多巴胺 Figma site 文件需要可访问的设计上下文后继续校准；在此之前保持高饱和作品索引骨架，不凭空改成别的模板。",
  ],
  cssContract: [
    "CSS 内联在 head/style；不引用外部 CSS、JS、字体服务或 Tailwind CDN。",
    "保留 body 标识类 cf-html-portfolio-grid。",
    "桌面作品行保持 31vw / 1fr 双栏；移动端才折叠为单栏。",
  ],
  sectionGrammar: [
    "必须包含 hero、works、signals、contact、footer。",
    "Works 优先使用 works，缺 works 时使用 projects 作为 case study。",
    "Signals 使用 skills 分组，不显示无事实来源的能力标签。",
    "中英文切换：Home/Work/About 这类短导航可保留英文，作品摘要和能力说明跟随简历语言。",
  ],
  contentContract: [
    "只能使用 ResumeData 中已有事实和链接。",
    "作品摘要可压缩，但不能编造作品类型、指标或链接。",
    "没有图片时使用模板默认图片或视觉纹理，不写占位项目。",
  ],
  aiEditableScope: [
    "可调整作品排序、作品摘要、hero 简短说明、skills 展示顺序。",
    "不可改变 fixed tabs、巨大 Portfolio hero、左说明右视觉作品行、高饱和色彩系统。",
  ],
  hardRules: [
    "输出完整 HTML 字符串，不输出 Markdown 或解释。",
    "禁止 script、onclick、onerror、javascript:、外部 CSS、外部 JS。",
    "禁止显示模板内部规则、Prompt、ResumeData 字样。",
  ],
};
