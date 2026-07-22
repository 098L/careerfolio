import type { ResumeData, SiteTemplateId } from "@/types/resume";
import type { ChatMessage } from "./types.ts";
import { growthStoryHtmlPackage } from "./growth-story/spec.ts";
import { growthWarmHtmlPackage } from "./growth-warm/spec.ts";
import { portfolioGridHtmlPackage } from "./portfolio-grid/spec.ts";
import { projectProHtmlPackage, summarizeResumeForPrompt } from "./project-pro/spec.ts";
import type { HtmlTemplatePackage } from "./project-pro/spec.ts";

export type HtmlTemplatePromptOptions = {
  instruction?: string;
  previousHtml?: string;
};

const packageSpecs: Record<SiteTemplateId, HtmlTemplatePackage> = {
  "project-pro": projectProHtmlPackage,
  "growth-story": growthStoryHtmlPackage,
  "growth-warm": growthWarmHtmlPackage,
  "portfolio-grid": portfolioGridHtmlPackage,
};

export function buildHtmlTemplateMessages(
  data: ResumeData,
  templateId: SiteTemplateId,
  options: HtmlTemplatePromptOptions = {},
): ChatMessage[] {
  const spec = packageSpecs[templateId];

  if (templateId === "project-pro" && !options.instruction?.trim() && !options.previousHtml?.trim()) {
    return buildProjectProCompactMessages(data, spec);
  }

  return [
    {
      role: "system",
      content: [
        "你是一个求职展示页内容编排助手，只输出 JSON object。",
        "你必须严格遵守用户选择的模板包，不要自由改版。",
        "你的目标是决定内容排序、摘要和重点；最终 HTML 会由固定模板 renderer 生成。",
        formatTemplatePackage(spec),
      ].join("\n\n"),
    },
    {
      role: "user",
      content: buildUserPrompt(data, spec, options),
    },
  ];
}

export function buildProjectProFirstRenderSplitMessages(data: ResumeData) {
  const material = summarizeProjectProResumeForPrompt(data);
  const selectedProjectCandidates = material.projectCandidates.slice(0, 2);
  const selectedProjectRefs = selectedProjectCandidates.map((item) => item.ref);
  const heroProjectHints = selectedProjectCandidates.map((item) => ({
    ref: item.ref,
    titleHint: item.titleHint,
    company: "company" in item ? item.company : item.organization,
    role: item.role,
  }));
  const selectedMaterial = {
    profile: material.profile,
    education: material.education,
    projectCandidates: selectedProjectCandidates,
    skills: material.skills,
  };

  return {
    selectedProjectRefs,
    heroMessages: [
      {
        role: "system",
        content: [
          "你是 Project Pro compact composition contract / hero-only。",
          "只输出 JSON object；不要输出 HTML、Markdown、CSS 或解释。",
          "固定 renderer 会负责页面结构、样式、安全和响应式；你只负责 Hero 短文案。",
        ].join("\n"),
      },
      {
        role: "user",
        content: [
          `输入材料：\n${JSON.stringify({
            profile: material.profile,
            education: material.education,
            projectHints: heroProjectHints,
            skills: material.skills,
          }, null, 2)}`,
          [
            "输出 JSON: {\"heroHeadline\":\"\",\"heroIntro\":\"\"}",
            "heroIntro 写 2 句话，55-85 字。",
            "第一句说明背景和求职方向，第二句说明代表性实践。",
            "学生/实习生不要写成正式岗位；避免“本人”“熟练掌握”“具备较强”等简历套话。",
            "所有内容必须来自输入材料，不得编造事实。",
          ].join("\n"),
        ].join("\n\n"),
      },
    ] satisfies ChatMessage[],
    projectMessages: [
      {
        role: "system",
        content: [
          "你是 Project Pro compact composition contract / project-cards-only。",
          "只输出 JSON object；不要输出 HTML、Markdown、CSS 或解释。",
          "固定 renderer 会负责页面结构、样式、安全和响应式；你只负责项目卡短文案。",
        ].join("\n"),
      },
      {
        role: "user",
        content: [
          `输入材料：\n${JSON.stringify(selectedMaterial, null, 2)}`,
          [
            `固定展示项目 refs：${selectedProjectRefs.join(", ")}`,
            '- 输出 JSON: {"featuredProjectRefs":[],"projectCards":[{"ref":"","title":"","metaMain":"","techStack":"","bodyParagraphs":["",""]}]}',
            "- featuredProjectRefs 必须等于固定展示项目 refs。",
            "- 每个 projectCards.ref 必须来自固定展示项目 refs。",
            "- 对 experience:* 项目卡，title 提炼为具体项目名，metaMain 写时间，techStack 写公司 - 岗位。",
            "- 每个项目 bodyParagraphs 写 2 段，每段 1 句话，总字数 80-130 字；单段不超过 60 字。",
            "- 第一段说明项目背景、目标和方案；第二段说明关键动作、方法、协作或结果。",
            "- 必须语义压缩，不要复制长段 rawText，不要出现省略号或截断痕迹。",
            "- 不使用第一人称，例如“我负责”“我主导”“我参与”。",
            "- 所有内容必须来自输入材料，不得编造事实。",
          ].join("\n"),
        ].join("\n\n"),
      },
    ] satisfies ChatMessage[],
  };
}

function buildProjectProCompactMessages(data: ResumeData, spec: HtmlTemplatePackage): ChatMessage[] {
  return [
    {
      role: "system",
      content: [
        "你是 Project Pro compact composition contract。",
        "只输出 JSON object；不要输出 HTML、Markdown、CSS 或解释。",
        "固定 renderer 会负责页面结构、样式、安全和响应式；你只负责内容选择、排序和短文案压缩。",
      ].join("\n"),
    },
    {
      role: "user",
      content: buildProjectProCompactUserPrompt(data, spec),
    },
  ];
}

function buildProjectProCompactUserPrompt(data: ResumeData, spec: HtmlTemplatePackage) {
  return [
    `用户选择模板：${spec.label}。`,
    `输入材料：\n${JSON.stringify(summarizeProjectProResumeForPrompt(data), null, 2)}`,
    [
      "输出要求：",
      '- JSON shape: {"heroHeadline":"","heroIntro":"","featuredProjectRefs":[],"projectCards":[{"ref":"experience:0","title":"","metaMain":"","techStack":"","bodyParagraphs":["",""]}],"warnings":[]}',
      "- hero_intro_generator：heroIntro 写 2 句话，55-85 字；第一句说明背景和求职方向，第二句说明代表性实践。",
      "- hero_intro_generator：学生/实习生不要写成正式岗位；避免“本人”“熟练掌握”“具备较强”等简历套话。",
      "- featuredProjectRefs：优先考虑实习经历作为项目证据，再补充个人项目；只能使用输入材料里的 ref。",
      "- project_copy_compressor：每个 projectCards.bodyParagraphs 写 2 段，每段 1 句话，总字数 90-130 字。",
      "- project_copy_compressor：第一段说明项目背景、目标和方案；第二段说明关键动作、方法、协作或结果。",
      "- project_copy_compressor：必须语义压缩，不要复制长段 rawText，不要出现省略号或截断痕迹。",
      "- project_copy_compressor：不使用第一人称，例如“我负责”“我主导”“我参与”。",
      "- 对 experience:* 项目卡，title 提炼为具体项目名，metaMain 写时间，techStack 写公司 - 岗位。",
      "- 所有内容必须来自输入材料，不得编造学校、公司、指标、技术栈、链接或成果。",
    ].join("\n"),
  ].join("\n\n");
}

export function buildHtmlTemplateRepairMessages(
  data: ResumeData,
  templateId: SiteTemplateId,
  previousComposition: unknown,
  errors: string[],
  options: HtmlTemplatePromptOptions = {},
): ChatMessage[] {
  const spec = packageSpecs[templateId];

  return [
    {
      role: "system",
      content: [
        "你是一个求职展示页模板内容适配修复器，只输出 JSON object。",
        "你不能生成 HTML、Markdown、CSS 或解释。",
        "你要修复已有 composition JSON 中不符合模板内容密度的字段，最终 HTML 会由固定 renderer 生成。",
        formatTemplatePackage(spec),
      ].join("\n\n"),
    },
    {
      role: "user",
      content: [
        `用户选择的模板：${spec.name} / ${spec.label}`,
        `ResumeData JSON:\n${JSON.stringify(summarizeResumeForPrompt(data), null, 2)}`,
        `上一版 composition JSON:\n${JSON.stringify(previousComposition, null, 2)}`,
        `内容适配校验失败原因：\n${errors.map((error) => `- ${error}`).join("\n")}`,
        options.instruction?.trim() ? `用户修改指令：${options.instruction.trim()}` : "",
        [
          "请只输出修复后的 JSON object，保持同一 JSON shape。",
          ...projectProAdapterRules(spec),
          "不要删除有效字段；只修复不合格的 heroIntro/about 和 projectCards.bodyParagraphs。",
          "不得编造 ResumeData 中不存在的学校、公司、项目、指标、链接或技术栈。",
        ].filter(Boolean).join("\n"),
      ].filter(Boolean).join("\n\n"),
    },
  ];
}

function buildUserPrompt(data: ResumeData, spec: HtmlTemplatePackage, options: HtmlTemplatePromptOptions) {
  const parts = [
    `用户已在模板选择页选择 ${spec.name} / ${spec.label} 模板。请基于模板包规则输出内容编排 JSON。`,
    `Hero 文案适配输入：\n${JSON.stringify(adaptHeroIntroForTemplate(data, spec.id as SiteTemplateId), null, 2)}`,
    `ResumeData JSON:\n${JSON.stringify(summarizeResumeForPrompt(data), null, 2)}`,
  ];

  if (options.previousHtml) {
    parts.push(`当前 HTML（请在它的基础上局部修改，保持其他内容稳定）：\n${options.previousHtml}`);
  }

  if (options.instruction?.trim()) {
    parts.push(`用户修改指令：${options.instruction.trim()}`);
  }

  parts.push(
    [
      "输出要求：",
      "- 只输出 JSON object，不输出 Markdown、HTML、CSS 或解释。",
      '- JSON shape: {"heroKicker":"","heroHeadline":"","heroIntro":"","heroSubline":"","about":"","growthPath":[{"period":"","title":"","description":""}],"featuredProjectTitles":[],"featuredProjectRefs":[],"selectedProjectTitles":[],"selectedWorkTitles":[],"projectCards":[{"ref":"project:0","title":"","metaMain":"","techStack":"","bodyParagraphs":["",""]}],"traitCards":[{"title":"","description":"","evidence":""}],"contactNote":"","timelineOrder":[],"warnings":[]}',
      "- featuredProjectTitles 只能从 ResumeData projects.title 中选择。",
      "- featuredProjectRefs 用于指定项目区排序，只能使用 project:0 / project:1 / experience:0 / experience:1 这类 id。",
      "- 如果模板规则要求把实习经历作为项目证据优先展示，请使用 featuredProjectRefs，而不是编造项目标题。",
      "- projectCards 用于重写项目区展示内容；ref 必须来自 featuredProjectRefs 或现有 project/experience 索引。",
      "- 对 experience:* 项目卡，title 应提炼为具体项目名，不要只写公司/岗位；metaMain 写时间；techStack 写公司 - 岗位。",
      ...projectProAdapterRules(spec),
      "- timelineOrder 只能使用 education:0 / experience:0 这类 id。",
      "- growthPath、traitCards、contactNote 仅在模板包规则要求成长叙事时使用；所有内容必须来自 ResumeData。",
      "- selectedProjectTitles 只能从 ResumeData projects.title 中选择；selectedWorkTitles 只能从 ResumeData works.title 中选择。",
      `- 内容编排必须保持 ${spec.name} 的视觉 DNA 和 CSS contract，不能提出视觉改版。`,
    ].join("\n"),
  );

  return parts.join("\n\n");
}

function formatTemplatePackage(spec: HtmlTemplatePackage) {
  return [
    `# ${spec.name} HTML Template Package`,
    `模板名称：${spec.name} / ${spec.label}`,
    `定位：${spec.identity}`,
    `描述：${spec.description}`,
    formatList("适合人群", spec.suitableFor),
    formatList("Visual DNA", spec.visualDna),
    formatList("CSS Contract", spec.cssContract),
    formatList("Section Grammar", spec.sectionGrammar),
    formatList("Content Contract", spec.contentContract),
    formatList("AI Editable Scope", spec.aiEditableScope),
    formatList("Hard Rules", spec.hardRules),
  ].join("\n\n");
}

function formatList(title: string, items: string[]) {
  return [`## ${title}`, ...items.map((item) => `- ${item}`)].join("\n");
}

export function adaptHeroIntroForTemplate(data: ResumeData, templateId: SiteTemplateId) {
  if (templateId !== "project-pro") {
    return {
      name: data.profile.name,
      headline: data.profile.headline,
      summary: data.profile.summary,
    };
  }

  const currentEducation = data.education.find((item) => /至今|present|now/i.test(item.endDate || "")) || data.education[0];
  const education = currentEducation
    ? [currentEducation.major, currentEducation.degree].filter(Boolean).join(" / ")
    : "";
  const currentStatus = currentEducation ? `${currentEducation.degree || "学生"}在读 / 校招求职学生` : "求职候选人";
  const targetRole = normalizeTargetRole(data.profile.headline);
  const strongestExperiences = [
    ...data.experiences.map((item) => [item.company, item.role, item.summary || item.highlights?.[0]].filter(Boolean).join(" / ")),
    ...data.projects.map((item) => item.title),
  ].filter(Boolean).slice(0, 4);
  const coreAbilities = collectCoreAbilities(data).slice(0, 6);

  return {
    name: data.profile.name,
    education,
    current_status: currentStatus,
    target_role: targetRole,
    strongest_experiences: strongestExperiences,
    core_abilities: coreAbilities,
    preferred_tone: "克制、自然、清晰、有个人作品集首页气质",
  };
}

function summarizeProjectProResumeForPrompt(data: ResumeData) {
  return {
    profile: {
      name: data.profile.name,
      headline: data.profile.headline,
      summary: limitPromptText(data.profile.summary, 180),
      email: data.profile.email,
      phone: data.profile.phone,
      links: data.profile.links?.slice(0, 3),
    },
    education: data.education.slice(0, 2).map((item) => ({
      school: item.school,
      degree: item.degree,
      major: item.major,
      startDate: item.startDate,
      endDate: item.endDate,
      highlights: (item.highlights || []).slice(0, 2).map((highlight) => limitPromptText(highlight, 140)),
    })),
    projectCandidates: [
      ...data.experiences.map((item, index) => ({
        ref: `experience:${index}`,
        sourceType: "experience",
        titleHint: firstUsefulText([item.summary, item.highlights?.[0], compactInline([item.company, item.role])]),
        company: item.company,
        role: item.role,
        period: compactInline([item.startDate, item.endDate]).replace(/\s*\/\s*/g, " - "),
        facts: compactProjectFacts([
          item.summary,
          ...(item.highlights || []),
          item.rawText,
        ]),
      })),
      ...data.projects.map((item, index) => ({
        ref: `project:${index}`,
        sourceType: "project",
        titleHint: item.title,
        organization: item.organization,
        role: item.role,
        period: item.period,
        tags: item.tags?.slice(0, 6),
        facts: compactProjectFacts([
          item.summary,
          item.problem,
          ...(item.actions || []),
          item.result,
          ...(item.highlights || []),
          item.rawText,
        ]),
      })),
    ].filter((item) => item.titleHint || item.facts.length).slice(0, 5),
    skills: data.skills.slice(0, 4).map((group) => ({
      category: group.category,
      items: group.items.slice(0, 10),
    })),
  };
}

function compactProjectFacts(values: Array<string | undefined>) {
  const seen = new Set<string>();
  const facts: string[] = [];

  for (const value of values) {
    for (const segment of splitFactSegments(value)) {
      const normalized = segment.replace(/\s+/g, " ").trim();
      if (!normalized || seen.has(normalized)) continue;
      seen.add(normalized);
      facts.push(limitPromptText(normalized, 180));
      if (facts.length >= 8) return facts;
    }
  }

  return facts;
}

function splitFactSegments(value?: string) {
  if (!value) return [];
  return value
    .replace(/\r/g, "\n")
    .split(/\n+|(?<=[。！？.!?；;])\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function firstUsefulText(values: Array<string | undefined>) {
  return values.map((item) => item?.trim()).find(Boolean) || "";
}

function compactInline(parts: Array<string | undefined>) {
  return parts.map((part) => part?.trim()).filter(Boolean).join(" / ");
}

function limitPromptText(value = "", maxChars: number) {
  const normalized = value.replace(/\s+/g, " ").trim();
  return Array.from(normalized).slice(0, maxChars).join("");
}

function projectProAdapterRules(spec: HtmlTemplatePackage) {
  if (spec.id !== "project-pro") return [
    "- bodyParagraphs 写短项目叙事，避免直接粘贴 rawText 长段落；只能基于 ResumeData，不得编造。",
  ];

  return [
    ...projectProHeroCopyRules(),
    "- project_copy_compressor：projectCards[].bodyParagraphs 必须生成 2 段正文，每段 1 句话，总字数 90-130 字。",
    "- project_copy_compressor 第一段说明项目背景、目标和方案；第二段说明关键动作、技术/方法或结果。",
    "- project_copy_compressor 不允许出现“……”或“...”等省略号，不允许任何截断痕迹。",
    "- project_copy_compressor 不使用第一人称，例如“我负责”“我主导”“我参与”；改写为项目说明式表达。",
    "- project_copy_compressor 优先使用“基于/采用/围绕/构建/设计/实现/优化/验证”等表达，保留原始信息里的 1-2 个关键结果数据。",
    "- 不要把原始简历长段落直接塞进 bodyParagraphs；必须语义压缩，而不是 substring 截断。",
  ];
}

function projectProHeroCopyRules() {
  return [
    "- hero_intro_generator：你是求职个人网站的 Hero 文案生成器，负责为极简作品集模板生成首页简介。",
    "- hero_intro_generator 文案目标：让面试官在 5 秒内知道这个人是谁、正在寻找什么方向、最值得继续看的能力是什么。",
    "- hero_intro_generator：heroIntro 必须生成 2 句话，中文总字数 55-85 字。",
    "- hero_intro_generator 第一句说明候选人的背景与求职方向；第二句说明核心实践经验或关注领域。",
    "- hero_intro_generator 可以使用“我是一名……”“我关注……”这类自然表达，语言要像个人作品集首页，不要像传统简历自我评价。",
    "- hero_intro_generator 不要直接堆叠字段，不要把“身份、学历、岗位、方向”用逗号硬拼在一起。",
    "- hero_intro_generator 禁止“本人”“我具有较强的”“熟练掌握”“具备扎实的”等简历套话。",
    "- hero_intro_generator 学生/实习生不要直接称为正式岗位，例如不要写“我是 AI 产品经理”；应写“AI 产品方向候选人”“正在寻找 AI 产品经理相关机会”或“关注 AI 产品方向”。",
    "- hero_intro_generator 最多保留 2-3 个核心关键词；如果简历中有代表性场景，只保留一个最有辨识度的场景，例如智能座舱、教育产品或 AI Demo。",
    "- hero_intro_generator 禁止输出示例：AI产品经理，建筑学智能设计硕士在读，专注于AI Agent应用与产品体验设计。",
    "- hero_intro_generator 推荐表达风格：我关注 AI Agent 如何进入真实产品场景，目前正在寻找 AI 产品经理相关机会。过往实践覆盖智能座舱 Agent、教育产品增长与个人 AI Demo，熟悉从场景拆解到效果验证的完整链路。",
  ];
}

function normalizeTargetRole(headline: string) {
  const value = headline.trim();
  if (!value) return "相关实习或校招机会";
  if (/实习|intern/i.test(value)) return value;
  return `${value.replace(/[，,。；;].*$/, "")}相关机会`;
}

function collectCoreAbilities(data: ResumeData) {
  const text = [
    data.profile.headline,
    data.profile.summary,
    ...data.experiences.flatMap((item) => [item.summary, ...item.highlights]),
    ...data.projects.flatMap((item) => [item.summary, item.problem, ...(item.actions || []), item.result, ...(item.tags || [])]),
    ...data.skills.flatMap((group) => group.items),
  ].filter(Boolean).join(" ");
  const candidates = [
    "Agent 场景拆解",
    "产品体验",
    "效果评测",
    "链路优化",
    "用户研究",
    "产品设计",
    "数据分析",
    "Prompt",
    "工作流",
    "商业化",
    "前端实现",
    "AI Demo",
  ];
  return candidates.filter((item) => text.includes(item.split(" ")[0]));
}
