import type { ResumeData } from "@/types/resume";
import type { TemplateComposition } from "@/types/resume";

export type ProjectLayout = "1-hero" | "2-3-cards" | "4-plus-list";

type ProjectView = {
  title: string;
  meta: string;
  bodyParagraphs: string[];
  link?: string;
  imageUrl: string;
  imageAlt: string;
  tags?: string[];
};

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

export function buildProjectProHtml(
  data: ResumeData,
  composition?: TemplateComposition,
): string {
  const name = data.profile.name || "同学";
  const headline = composition?.heroHeadline || data.profile.headline || "";
  const about = composition?.about || data.profile.summary || "";

  const projects = buildProjects(data, composition);
  const layout = determineProjectLayout(projects.length);

  const education = buildEducation(data);
  const experiences = buildExperiences(data);
  const skills = data.skills || [];

  const contactLinks = buildContactLinks(data);

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(name)} - 个人展示页</title>
${buildStyles()}
</head>
<body class="cf-html-project-pro">
<article class="page">
${buildHeader()}
<main id="top">
${buildHero(name, headline, about)}
${buildProjectsSection(projects, layout)}
${buildExperienceSection(education, experiences)}
${buildSkillsSection(skills)}
${buildFooter(name, contactLinks)}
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

// ── CSS — exact Tailwind-to-CSS translation from Template.tsx ──

function buildStyles() {
  return `<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;background:#f3f3f3}
body{
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif;
  background:#f3f3f3;color:#181717;line-height:1.5;
  -webkit-font-smoothing:antialiased
}
a{color:inherit;text-decoration:none}

/* ── Header — mx-auto flex max-w-[1120px] items-center justify-end px-6 py-24 text-[15px] font-medium md:px-0 ── */
.page-header{
  margin:0 auto;display:flex;max-width:1120px;align-items:center;justify-content:flex-end;
  padding:96px 24px;font-size:15px;font-weight:500
}
@media(min-width:768px){.page-header{padding-left:0;padding-right:0}}

/* nav — hidden items-center gap-8 md:flex ── */
.page-nav{display:none;align-items:center;gap:32px}
@media(min-width:768px){.page-nav{display:flex}}

/* ── Hero — mx-auto grid max-w-[1120px] gap-12 px-6 pb-20 pt-20 md:grid-cols-[360px_1fr] md:px-0 md:pb-28 ── */
.hero{
  margin:0 auto;max-width:1120px;padding:80px 24px
}
@media(min-width:768px){
  .hero{display:grid;grid-template-columns:360px 1fr;gap:48px;padding:80px 0 112px 0}
}
.hero h1{display:flex;flex-direction:column;max-width:360px;font-size:48px;font-weight:500;line-height:.98;letter-spacing:0}
@media(min-width:768px){.hero h1{font-size:60px}}
.hero h1 span{display:block}
/* p — max-w-[560px] self-center whitespace-pre-line text-[21px] leading-[1.35] text-[#606060] md:text-2xl md:leading-[1.32] md:self-end ── */
.hero-text{max-width:560px;white-space:pre-line;font-size:21px;line-height:1.35;color:#606060}
@media(min-width:768px){.hero-text{align-self:end;font-size:24px;line-height:1.32}}
/* Scroll arrow — text-5xl leading-none ── */
.hero-arrow{grid-column:1;margin-top:48px;font-size:48px;line-height:1}

/* ── Sections ── */
.section{margin:0 auto;max-width:1120px;padding:80px 24px}
@media(min-width:768px){.section{padding-left:0;padding-right:0}}
.projects{margin:0 auto;max-width:1120px;padding:0 24px}
@media(min-width:768px){.projects{padding-left:0;padding-right:0}}

/* ── Project item — grid gap-8 border-b border-[#606060] py-14 md:grid-cols-[340px_1fr] ── */
.project-item{display:grid;gap:32px;padding:56px 0;border-bottom:1px solid #606060}
.project-item:last-child{border-bottom:none}
@media(min-width:768px){.project-item{grid-template-columns:340px 1fr}}

/* info — flex min-h-[350px] flex-col ── */
.project-info{display:flex;flex-direction:column;min-height:350px}

/* title — text-lg font-medium tracking-normal ── */
.project-title{font-size:18px;font-weight:500;letter-spacing:0}

/* meta — mt-3 text-sm leading-[1.35] text-[#606060] ── */
.project-meta{margin-top:12px;font-size:14px;line-height:1.35;color:#606060}

/* body — mt-10 grid gap-5 ── */
.project-body{margin-top:40px;display:grid;gap:20px}
.project-body p{font-size:18px;line-height:1.25;letter-spacing:0}

/* link — mt-auto pt-10 text-lg font-medium underline underline-offset-4 ── */
.project-link{margin-top:auto;padding-top:40px;font-size:18px;font-weight:500;text-decoration:underline;text-underline-offset:4px;color:#2429af}
.project-link-disabled{margin-top:auto;padding-top:40px;font-size:18px;font-weight:500;text-decoration:underline;text-underline-offset:4px;color:#606060}

/* image — relative min-h-[360px] bg-[#606060] ── */
.project-image{position:relative;min-height:360px;background:#606060}
.project-image img{width:100%;height:100%;min-height:360px;object-fit:cover;opacity:.8}
/* tag — inline border border-[#181717] rounded-[4px] px-[10px] py-[2px] text-[13px] ── */
/* ── Small project list (for 4+ projects) ── */
.project-list-section{margin-top:40px}
.project-list-item{padding:32px 0;border-bottom:1px solid #606060;display:flex;justify-content:space-between;align-items:baseline;gap:16px}
.project-list-item:last-child{border-bottom:none}
.project-list-title{font-size:20px;font-weight:500}
.project-list-meta{font-size:14px;color:#606060;white-space:nowrap}

/* ── Experience & Education — grid gap-8 border-b border-[#606060] pb-14 md:grid-cols-[260px_1fr] ── */
.exp-section{display:grid;gap:32px;padding-bottom:56px;border-bottom:1px solid #606060}
.exp-section:last-child{border-bottom:none}
@media(min-width:768px){.exp-section{grid-template-columns:260px 1fr}}

/* h2 — text-3xl font-medium tracking-normal ── */
.exp-label h2{font-size:30px;font-weight:500;letter-spacing:0}

/* items — grid gap-8 ── */
.exp-items{display:grid;gap:32px}

/* item — grid gap-4 md:grid-cols-[180px_1fr] ── */
.exp-item{display:grid;gap:16px}
@media(min-width:768px){.exp-item{grid-template-columns:180px 1fr}}

/* period — text-sm text-[#606060] ── */
.exp-period{font-size:14px;color:#606060}

/* h3 — text-xl font-medium ── */
.exp-body h3{font-size:20px;font-weight:500}
.exp-subtitle{margin-top:8px;font-size:18px;color:#606060}
.exp-summary{margin-top:12px;white-space:pre-line;font-size:18px;line-height:1.35}

/* ── Skills — grid gap-6 md:grid-cols-[220px_1fr] ── */
.skills-section{display:grid;gap:32px;padding-bottom:56px;border-bottom:1px solid #606060}
.skill-row{display:grid;gap:24px}
@media(min-width:768px){.skill-row{grid-template-columns:220px 1fr}}

/* h2 — text-xl font-medium leading-none underline underline-offset-4 md:text-2xl ── */
.skill-category{font-size:20px;font-weight:500;line-height:1;text-decoration:underline;text-underline-offset:4px}
@media(min-width:768px){.skill-category{font-size:24px}}

/* p — max-w-[760px] text-lg leading-[1.45] tracking-normal md:text-xl ── */
.skill-items{max-width:760px;font-size:18px;line-height:1.45;letter-spacing:0}
@media(min-width:768px){.skill-items{font-size:20px}}

/* ── Footer — mx-auto flex max-w-[1120px] flex-col gap-8 px-6 py-20 text-lg font-medium md:flex-row md:items-center md:justify-between md:px-0 ── */
.footer{margin:0 auto;max-width:1120px;padding:80px 24px;font-size:18px;font-weight:500}
@media(min-width:768px){
  .footer{display:flex;flex-direction:row;align-items:center;justify-content:space-between;padding:80px 0}
}
.footer-name{color:#2429af}
.footer-links{display:flex;flex-wrap:wrap;gap:32px;margin-top:16px}
@media(min-width:768px){.footer-links{margin-top:0}}
</style>`;
}

// ── HTML sections ──────────────────────────────────

function buildHeader() {
  return `<header class="page-header">
<nav class="page-nav" aria-label="主导航">
<a href="#projects">项目</a>
<a href="#experience">经历</a>
<a href="#skills">技能</a>
<a href="#contact">联系</a>
</nav>
</header>`;
}

function buildHero(name: string, headline: string, about: string) {
  const text = [headline, about].filter(Boolean).join("\n");

  return `<section class="hero" id="hero">
<h1><span>你好，</span><span>我是${escapeHtml(name)}。</span></h1>
<p class="hero-text">${escapeHtml(text)}</p>
<a class="hero-arrow" href="#projects" aria-label="Scroll to projects">↓</a>
</section>`;
}

function buildProjectsSection(projects: ProjectView[], layout: ProjectLayout) {
  if (projects.length === 0) return "";

  const featuredCount = layout === "1-hero" ? 1 : layout === "2-3-cards" ? projects.length : 2;
  const featured = projects.slice(0, featuredCount);
  const rest = projects.slice(featuredCount);

  let html = `<section class="projects" id="projects">`;

  for (let i = 0; i < featured.length; i++) {
    html += buildProjectCard(featured[i], i);
  }

  if (rest.length > 0) {
    html += `<div class="project-list-section">`;
    for (const project of rest) {
      html += buildProjectListItem(project);
    }
    html += `</div>`;
  }

  html += `</section>`;
  return html;
}

function buildProjectCard(project: ProjectView, index: number) {
  const num = String(index + 1).padStart(2, "0");
  const desc = project.bodyParagraphs
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("\n");

  return `<section class="project-item">
<div class="project-info">
<p class="project-title">${num} / ${escapeHtml(project.title)}</p>
${project.meta ? `<p class="project-meta">${escapeHtml(project.meta)}</p>` : ""}
<div class="project-body">${desc}</div>
${project.link
    ? `<a class="project-link" href="${escapeAttr(project.link)}" target="_blank" rel="noopener">查看项目详情 ↗</a>`
    : `<span class="project-link-disabled">查看项目详情</span>`}
</div>
<div class="project-image">
<img src="${escapeAttr(project.imageUrl)}" alt="${escapeAttr(project.title)} 项目配图" loading="lazy" />
</div>
</section>`;
}

function buildProjectListItem(project: ProjectView) {
  return `<div class="project-list-item">
<span class="project-list-title">${escapeHtml(project.title)}</span>
${project.meta ? `<span class="project-list-meta">${escapeHtml(project.meta)}</span>` : ""}
</div>`;
}

function buildExperienceSection(education: EducationView[], experiences: ExperienceView[]) {
  if (education.length === 0 && experiences.length === 0) return "";

  let html = `<section class="section" id="experience">`;

  if (education.length > 0) {
    html += `<div class="exp-section">
<div class="exp-label"><h2>学习经历</h2></div>
<div class="exp-items">
${education.map((item) => `
<div class="exp-item">
<div class="exp-period">${escapeHtml(item.period)}</div>
<div class="exp-body">
<h3>${escapeHtml(item.title)}</h3>
${item.subtitle ? `<p class="exp-subtitle">${escapeHtml(item.subtitle)}</p>` : ""}
${item.summary ? `<p class="exp-summary">${escapeHtml(item.summary)}</p>` : ""}
</div>
</div>`).join("")}
</div>
</div>`;
  }

  if (experiences.length > 0) {
    html += `<div class="exp-section">
<div class="exp-label"><h2>工作经历</h2></div>
<div class="exp-items">
${experiences.map((item) => `
<div class="exp-item">
<div class="exp-period">${escapeHtml(item.period)}</div>
<div class="exp-body">
<h3>${escapeHtml(item.title)}</h3>
${item.summary ? `<p class="exp-summary">${escapeHtml(item.summary)}</p>` : ""}
</div>
</div>`).join("")}
</div>
</div>`;
  }

  html += `</section>`;
  return html;
}

function buildSkillsSection(skills: ResumeData["skills"]) {
  if (skills.length === 0) return "";

  return `<section class="section" id="skills">
<div class="skills-section">
${skills.map((group) => `
<div class="skill-row">
<h2 class="skill-category">${escapeHtml(group.category)}</h2>
<p class="skill-items">${group.items.map((item) => escapeHtml(item)).join("、")}</p>
</div>`).join("")}
</div>
</section>`;
}

function buildFooter(name: string, links: { label: string; url: string }[]) {
  const year = new Date().getFullYear();

  return `<footer class="footer" id="contact">
<a class="footer-name" href="#top">${escapeHtml(name)} ⏤ ${year}</a>
<div class="footer-links">
${links.map((link) => `<a href="${escapeAttr(link.url)}">${escapeHtml(link.label)}</a>`).join("")}
</div>
</footer>`;
}

// ── Data mapping ───────────────────────────────────

function buildProjects(data: ResumeData, composition?: TemplateComposition): ProjectView[] {
  const experienceProjects = buildExperienceProjects(data);
  const personalProjects = data.projects.map((project, index) => {
    const summary = project.rawText || compactText([project.summary, project.problem, ...(project.actions || [])]);

    return {
      title: project.title,
      meta: buildProjectMeta(project),
      bodyParagraphs: splitParagraphs(summary, project.result),
      link: project.link,
      imageUrl: project.imageUrl || defaultProjectImage(experienceProjects.length + index),
      imageAlt: project.title || "项目配图",
      tags: project.tags,
    };
  });
  let projects = [...experienceProjects, ...personalProjects];

  if (composition?.featuredProjectTitles?.length) {
    projects = [...projects].sort((a, b) => {
      const aIdx = composition.featuredProjectTitles!.indexOf(a.title);
      const bIdx = composition.featuredProjectTitles!.indexOf(b.title);
      if (aIdx === -1 && bIdx === -1) return 0;
      if (aIdx === -1) return 1;
      if (bIdx === -1) return -1;
      return aIdx - bIdx;
    });
  }

  return projects;
}

function buildExperienceProjects(data: ResumeData): ProjectView[] {
  return data.experiences.map((exp, index) => {
    const title = compactText([exp.company, exp.role]).replace(/\n/g, " / ");
    const summary = conciseExperienceSummary(exp);
    const actionEvidence = exp.highlights.slice(0, 2).join("\n");

    return {
      title,
      meta: formatPeriod(exp.startDate, exp.endDate),
      bodyParagraphs: splitParagraphs(summary, actionEvidence).slice(0, 3),
      imageUrl: defaultProjectImage(index),
      imageAlt: `${title} 项目配图`,
      tags: ["实习项目"],
    };
  });
}

function buildProjectMeta(project: ResumeData["projects"][number]): string {
  const place = compactText([project.organization, project.location]).replace(/\n/g, " / ");
  return compactText([project.period, place]).replace(/\n/g, " · ");
}

function buildExperiences(data: ResumeData): ExperienceView[] {
  return data.experiences.map((exp) => ({
    period: formatPeriod(exp.startDate, exp.endDate),
    title: compactText([exp.company, exp.department, exp.role]).replace(/\n/g, " - "),
    summary: conciseExperienceSummary(exp),
  }));
}

function buildEducation(data: ResumeData): EducationView[] {
  return data.education.map((item) => ({
    period: formatPeriod(item.startDate, item.endDate),
    title: item.school,
    subtitle: compactText([item.degree, item.major]).replace(/\n/g, " / "),
    summary: item.rawText || compactText(item.highlights || []),
  }));
}

function buildContactLinks(data: ResumeData) {
  const links: { label: string; url: string }[] = [];
  if (data.profile.email) links.push({ label: "Email", url: `mailto:${data.profile.email}` });
  if (data.profile.phone) links.push({ label: "Phone", url: `tel:${data.profile.phone}` });
  for (const link of data.profile.links || []) {
    links.push({ label: link.label, url: link.url });
  }
  return links;
}

// ── Helpers ────────────────────────────────────────

function compactText(parts: Array<string | undefined>) {
  return parts.map((p) => p?.trim()).filter(Boolean).join("\n");
}

function conciseExperienceSummary(exp: ResumeData["experiences"][number]) {
  if (exp.summary?.trim()) {
    return limitSentences(exp.summary, 2);
  }

  return limitSentences(exp.highlights.slice(0, 2).join("。"), 2);
}

function splitParagraphs(...parts: Array<string | undefined>) {
  return parts
    .filter(Boolean)
    .flatMap((text) =>
      (text as string).split(/\n{1,}/).map((p) => p.trim()).filter(Boolean),
    );
}

function formatPeriod(startDate?: string, endDate?: string) {
  if (startDate && endDate) return `${startDate} - ${endDate}`;
  return startDate || endDate || "";
}

function limitSentences(value: string, maxSentences: number) {
  const cleaned = value.replace(/\s+/g, " ").trim();
  if (!cleaned) return "";

  const sentencePattern = /[^。！？.!?]+[。！？.!?]?/g;
  const sentences = cleaned.match(sentencePattern)?.map((item) => item.trim()).filter(Boolean) || [cleaned];
  return sentences.slice(0, maxSentences).join("");
}

function defaultProjectImage(index: number): string {
  const images = [
    "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
  ];
  return images[index % images.length];
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(value: string) {
  return value.replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
