import type { ResumeData, TemplateComposition } from "@/types/resume";

export type ProjectLayout = "1-hero" | "2-3-cards" | "4-plus-list";

type ExtendedProject = ResumeData["projects"][number] & {
  rawText?: string;
  organization?: string;
  location?: string;
  techStack?: string[] | string;
};

type ExtendedExperience = ResumeData["experiences"][number] & {
  department?: string;
};

type ExtendedEducation = ResumeData["education"][number] & {
  rawText?: string;
};

type ProjectView = {
  ref: string;
  title: string;
  metaMain: string;
  techStack: string;
  bodyParagraphs: string[];
  link?: string;
  imageUrl?: string;
  imageAlt: string;
};

const projectProDefaultImages = [
  "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
];

type ExperienceView = {
  period: string;
  title: string;
  summary: string;
};

type EducationView = {
  period: string;
  title: string;
  subtitle: string;
  summary: string;
};

type ContactItem = {
  label: string;
  url: string;
};

type NavItem = {
  href: string;
  label: string;
};

export function buildProjectProHtml(
  data: ResumeData,
  composition?: TemplateComposition,
): string {
  const name = data.profile.name?.trim() || "";
  const headline = composition?.heroHeadline || data.profile.headline || "";
  const about = composition?.heroIntro || buildFallbackHeroIntro(data);

  const projects = buildProjects(data, composition);
  const layout = determineProjectLayout(projects.length);
  const education = buildEducation(data);
  const experiences = buildExperiences(data);
  const skills = buildSkills(data);
  const contactItems = buildContactItems(data);

  const navItems: NavItem[] = [
    ...(projects.length ? [{ href: "#projects", label: "项目" }] : []),
    ...(education.length || experiences.length ? [{ href: "#experience", label: "经历" }] : []),
    ...(skills.length ? [{ href: "#skills", label: "技能" }] : []),
    ...(contactItems.length ? [{ href: "#contact", label: "联系" }] : []),
  ];
  const firstContentTarget = navItems[0]?.href || "#contact";
  const pageTitle = name ? `${name} - 个人展示页` : "个人展示页";

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(pageTitle)}</title>
${buildStyles()}
</head>
<body class="cf-html-project-pro">
<article class="page">
${buildHeader(navItems)}
<main id="top">
${buildHero(name, headline, about, firstContentTarget)}
${buildProjectsSection(projects, layout)}
${buildExperienceSection(education, experiences)}
${buildSkillsSection(skills)}
${buildFooter(name, contactItems)}
</main>
</article>
</body>
</html>`;
}

function determineProjectLayout(count: number): ProjectLayout {
  if (count <= 1) return "1-hero";
  if (count <= 3) return "2-3-cards";
  return "4-plus-list";
}

function buildStyles() {
  return `<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;background:#f3f3f3}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif;background:#f3f3f3;color:#181717;line-height:1.5;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
a{color:inherit;text-decoration:none}
:root{--cf-max:1040px;--cf-page-gutter:40px}
@media(min-width:768px){:root{--cf-page-gutter:72px}}
@media(min-width:1280px){:root{--cf-page-gutter:112px}}
.page-header,.hero,.section,.projects,.footer{width:min(var(--cf-max),calc(100% - var(--cf-page-gutter) * 2));margin-left:auto;margin-right:auto}
.page-header{display:flex;align-items:center;justify-content:flex-end;padding-top:80px;padding-bottom:84px;font-size:14px;font-weight:500;letter-spacing:-.01em}
.page-nav{display:none;align-items:center;gap:28px}
@media(min-width:768px){.page-nav{display:flex}}
.hero{padding-top:72px;padding-bottom:104px}
@media(min-width:768px){.hero{display:grid;grid-template-columns:340px 1fr;gap:72px;align-items:start}}
.hero-title{display:flex;flex-direction:column;max-width:340px;font-size:42px;font-weight:500;line-height:1.06;letter-spacing:-.045em}
@media(min-width:768px){.hero-title{font-size:52px;line-height:1.04}}
.hero-title span{display:block}.hero-copy{max-width:520px;white-space:pre-line;font-size:18px;line-height:1.45;color:#606060;letter-spacing:-.01em}
@media(min-width:768px){.hero-copy{align-self:start;padding-top:2px;font-size:19px;line-height:1.45}}
.hero-arrow{grid-column:1;margin-top:48px;font-size:44px;line-height:1}.section{padding-top:72px;padding-bottom:72px}.projects{padding-top:0;padding-bottom:0}
.project-row{display:grid;gap:32px;align-items:start;padding:54px 0;border-bottom:1px solid #606060}.project-row:last-child{border-bottom:1px solid #606060}
@media(min-width:768px){.project-row{grid-template-columns:320px 1fr;gap:56px}}
.project-info{display:flex;flex-direction:column;min-height:336px}.project-title{font-size:16px;font-weight:550;letter-spacing:-.01em}
.project-meta{margin-top:10px;display:grid;gap:6px;font-size:13px;line-height:1.35;color:#606060}.project-tech-stack{color:#606060;opacity:.9}
.project-copy{margin-top:36px;display:grid;gap:18px}.project-copy p{font-size:16px;line-height:1.35;letter-spacing:-.01em}
.project-link{margin-top:auto;padding-top:36px;font-size:16px;font-weight:500;text-decoration:underline;text-underline-offset:4px;color:#2429af}
.project-image{position:relative;height:360px;background:#d8d8d8;overflow:hidden}.project-image img{display:block;width:100%;height:100%;object-fit:cover;opacity:.86}
.project-image-empty{background:#d8d8d8}.project-image-empty::before{content:"";position:absolute;inset:22px;border:1px solid rgba(24,23,23,.16)}
.project-list-section{margin-top:40px}.project-list-item{padding:30px 0;border-bottom:1px solid #606060;display:flex;justify-content:space-between;align-items:baseline;gap:16px}.project-list-item:last-child{border-bottom:none}.project-list-title{font-size:18px;font-weight:500}.project-list-meta{font-size:13px;color:#606060;white-space:nowrap}
#experience{padding-top:0;padding-bottom:0}.experience{display:grid;gap:32px;padding:56px 0;border-bottom:1px solid #606060}.experience:first-child{border-top:none}.experience:last-child{border-bottom:1px solid #606060}
@media(min-width:768px){.experience{grid-template-columns:220px 1fr;gap:56px}}
.section-label h2{font-size:23px;font-weight:550;line-height:1.08;letter-spacing:-.025em}@media(min-width:768px){.section-label h2{font-size:24px}}
.section-items{display:grid;gap:28px}.section-item{display:grid;gap:14px}@media(min-width:768px){.section-item{grid-template-columns:160px 1fr}}
.section-period{font-size:13px;color:#606060;line-height:1.4}.section-heading{display:flex;flex-wrap:wrap;align-items:baseline;gap:12px}.section-body h3{font-size:18px;font-weight:550;line-height:1.25;letter-spacing:-.01em}.section-subtitle{font-size:16px;color:#606060;line-height:1.35}.section-summary{margin-top:10px;white-space:pre-line;font-size:16px;line-height:1.45;letter-spacing:-.01em}
#skills{padding-top:84px;padding-bottom:88px}.skills{display:grid;gap:38px;padding-bottom:0;border-bottom:none}.skill-row{display:grid;gap:20px}@media(min-width:768px){.skill-row{grid-template-columns:180px 1fr;gap:40px;align-items:start}}.skill-category{font-size:16px;font-weight:550;line-height:1.15;text-decoration:underline;text-underline-offset:4px;letter-spacing:-.01em}@media(min-width:768px){.skill-category{font-size:18px}}.skill-items{max-width:720px;font-size:15px;line-height:1.55;letter-spacing:-.005em;color:#181717}@media(min-width:768px){.skill-items{font-size:16px}}
.footer{padding-top:68px;padding-bottom:72px;font-size:15px;font-weight:500;display:grid;gap:16px}.footer-name{color:#2429af}.footer-contact{color:#181717}@media(min-width:768px){.footer{grid-template-columns:1fr 1fr 1fr;align-items:center}.footer-center{text-align:center}.footer-right{text-align:right}}@media(max-width:767px){.footer-center,.footer-right{text-align:left}}
</style>`;
}

function buildHeader(items: NavItem[]) {
  if (!items.length) return `<header class="page-header"></header>`;
  return `<header class="page-header">
<nav class="page-nav" aria-label="主导航">
${items.map((item) => `<a href="${escapeAttr(item.href)}">${escapeHtml(item.label)}</a>`).join("\n")}
</nav>
</header>`;
}

function buildHero(name: string, headline: string, about: string, arrowTarget: string) {
  const text = [headline, about].filter(Boolean).join("\n");
  const heroTitle = name ? `<span>Hello, I’m</span><span>${escapeHtml(name)}.</span>` : `<span>Hello.</span>`;

  return `<section class="hero" id="hero">
<h1 class="hero-title">${heroTitle}</h1>
${text ? `<p class="hero-copy">${escapeHtml(text)}</p>` : ""}
${arrowTarget ? `<a class="hero-arrow" href="${escapeAttr(arrowTarget)}" aria-label="Scroll to content">↓</a>` : ""}
</section>`;
}

function buildFallbackHeroIntro(data: ResumeData) {
  const latestEducation = data.education.find((item) => /至今|present|now/i.test(item.endDate || "")) || data.education[0];
  const background = latestEducation
    ? compactText([latestEducation.major, latestEducation.degree]).replace(/\n/g, "背景的")
    : "关注项目实践的";
  const target = normalizeTarget(data.profile.headline);
  const experience = firstMeaningfulText(
    data.experiences.map((item) => item.summary || item.highlights?.[0]),
    data.projects.map((item) => item.title),
  );
  const secondSentence = experience
    ? `过往实践围绕${experience.replace(/[。！？.!?].*$/, "")}展开，重视从场景拆解到效果验证的完整链路。`
    : "关注真实场景中的问题拆解、方案设计与效果验证。";

  return `我是一名${background}候选人，正在寻找${target}。${secondSentence}`;
}

function buildProjectsSection(projects: ProjectView[], layout: ProjectLayout) {
  if (!projects.length) return "";
  const featuredCount = layout === "1-hero" ? 1 : layout === "2-3-cards" ? projects.length : 2;
  const featured = projects.slice(0, featuredCount);
  const rest = projects.slice(featuredCount);

  let html = `<section class="projects" id="projects">`;
  featured.forEach((project, index) => {
    html += buildProjectRow(project, index);
  });
  if (rest.length) {
    html += `<div class="project-list-section">`;
    rest.forEach((project) => { html += buildProjectListItem(project); });
    html += `</div>`;
  }
  html += `</section>`;
  return html;
}

function buildProjectRow(project: ProjectView, index: number) {
  const num = String(index + 1).padStart(2, "0");
  const paragraphs = normalizeProjectParagraphs(project.bodyParagraphs).map((p) => `<p>${escapeHtml(p)}</p>`).join("\n");
  return `<section class="project-row">
<div class="project-info">
<p class="project-title">${num} / ${escapeHtml(project.title)}</p>
${project.metaMain || project.techStack ? `<div class="project-meta">${project.metaMain ? `<p>${escapeHtml(project.metaMain)}</p>` : ""}${project.techStack ? `<p class="project-tech-stack">${escapeHtml(project.techStack)}</p>` : ""}</div>` : ""}
${paragraphs ? `<div class="project-copy">${paragraphs}</div>` : ""}
${project.link ? `<a class="project-link" href="${escapeAttr(project.link)}" target="_blank" rel="noopener noreferrer">查看项目详情 ↗</a>` : ""}
</div>
${buildProjectImage(project, index)}
</section>`;
}

function buildProjectImage(project: ProjectView, index: number) {
  const imageUrl = project.imageUrl || projectProDefaultImages[index % projectProDefaultImages.length];
  if (!imageUrl) return `<div class="project-image project-image-empty" aria-label="${escapeAttr(project.imageAlt)}"></div>`;
  return `<div class="project-image"><img src="${escapeAttr(imageUrl)}" alt="${escapeAttr(project.imageAlt)}" loading="lazy" /></div>`;
}

function buildProjectListItem(project: ProjectView) {
  return `<div class="project-list-item">
<span class="project-list-title">${escapeHtml(project.title)}</span>
${project.metaMain ? `<span class="project-list-meta">${escapeHtml(project.metaMain)}</span>` : ""}
</div>`;
}

function buildExperienceSection(education: EducationView[], experiences: ExperienceView[]) {
  if (!education.length && !experiences.length) return "";
  let html = `<section class="section" id="experience">`;
  if (education.length) html += buildEvidenceGroup("学习经历", education);
  if (experiences.length) html += buildEvidenceGroup("工作经历", experiences.map((item) => ({ ...item, subtitle: "" })));
  html += `</section>`;
  return html;
}

function buildEvidenceGroup(label: string, items: Array<EducationView | (ExperienceView & { subtitle?: string })>) {
  return `<div class="experience">
<div class="section-label"><h2>${escapeHtml(label)}</h2></div>
<div class="section-items">
${items.map((item) => `<div class="section-item">
<div class="section-period">${escapeHtml(item.period)}</div>
<div class="section-body">
<div class="section-heading"><h3>${escapeHtml(item.title)}</h3>${"subtitle" in item && item.subtitle ? `<p class="section-subtitle">${escapeHtml(item.subtitle)}</p>` : ""}</div>
${item.summary ? `<p class="section-summary">${escapeHtml(item.summary)}</p>` : `<p class="section-summary section-summary-placeholder">&nbsp;</p>`}
</div>
</div>`).join("\n")}
</div>
</div>`;
}

function buildSkillsSection(skills: ResumeData["skills"]) {
  if (!skills.length) return "";
  return `<section class="section" id="skills">
<div class="skills">
${skills.map((group) => `<div class="skill-row">
<h2 class="skill-category">${escapeHtml(group.category)}</h2>
<p class="skill-items">${group.items.map((item) => escapeHtml(item)).join("、")}</p>
</div>`).join("\n")}
</div>
</section>`;
}

function buildFooter(name: string, contactItems: ContactItem[]) {
  if (!name && !contactItems.length) return "";
  const year = new Date().getFullYear();
  const primary = contactItems[0];
  const secondary = contactItems[1];
  return `<footer class="footer" id="contact">
${name ? `<a class="footer-name" href="#top">${escapeHtml(name)} ⏤ ${year}</a>` : `<span></span>`}
${primary ? `<a class="footer-contact footer-center" href="${escapeAttr(primary.url)}">${escapeHtml(primary.label)}</a>` : `<span class="footer-center"></span>`}
${secondary ? `<a class="footer-contact footer-right" href="${escapeAttr(secondary.url)}">${escapeHtml(secondary.label)}</a>` : `<span class="footer-right"></span>`}
</footer>`;
}

function buildProjects(data: ResumeData, composition?: TemplateComposition): ProjectView[] {
  const personalProjects = (data.projects || [])
    .filter((project) => project.title || project.summary || project.result)
    .map((project, index) => buildProjectView(project as ExtendedProject, `project:${index}`));

  const experienceProjects = buildExperienceProjects(data);
  const selectedExperienceRefs = new Set(
    (composition?.featuredProjectRefs || []).filter((ref) => ref.startsWith("experience:")),
  );
  const referencedExperienceProjects = experienceProjects.filter((project) => selectedExperienceRefs.has(project.ref));
  const fallbackExperienceProjects = personalProjects.length ? [] : experienceProjects;
  let projects = dedupeProjectsByRef([...referencedExperienceProjects, ...personalProjects, ...fallbackExperienceProjects])
    .map((project) => applyProjectCardComposition(project, composition));

  if (composition?.featuredProjectRefs?.length || composition?.featuredProjectTitles?.length) {
    projects = [...projects].sort((a, b) => {
      const aIdx = projectOrderIndex(a, composition);
      const bIdx = projectOrderIndex(b, composition);
      if (aIdx === -1 && bIdx === -1) return 0;
      if (aIdx === -1) return 1;
      if (bIdx === -1) return -1;
      return aIdx - bIdx;
    });
  }
  return projects;
}

function applyProjectCardComposition(project: ProjectView, composition?: TemplateComposition): ProjectView {
  const card = composition?.projectCards?.find((item) => item.ref === project.ref);
  if (!card) return project;

  return {
    ...project,
    title: card.title?.trim() || project.title,
    metaMain: card.metaMain?.trim() || project.metaMain,
    techStack: card.techStack?.trim() || project.techStack,
    bodyParagraphs: card.bodyParagraphs?.map((item) => item.trim()).filter(Boolean) || project.bodyParagraphs,
  };
}

function buildProjectView(project: ExtendedProject, ref: string): ProjectView {
  return {
    ref,
    title: project.title || "项目经历",
    metaMain: buildProjectMetaMain(project),
    techStack: buildTechStack(project),
    bodyParagraphs: buildProjectParagraphs(project),
    link: sanitizeUrl(project.link),
    imageUrl: sanitizeImageUrl(project.imageUrl),
    imageAlt: project.title ? `${project.title} 项目配图` : "项目配图",
  };
}

function buildExperienceProjects(data: ResumeData): ProjectView[] {
  return (data.experiences || [])
    .filter((exp) => exp.company || exp.role || exp.summary || exp.highlights?.length)
    .map((exp, index) => {
      const title = compactText([exp.company, exp.role]).replace(/\n/g, " / ") || "实习经历";
      return {
        ref: `experience:${index}`,
        title,
        metaMain: formatPeriod(exp.startDate, exp.endDate),
        techStack: "",
        bodyParagraphs: splitParagraphs(conciseExperienceSummary(exp), (exp.highlights || []).slice(0, 2).join("\n")),
        imageAlt: `${title} 项目配图`,
      };
    });
}

function projectOrderIndex(project: ProjectView, composition: TemplateComposition) {
  const refIndex = composition.featuredProjectRefs?.indexOf(project.ref) ?? -1;
  if (refIndex !== -1) return refIndex;
  return composition.featuredProjectTitles?.indexOf(project.title) ?? -1;
}

function dedupeProjectsByRef(projects: ProjectView[]) {
  const seen = new Set<string>();
  return projects.filter((project) => {
    if (seen.has(project.ref)) return false;
    seen.add(project.ref);
    return true;
  });
}

function buildProjectParagraphs(project: ExtendedProject) {
  const raw = project.rawText?.trim();
  if (raw) return splitParagraphs(raw, project.result);
  const actionText = (project.actions || []).slice(0, 2).join("\n");
  return splitParagraphs(project.summary, project.problem, actionText, project.result);
}

function buildProjectMetaMain(project: ExtendedProject) {
  const place = compactText([project.organization, project.location]).replace(/\n/g, " / ");
  return compactText([project.period, project.role, place]).replace(/\n/g, " · ");
}

function buildTechStack(project: ExtendedProject) {
  const stack = project.techStack;
  if (Array.isArray(stack)) return stack.filter(Boolean).join(" / ");
  if (typeof stack === "string") return stack.trim();
  return (project.tags || []).filter(Boolean).join(" / ");
}

function buildExperiences(data: ResumeData): ExperienceView[] {
  return (data.experiences || [])
    .filter((exp) => exp.company || exp.role || exp.summary || exp.highlights?.length)
    .map((exp) => {
      const extended = exp as ExtendedExperience;
      return {
        period: formatPeriod(exp.startDate, exp.endDate),
        title: compactText([exp.company, extended.department, exp.role]).replace(/\n/g, " - "),
        summary: conciseExperienceSummary(exp),
      };
    })
    .filter((item) => item.title || item.summary);
}

function buildEducation(data: ResumeData): EducationView[] {
  return (data.education || [])
    .filter((item) => item.school || item.degree || item.major || item.highlights?.length)
    .map((item) => {
      const extended = item as ExtendedEducation;
      return {
        period: formatPeriod(item.startDate, item.endDate),
        title: item.school,
        subtitle: compactText([item.degree, item.major]).replace(/\n/g, " / "),
        summary: extended.rawText || compactText((item.highlights || []).slice(0, 3)),
      };
    })
    .filter((item) => item.title || item.subtitle || item.summary);
}

function buildSkills(data: ResumeData): ResumeData["skills"] {
  const fixedProjectProSkillCategories = new Set(["Main Software", "Main Skills", "做事风格"]);
  return (data.skills || [])
    .map((group) => ({ category: group.category?.trim() || "技能", items: (group.items || []).map((item) => item.trim()).filter(Boolean) }))
    .filter((group) => group.items.length > 0 || fixedProjectProSkillCategories.has(group.category));
}

function buildContactItems(data: ResumeData): ContactItem[] {
  const items: ContactItem[] = [];
  const email = data.profile.email?.trim();
  const phone = data.profile.phone?.trim();
  if (email) items.push({ label: email, url: `mailto:${email}` });
  if (phone) items.push({ label: phone, url: `tel:${phone}` });
  for (const link of data.profile.links || []) {
    const url = sanitizeUrl(link.url);
    if (link.label?.trim() && url) items.push({ label: link.label.trim(), url });
  }
  return items;
}

function compactText(parts: Array<string | undefined>) { return parts.map((p) => p?.trim()).filter(Boolean).join("\n"); }
function firstMeaningfulText(...groups: Array<Array<string | undefined>>) { return groups.flat().map((item) => item?.trim()).find(Boolean) || ""; }
function normalizeTarget(headline: string) { const value = headline.trim().replace(/[，,。；;].*$/, ""); if (!value) return "相关实习或校招机会"; if (/机会|实习|校招|intern/i.test(value)) return value; return `${value}相关机会`; }
function conciseExperienceSummary(exp: ResumeData["experiences"][number]) { if (exp.summary?.trim()) return limitSentences(exp.summary, 2); return limitSentences((exp.highlights || []).slice(0, 2).join("。"), 2); }
function splitParagraphs(...parts: Array<string | undefined>) { return parts.filter(Boolean).flatMap((text) => (text as string).split(/\n{1,}/).map((p) => p.trim()).filter(Boolean)); }
function normalizeProjectParagraphs(paragraphs: string[]) { return paragraphs.map((paragraph) => paragraph.replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 2); }
function formatPeriod(startDate?: string, endDate?: string) { if (startDate && endDate) return `${startDate} - ${endDate}`; return startDate || endDate || ""; }
function limitSentences(value: string, maxSentences: number) { const cleaned = value.replace(/\s+/g, " ").trim(); if (!cleaned) return ""; const sentences = cleaned.match(/[^。！？.!?]+[。！？.!?]?/g)?.map((item) => item.trim()).filter(Boolean) || [cleaned]; return sentences.slice(0, maxSentences).join(""); }
function sanitizeUrl(value?: string) { const url = value?.trim(); if (!url) return undefined; if (/^(https?:\/\/|mailto:|tel:|#)/i.test(url)) return url; return undefined; }
function sanitizeImageUrl(value?: string) { const url = value?.trim(); if (!url) return undefined; if (/^(https?:\/\/|data:image\/)/i.test(url)) return url; return undefined; }
function escapeHtml(value: string) { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function escapeAttr(value: string) { return escapeHtml(value).replace(/'/g, "&#39;"); }
