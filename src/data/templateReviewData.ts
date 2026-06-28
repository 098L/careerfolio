import type { ResumeData, SiteTemplateId } from "@/types/resume";

export const projectProReviewData: ResumeData = {
  profile: {
    name: "Ella",
    headline: "我是一名计算机专业学生，正在寻找 AI 应用开发、产品工程或前端开发相关实习机会。",
    summary: "",
    location: "南京",
    email: "ella@example.com",
    links: [
      { label: "GitHub", url: "https://github.com/example" },
      { label: "作品集", url: "https://example.com/portfolio" },
    ],
  },
  education: [
    {
      school: "东南大学",
      degree: "本科",
      major: "计算机科学与技术",
      startDate: "2022.09",
      endDate: "2026.06",
      highlights: ["主修课程：数据结构、数据库系统、Web 开发、人机交互。", "长期关注 AI 应用开发、前端工程和以用户场景为中心的产品设计。"],
    },
  ],
  experiences: [
    {
      company: "星云智能科技有限公司",
      role: "AI 应用开发实习生",
      startDate: "2025.03",
      endDate: "2025.06",
      summary: "参与企业知识库问答产品的前端开发、接口联调和测试反馈整理，协助优化问答结果展示体验。",
      highlights: [],
    },
  ],
  projects: [
    {
      title: "论文阅读 Agent",
      organization: "个人项目",
      location: "上海",
      period: "2025.03 - 2025.06",
      summary: "针对学生阅读论文时检索资料分散、重点提取耗时、读后难以复盘的问题，设计并开发一款论文阅读辅助 Agent。\n负责从论文上传、内容解析、摘要生成到追问复盘的完整流程设计，并使用 React、FastAPI 和大模型 API 搭建可运行原型。",
      result: "项目支持论文摘要、关键概念提取和基于论文内容的问答复盘，帮助用户降低首次阅读论文的理解成本。",
      tags: ["React", "FastAPI", "大模型 API"],
    },
    {
      title: "校园知识库问答助手",
      organization: "个人项目",
      location: "南京",
      period: "2025.01 - 2025.04",
      summary: "针对校园通知、课程资料和办事流程分散在不同平台的问题，设计并开发一套面向学生的知识库问答系统。\n负责核心问答链路搭建，包括文档上传、文本切分、向量检索、答案生成和来源引用展示，提升回答的可追溯性。",
      result: "项目使用 300+ 份校园文档进行测试，能够回答常见课程安排、办事流程和活动通知类问题，减少用户反复搜索资料的时间。",
      tags: ["RAG", "向量检索", "来源引用"],
    },
    {
      title: "专注计时与学习复盘工具",
      organization: "个人项目",
      location: "南京",
      period: "2024.09 - 2024.12",
      summary: "针对学生自习时任务计划分散、专注过程不可记录、复盘缺少依据的问题，设计并开发一款轻量级学习管理工具。\n负责完成任务创建、专注计时、学习记录、周度复盘和数据可视化等核心功能，并设计简洁的 Dashboard 展示学习进展。",
      result: "项目帮助我完整实践了从需求拆解、页面设计、前端开发到数据存储的端到端产品开发流程。",
      tags: ["Dashboard", "数据可视化", "学习复盘"],
    },
  ],
  works: [
    {
      title: "AI 应用项目作品集",
      type: "项目作品集",
      summary: "整理论文阅读 Agent、校园知识库问答助手和学习复盘工具的项目说明、原型截图与技术实现记录。",
      link: "https://example.com/work",
      tags: ["AI 应用", "前端开发"],
    },
  ],
  skills: [
    { category: "Main Software", items: ["VS Code、GitHub、Figma、Notion、Postman、Vercel、Supabase、ChatGPT、Claude"] },
    { category: "Main Skills", items: ["React、TypeScript、Next.js、Python、FastAPI、SQL、RAG、Prompt Engineering、API 接入、前端开发"] },
    { category: "做事风格", items: ["做事注重清晰度、可用性和快速迭代；习惯先把模糊想法转化为可运行原型，再通过真实反馈持续优化细节。"] },
  ],
  traits: [
    {
      title: "把想法做成原型",
      description: "习惯先搭出可运行版本，再通过真实反馈判断方向是否成立。",
      evidence: "在论文阅读 Agent 和校园知识库问答助手中，均完成从需求拆解到可运行原型的闭环。",
    },
    {
      title: "关注可用性",
      description: "在技术实现之外，会持续关注信息展示是否清晰、功能路径是否容易理解。",
      evidence: "实习期间参与优化企业知识库问答产品的结果展示体验。",
    },
  ],
};

export const generalTemplateReviewData: ResumeData = {
  profile: {
    name: "陈予安",
    headline: "我正在寻找产品运营、用户研究或内容策划相关实习机会。",
    summary: "我关注真实用户场景，擅长把调研观察、活动复盘和内容策略整理成清晰的成长故事。",
    location: "杭州",
    email: "yuan.chen@example.com",
    links: [
      { label: "作品集", url: "https://example.com/portfolio" },
      { label: "项目记录", url: "https://example.com/worklog" },
    ],
  },
  education: [
    {
      school: "浙江大学",
      degree: "本科",
      major: "新闻传播学",
      startDate: "2022.09",
      endDate: "2026.06",
      highlights: ["主修课程：用户研究方法、数据新闻、传播效果评估、品牌内容策划。", "长期参与校园内容产品和社群活动项目。"],
    },
  ],
  experiences: [
    {
      company: "青禾内容实验室",
      department: "用户增长组",
      role: "产品运营实习生",
      startDate: "2025.04",
      endDate: "2025.07",
      summary: "参与学习类内容产品的用户反馈整理、活动页文案优化和数据复盘，协助团队提升新用户首周留存。",
      highlights: ["整理 120+ 条用户访谈和反馈。", "输出 4 份活动复盘和 2 版文案优化建议。"],
    },
  ],
  projects: [
    {
      title: "学习社群新手引导优化",
      organization: "青禾内容实验室",
      location: "杭州",
      period: "2025.05 - 2025.07",
      summary: "围绕新用户进入社群后不知道如何开始学习的问题，梳理欢迎流程、任务提示和内容推荐路径。",
      result: "产出新手引导文案和任务卡片方案，帮助团队减少重复答疑成本。",
      tags: ["用户增长", "社群运营", "文案优化"],
    },
    {
      title: "校园职业探索栏目",
      organization: "校园媒体中心",
      location: "杭州",
      period: "2024.10 - 2025.01",
      summary: "策划面向低年级学生的职业探索内容栏目，完成选题规划、采访提纲、推文编辑和数据复盘。",
      result: "栏目累计发布 8 期，沉淀了采访模板和选题库。",
      tags: ["内容策划", "采访", "复盘"],
    },
  ],
  works: [
    {
      title: "职业探索栏目作品集",
      type: "内容作品",
      summary: "收录职业访谈、活动复盘和内容策划方案。",
      link: "https://example.com/work",
      tags: ["内容策划", "用户洞察"],
    },
    {
      title: "学习社群引导方案",
      type: "运营方案",
      summary: "包含用户路径梳理、新手任务卡和触达文案。",
      link: "https://example.com/community",
      tags: ["社群运营", "增长"],
    },
  ],
  skills: [
    { category: "Main Software", items: ["Figma、Notion、飞书、Excel、Canva、问卷星、ChatGPT"] },
    { category: "Main Skills", items: ["用户访谈、内容策划、活动复盘、社群运营、数据整理、文案表达"] },
    { category: "做事风格", items: ["做事细致稳定，重视用户反馈和复盘沉淀；习惯把模糊需求拆成清晰流程和可执行清单。"] },
  ],
  traits: [
    {
      title: "能把观察变成行动",
      description: "面对零散反馈时，会先归类问题，再转化为具体优化动作。",
      evidence: "在学习社群项目中，把用户困惑整理为新手引导流程和任务卡片。",
    },
    {
      title: "表达清晰稳定",
      description: "能够把复杂信息整理成结构化文案、复盘报告和可复用模板。",
      evidence: "在校园职业探索栏目中沉淀采访提纲、选题库和发布流程。",
    },
  ],
};

export const templateReviewData = projectProReviewData;

export function getTemplateReviewData(templateId: SiteTemplateId) {
  if (templateId === "project-pro") {
    return projectProReviewData;
  }

  return generalTemplateReviewData;
}
