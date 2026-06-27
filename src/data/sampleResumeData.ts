import type { ResumeData } from "@/types/resume";

export const sampleResumeData: ResumeData = {
  profile: {
    name: "Zara Zhang",
    headline: "AI 产品实习生",
    summary:
      "我关注 AI 工具如何帮助普通学生更清楚地表达经历。过去的项目集中在用户研究、信息结构、Prompt chain 和 badcase 分析，希望把复杂经历转化为面试官容易理解的展示路径。",
    location: "Shanghai",
    email: "zara@example.com",
    avatarUrl:
      "https://images.unsplash.com/photo-1520813792240-56fc4a3765a7?auto=format&fit=crop&w=900&q=80",
    links: [
      { label: "GitHub", url: "https://github.com/zara" },
      { label: "Portfolio", url: "https://zara.example.com" },
      { label: "LinkedIn", url: "https://linkedin.com/in/zara" },
    ],
  },
  education: [
    {
      school: "Fudan University",
      degree: "Bachelor",
      major: "Information Management",
      startDate: "2021",
      endDate: "2025",
      highlights: ["AI product research", "human-computer interaction"],
    },
  ],
  experiences: [
    {
      company: "Campus Innovation Lab",
      role: "Product Research Intern",
      startDate: "2023",
      endDate: "2024",
      summary: "围绕校招生求职表达做用户访谈和竞品拆解。",
      highlights: ["访谈 18 位校招生，整理求职展示痛点。", "输出求职展示页信息架构草案。"],
    },
    {
      company: "AI Study Group",
      role: "Project Lead",
      startDate: "2024",
      endDate: "Present",
      summary: "把简历解析、模板推荐和展示页生成拆成可验证的产品链路。",
      highlights: ["设计 ResumeData 数据结构。", "为 AI 解析结果设计兜底和修正机制。"],
    },
  ],
  projects: [
    {
      title: "AI 求职展示页生成器",
      period: "2026",
      summary: "把简历内容转化为可展示、可编辑、可切换模板的个人主页。",
      result: "完成一条从 ResumeData 到 Growth Story 模板渲染的 MVP 闭环。",
      tags: ["ResumeData", "Template", "AI Product"],
      imageUrl:
        "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
    },
    {
      title: "简历结构化研究",
      period: "2025",
      summary: "拆解校招简历中的项目、作品、技能和个人特质，形成展示资产分类。",
      result: "沉淀 project / trait / portfolio 三种展示路径。",
      tags: ["Research", "Evaluation"],
      imageUrl:
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    },
    {
      title: "作品集模板调研",
      period: "2025",
      summary: "比较 Figma Community 与开源模板的视觉结构，筛选适合求职展示的模板方向。",
      result: "确定 Project Pro、Growth Story、Portfolio Grid 三个首发方向。",
      tags: ["Figma", "Portfolio"],
    },
  ],
  works: [],
  skills: [
    { category: "Product", items: ["User research", "Information architecture", "Badcase analysis"] },
    { category: "AI", items: ["Prompt chain", "LLM-as-a-judge", "Fallback design"] },
    { category: "Tools", items: ["Figma", "Notion", "Cursor"] },
  ],
  traits: [
    {
      title: "结构化表达",
      description: "能把分散经历整理成清晰的信息层级。",
      evidence: "将求职展示页拆成项目、作品、特质三种表达路径。",
    },
    {
      title: "AI 产品判断",
      description: "关注模型输出如何被评估、修正和解释。",
      evidence: "为简历解析设计 fallback、推荐理由和 badcase 记录。",
    },
    {
      title: "快速原型能力",
      description: "能把想法拆成可演示、可验证的小闭环。",
      evidence: "先完成 Growth Story 单模板闭环，再扩展模板库。",
    },
  ],
};
