import type { ResumeData, TemplateComposition } from "@/types/resume";

type GrowthWarmComposition = TemplateComposition & {
  heroKicker?: string;
  heroHeadline?: string;
  heroSubline?: string;
  about?: string;
  growthPath?: GrowthPathItem[];
  selectedProjectTitles?: string[];
  selectedWorkTitles?: string[];
  traitCards?: TraitCard[];
  contactNote?: string;
  warnings?: string[];
};

type ExtendedWork = ResumeData["works"][number] & {
  period?: string;
};

type ExtendedProject = ResumeData["projects"][number] & {
  rawText?: string;
  organization?: string;
  location?: string;
  techStack?: string[] | string;
  startDate?: string;
  endDate?: string;
};

type GrowthPathItem = {
  period: string;
  title: string;
  description: string;
};

type ProjectProofView = {
  ref: string;
  title: string;
  period: string;
  summary: string;
  tags: string;
  imageUrl?: string;
  link?: string;
  imageAlt: string;
};

type TraitCard = {
  title: string;
  description: string;
  evidence?: string;
};

type ContactItem = {
  label: string;
  url?: string;
};

type NavItem = {
  href: string;
  label: string;
};

export function buildGrowthWarmHtml(
  data: ResumeData,
  composition?: TemplateComposition,
): string {
  const c = composition as GrowthWarmComposition | undefined;
  const name = data.profile.name?.trim() || "";
  const heroKicker = c?.heroKicker || (name ? `你好，我是 ${name}` : "你好");
  const heroHeadline = c?.heroHeadline || buildHeroHeadline(data);
  const heroSubline = c?.heroSubline || data.profile.headline || "";
  const about = c?.about || data.profile.summary || buildFallbackAbout(data);
  const growthPath = buildGrowthPath(data, c);
  const projectProofs = buildProjectProofs(data, c);
  const traits = buildTraits(data, c);
  const contactItems = buildContactItems(data);
  const contactNote = c?.contactNote || buildContactNote(data);

  const navItems: NavItem[] = [
    ...(about || growthPath.length ? [{ href: "#about", label: "About" }] : []),
    ...(projectProofs.length ? [{ href: "#work", label: "Work" }] : []),
    ...(traits.length ? [{ href: "#traits", label: "Traits" }] : []),
    ...(contactItems.length || contactNote ? [{ href: "#contact", label: "Contact" }] : []),
  ];
  const pageTitle = name ? `${name} - 成长叙事展示页` : "成长叙事展示页";

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(pageTitle)}</title>
${buildStyles()}
</head>
<body class="cf-html-growth-warm">
<div class="page-shell">
${buildHeader(name, navItems)}
<main id="top">
${buildHero(heroKicker, heroHeadline, heroSubline, data.profile.avatarUrl, name, Boolean(about || growthPath.length), Boolean(projectProofs.length))}
${buildAboutSection(about, growthPath)}
${buildWorkSection(projectProofs)}
${buildTraitsSection(traits)}
${buildContactSection(name, contactNote, contactItems)}
</main>
</div>
</body>
</html>`;
}

function buildStyles() {
  return `<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;background:#fff4bd}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif;background:linear-gradient(120deg,#fff9cd 0%,#fff1b4 50%,#ffe69a 100%);color:#05036f;line-height:1.55;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
a{color:inherit;text-decoration:none}
:root{--gw-max:1120px;--gw-gutter:28px;--gw-blue:#05036f;--gw-blue-soft:#46439b;--gw-orange:#ff8a1f;--gw-orange-deep:#ec6f00;--gw-cream:#fff7c9;--gw-line:rgba(5,3,111,.18)}
@media(min-width:768px){:root{--gw-gutter:72px}}
@media(min-width:1280px){:root{--gw-gutter:112px}}
.page-shell{min-height:100vh;overflow:hidden}.site-header,.hero,.section,.contact,.footer{width:min(var(--gw-max),calc(100% - var(--gw-gutter) * 2));margin-left:auto;margin-right:auto}.site-header{height:88px;display:flex;align-items:center;justify-content:space-between;font-size:14px;font-weight:700;letter-spacing:-.01em}.brand{color:var(--gw-blue)}.site-nav{display:none;gap:42px;align-items:center}.site-nav a{position:relative}.site-nav a::after{content:"";position:absolute;left:0;right:0;bottom:-7px;height:2px;background:var(--gw-orange);transform:scaleX(0);transform-origin:left;transition:transform .18s ease}@media(hover:hover){.site-nav a:hover::after{transform:scaleX(1)}}@media(min-width:768px){.site-nav{display:flex}}
.hero{min-height:560px;padding:74px 0 112px;display:grid;gap:52px;align-items:center}@media(min-width:860px){.hero{grid-template-columns:1.02fr .84fr;gap:88px;padding-top:88px}}
.hero-kicker{font-size:22px;font-weight:800;letter-spacing:-.03em;margin-bottom:10px}.hero-title{font-size:62px;line-height:.95;font-weight:900;letter-spacing:-.07em;color:var(--gw-blue);max-width:620px}@media(min-width:768px){.hero-title{font-size:88px}}@media(min-width:1180px){.hero-title{font-size:104px}}.hero-title span{display:block}.hero-subline{max-width:590px;margin-top:22px;font-size:20px;line-height:1.5;font-weight:750;letter-spacing:-.025em;color:var(--gw-blue)}.hero-cta-row{margin-top:28px;display:flex;gap:14px;flex-wrap:wrap}.hero-pill{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 20px;border:1.5px solid var(--gw-blue);box-shadow:4px 4px 0 rgba(5,3,111,.18);background:#fff8a7;font-size:14px;font-weight:800}.portrait-wrap{justify-self:center;position:relative;width:min(360px,76vw);aspect-ratio:1;border-radius:50%;display:grid;place-items:center}.portrait-ring{position:absolute;inset:0;border:1.5px solid var(--gw-blue);border-radius:50%;transform:rotate(-10deg)}.portrait-ring::after{content:"";position:absolute;inset:18px;border:1px solid rgba(5,3,111,.38);border-radius:50%}.portrait-img,.portrait-placeholder{position:relative;width:84%;height:84%;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 32% 26%,#fff9af 0 18%,#ffb03b 19% 44%,#f47d23 45% 62%,#07056f 63% 100%);box-shadow:0 18px 45px rgba(98,65,0,.18)}.portrait-img img{width:100%;height:100%;object-fit:cover;display:block}.spark{position:absolute;color:var(--gw-orange-deep);font-size:48px;font-weight:900;line-height:1}.spark-a{right:4%;top:-4%}.spark-b{left:-2%;bottom:12%;font-size:34px;letter-spacing:5px;transform:rotate(-18deg)}
.section{padding:80px 0}.section-title{font-size:82px;line-height:.82;font-weight:950;letter-spacing:-.07em;color:var(--gw-orange);text-shadow:8px 8px 0 rgba(255,226,81,.62);margin-bottom:46px}@media(min-width:768px){.section-title{font-size:112px}}.section-intro{max-width:920px;font-size:23px;line-height:1.75;font-weight:850;letter-spacing:-.035em;color:var(--gw-blue)}
.timeline{max-width:760px;margin:116px auto 0;display:grid;gap:64px}.timeline-item{display:grid;grid-template-columns:20px 1fr;gap:48px}.timeline-dot{width:16px;height:16px;border-radius:50%;background:var(--gw-blue);margin-top:13px}.timeline-period{font-size:28px;line-height:1.1;font-weight:900;letter-spacing:-.035em}.timeline-title{margin-top:16px;font-size:26px;line-height:1.25;font-weight:900;letter-spacing:-.04em}.timeline-desc{margin-top:16px;font-size:19px;line-height:1.72;font-weight:760;color:var(--gw-blue-soft);letter-spacing:-.025em}
.work-grid{display:grid;gap:52px;margin-top:58px}@media(min-width:860px){.work-grid{grid-template-columns:1fr 1fr;gap:86px}}.work-card{min-width:0}.work-media{height:300px;overflow:hidden;background:#ffe181;border:1.5px solid rgba(5,3,111,.2);position:relative}.work-media img{width:100%;height:100%;object-fit:cover;display:block}.work-placeholder{height:100%;display:grid;place-items:center;background:linear-gradient(135deg,#fff2a6,#ffb247 48%,#f07623)}.work-placeholder::before{content:"PROJECT PROOF";font-size:13px;font-weight:950;letter-spacing:.18em;color:rgba(5,3,111,.78);border:1.5px solid rgba(5,3,111,.45);padding:13px 18px;background:rgba(255,248,188,.52)}.work-period{margin-top:13px;font-size:12px;font-style:italic;color:var(--gw-blue);font-weight:700}.work-title{margin-top:8px;font-size:21px;line-height:1.22;font-weight:900;letter-spacing:-.03em}.work-summary{margin-top:10px;font-size:15px;line-height:1.62;font-weight:650;color:var(--gw-blue)}.work-tags{margin-top:14px;font-size:12px;line-height:1.5;font-weight:850;color:var(--gw-blue-soft)}.work-link{display:inline-flex;margin-top:16px;font-size:14px;font-weight:900;text-decoration:underline;text-underline-offset:5px;color:var(--gw-orange-deep)}
.trait-grid{display:grid;gap:20px;margin-top:52px}@media(min-width:760px){.trait-grid{grid-template-columns:repeat(3,1fr)}}.trait-card{min-height:240px;padding:28px;border:1.5px solid var(--gw-blue);background:rgba(255,248,175,.58);box-shadow:8px 8px 0 rgba(5,3,111,.1)}.trait-index{font-size:13px;font-weight:950;color:var(--gw-orange-deep)}.trait-title{margin-top:24px;font-size:25px;line-height:1.18;font-weight:950;letter-spacing:-.04em}.trait-desc{margin-top:16px;font-size:15px;line-height:1.62;font-weight:670;color:var(--gw-blue)}.trait-evidence{margin-top:14px;font-size:13px;line-height:1.55;font-weight:850;color:var(--gw-blue-soft)}
.contact{padding:84px 0 88px}.contact-layout{display:grid;gap:46px;align-items:center}@media(min-width:860px){.contact-layout{grid-template-columns:.84fr 1fr}}.contact-art{height:260px;background:linear-gradient(135deg,#fff8bd,#f3b03e);border:1.5px solid rgba(5,3,111,.18);position:relative;overflow:hidden}.contact-art::before{content:"";position:absolute;left:42px;top:36px;width:190px;height:130px;background:#fff5bf;transform:rotate(-7deg);box-shadow:14px 18px 0 rgba(5,3,111,.1)}.contact-art::after{content:"hello";position:absolute;left:84px;top:92px;font-size:42px;font-weight:950;letter-spacing:-.05em;color:var(--gw-orange-deep);transform:rotate(-7deg)}.contact-copy{font-size:20px;line-height:1.75;font-weight:740;letter-spacing:-.02em;color:var(--gw-blue)}.contact-list{margin-top:24px;display:grid;gap:8px;font-size:19px;font-weight:850}.contact-list a{text-decoration:underline;text-underline-offset:5px}.footer{padding:12px 0 56px;font-size:13px;font-weight:800;color:rgba(5,3,111,.74);display:flex;justify-content:space-between;gap:20px;border-top:1px solid rgba(5,3,111,.16)}
@media(max-width:767px){.hero{min-height:auto}.hero-title{font-size:58px}.section{padding:62px 0}.section-title{font-size:66px}.section-intro{font-size:20px}.timeline{margin-top:70px;gap:44px}.timeline-item{gap:24px}.timeline-period{font-size:23px}.timeline-title{font-size:22px}.work-media{height:240px}.footer{display:grid}}
</style>`;
}

function buildHeader(name: string, items: NavItem[]) {
  return `<header class="site-header">
<a class="brand" href="#top">${escapeHtml(name || "Portfolio")}</a>
${items.length ? `<nav class="site-nav" aria-label="主导航">${items.map((item) => `<a href="${escapeAttr(item.href)}">${escapeHtml(item.label)}</a>`).join("")}</nav>` : ""}
</header>`;
}

function buildHero(kicker: string, headline: string, subline: string, avatarUrl?: string, name?: string, hasGrowth = false, hasWork = false) {
  const titleLines = splitHeroHeadline(headline);
  const ctas = [
    hasGrowth ? `<a class="hero-pill" href="#about">View Growth</a>` : "",
    hasWork ? `<a class="hero-pill" href="#work">Project Proof</a>` : "",
  ].filter(Boolean).join("");
  return `<section class="hero" id="hero">
<div class="hero-copy-block">
${kicker ? `<p class="hero-kicker">${escapeHtml(kicker)}</p>` : ""}
<h1 class="hero-title">${titleLines.map((line) => `<span>${escapeHtml(line)}</span>`).join("")}</h1>
${subline ? `<p class="hero-subline">${escapeHtml(subline)}</p>` : ""}
${ctas ? `<div class="hero-cta-row">${ctas}</div>` : ""}
</div>
<div class="portrait-wrap" aria-label="个人头像区域">
<div class="portrait-ring"></div>
${buildPortrait(avatarUrl, name)}
<div class="spark spark-a">✦</div>
<div class="spark spark-b">////</div>
</div>
</section>`;
}

function buildPortrait(avatarUrl?: string, name?: string) {
  const safeAvatar = sanitizeImageUrl(avatarUrl);
  if (safeAvatar) return `<div class="portrait-img"><img src="${escapeAttr(safeAvatar)}" alt="${escapeAttr(name ? `${name} 的头像` : "个人头像")}" /></div>`;
  return `<div class="portrait-placeholder" aria-label="头像视觉占位"></div>`;
}

function buildAboutSection(about: string, path: GrowthPathItem[]) {
  if (!about && !path.length) return "";
  return `<section class="section" id="about">
<h2 class="section-title">about.</h2>
${about ? `<p class="section-intro">${escapeHtml(about)}</p>` : ""}
${path.length ? `<div class="timeline">${path.map(buildTimelineItem).join("\n")}</div>` : ""}
</section>`;
}

function buildTimelineItem(item: GrowthPathItem) {
  return `<div class="timeline-item">
<span class="timeline-dot" aria-hidden="true"></span>
<div>
<p class="timeline-period">${escapeHtml(item.period)}</p>
<h3 class="timeline-title">${escapeHtml(item.title)}</h3>
<p class="timeline-desc">${escapeHtml(item.description)}</p>
</div>
</div>`;
}

function buildWorkSection(projects: ProjectProofView[]) {
  if (!projects.length) return "";
  return `<section class="section" id="work">
<h2 class="section-title">work.</h2>
<p class="section-intro">这里展示的不是经历清单，而是能够证明成长路径和能力方法的项目证据。</p>
<div class="work-grid">${projects.map(buildWorkCard).join("\n")}</div>
</section>`;
}

function buildWorkCard(project: ProjectProofView) {
  const link = project.link ? `<a class="work-link" href="${escapeAttr(project.link)}">查看作品</a>` : "";
  return `<article class="work-card">
${buildWorkImage(project)}
${project.period ? `<p class="work-period">${escapeHtml(project.period)}</p>` : ""}
<h3 class="work-title">${escapeHtml(project.title)}</h3>
${project.summary ? `<p class="work-summary">${escapeHtml(project.summary)}</p>` : ""}
${project.tags ? `<p class="work-tags">${escapeHtml(project.tags)}</p>` : ""}
${link}
</article>`;
}

function buildWorkImage(project: ProjectProofView) {
  if (project.imageUrl) return `<div class="work-media"><img src="${escapeAttr(project.imageUrl)}" alt="${escapeAttr(project.imageAlt)}" loading="lazy" /></div>`;
  return `<div class="work-media"><div class="work-placeholder" aria-label="${escapeAttr(project.imageAlt)}"></div></div>`;
}

function buildTraitsSection(traits: TraitCard[]) {
  if (!traits.length) return "";
  return `<section class="section" id="traits">
<h2 class="section-title">traits.</h2>
<p class="section-intro">把个人特质落到具体证据里，而不是停留在抽象形容词上。</p>
<div class="trait-grid">${traits.slice(0, 3).map((trait, index) => buildTraitCard(trait, index)).join("\n")}</div>
</section>`;
}

function buildTraitCard(trait: TraitCard, index: number) {
  return `<article class="trait-card">
<p class="trait-index">0${index + 1}</p>
<h3 class="trait-title">${escapeHtml(trait.title)}</h3>
<p class="trait-desc">${escapeHtml(trait.description)}</p>
${trait.evidence ? `<p class="trait-evidence">${escapeHtml(trait.evidence)}</p>` : ""}
</article>`;
}

function buildContactSection(name: string, note: string, items: ContactItem[]) {
  if (!note && !items.length) return "";
  return `<section class="contact" id="contact">
<h2 class="section-title">contact.</h2>
<div class="contact-layout">
<div class="contact-art" aria-hidden="true"></div>
<div>
${note ? `<p class="contact-copy">${escapeHtml(note)}</p>` : ""}
${items.length ? `<div class="contact-list">${items.map(buildContactItem).join("\n")}</div>` : ""}
</div>
</div>
</section>
<footer class="footer">
<span>${escapeHtml(name || "Portfolio")}</span>
<span>Growth Warm · ${new Date().getFullYear()}</span>
</footer>`;
}

function buildContactItem(item: ContactItem) {
  if (item.url) return `<a href="${escapeAttr(item.url)}">${escapeHtml(item.label)}</a>`;
  return `<span>${escapeHtml(item.label)}</span>`;
}

function buildHeroHeadline(data: ResumeData) {
  const headline = data.profile.headline?.trim();
  if (!headline) return "Growth\nStory";
  if (/AI|Agent|产品|工程|开发/i.test(headline)) return "AI Application\nBuilder";
  return "Growth\nStory";
}

function splitHeroHeadline(value: string) {
  const clean = value.trim();
  if (!clean) return ["Growth", "Story"];
  if (clean.includes("\n")) return clean.split(/\n+/).map((item) => item.trim()).filter(Boolean).slice(0, 3);
  if (clean.includes(" ")) return clean.split(/\s+/).filter(Boolean).slice(0, 3);
  if (clean.length > 8) return [clean.slice(0, Math.ceil(clean.length / 2)), clean.slice(Math.ceil(clean.length / 2))];
  return [clean];
}

function buildFallbackAbout(data: ResumeData) {
  const education = data.education?.[0];
  const background = compactText([education?.major, education?.degree]).replace(/\n/g, " / ");
  const project = data.projects?.[0]?.title || data.experiences?.[0]?.role || "项目实践";
  const target = data.profile.headline?.replace(/[。；;].*$/, "").trim();
  const parts = [
    background ? `相比单纯罗列经历，更希望用成长路径说明：如何从${background}训练出发，逐步形成系统拆解和边界意识。` : "相比单纯罗列经历，更希望用成长路径说明自己的能力形成过程。",
    target ? `目前关注${target}，并通过${project}这样的实践，把模糊想法拆成能运行、能验证、能持续迭代的原型。` : `通过${project}这样的实践，把模糊想法拆成能运行、能验证、能持续迭代的原型。`,
  ];
  return parts.join(" ");
}

function buildGrowthPath(data: ResumeData, composition?: GrowthWarmComposition): GrowthPathItem[] {
  if (composition?.growthPath?.length) {
    return composition.growthPath
      .map((item) => ({ period: item.period?.trim() || "", title: item.title?.trim() || "", description: item.description?.trim() || "" }))
      .filter((item) => item.period || item.title || item.description)
      .slice(0, 4);
  }

  const educationItems = (data.education || []).map((item) => ({
    period: formatPeriod(item.startDate, item.endDate),
    title: compactText([item.school, item.degree, item.major]).replace(/\n/g, " / "),
    description: compactText((item.highlights || []).slice(0, 2)) || data.profile.summary || "在系统学习中建立基础方法和问题拆解意识。",
  }));
  const experienceItems = (data.experiences || []).map((item) => ({
    period: formatPeriod(item.startDate, item.endDate),
    title: compactText([item.company, item.role]).replace(/\n/g, " / "),
    description: item.summary || compactText((item.highlights || []).slice(0, 2)),
  }));
  const projectItems = (data.projects || []).slice(0, 1).map((item) => ({
    period: item.period || "",
    title: item.title,
    description: item.summary || compactText((item.highlights || item.actions || []).slice(0, 2)),
  }));
  return [...educationItems, ...experienceItems, ...projectItems]
    .filter((item) => item.period || item.title || item.description)
    .slice(0, 4);
}

function buildProjectProofs(data: ResumeData, composition?: GrowthWarmComposition): ProjectProofView[] {
  const works = (data.works || [])
    .filter((work) => work.title || work.summary || work.imageUrl)
    .map((work, index) => buildWorkProof(work as ExtendedWork, `work:${index}`));
  const projects = (data.projects || [])
    .filter((project) => project.title || project.summary || project.result)
    .map((project, index) => buildProjectProof(project as ExtendedProject, `project:${index}`));
  let all = [...works, ...projects];
  const order = [...(composition?.selectedWorkTitles || []), ...(composition?.selectedProjectTitles || [])];
  if (order.length) {
    all = [...all].sort((a, b) => {
      const ai = order.indexOf(a.title);
      const bi = order.indexOf(b.title);
      if (ai === -1 && bi === -1) return 0;
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  }
  return all.slice(0, 4);
}

function buildWorkProof(work: ExtendedWork, ref: string): ProjectProofView {
  return {
    ref,
    title: work.title || "作品成果",
    period: work.period || work.type || "",
    summary: limitSentences(work.summary || "", 2),
    tags: (work.tags || []).filter(Boolean).join(" / "),
    imageUrl: sanitizeImageUrl(work.imageUrl),
    link: sanitizeUrl(work.link),
    imageAlt: work.title ? `${work.title} 作品图` : "作品图",
  };
}

function buildProjectProof(project: ExtendedProject, ref: string): ProjectProofView {
  return {
    ref,
    title: project.title || "项目经历",
    period: project.period || formatPeriod(project.startDate, project.endDate),
    summary: limitSentences(compactText([project.summary, ...(project.actions || []).slice(0, 1), project.result]), 2),
    tags: buildProjectTags(project),
    imageUrl: sanitizeImageUrl(project.imageUrl),
    link: sanitizeUrl(project.link),
    imageAlt: project.title ? `${project.title} 项目图` : "项目图",
  };
}

function buildProjectTags(project: ExtendedProject) {
  const stack = project.techStack;
  if (Array.isArray(stack)) return stack.filter(Boolean).join(" / ");
  if (typeof stack === "string") return stack.trim();
  return (project.tags || []).filter(Boolean).join(" / ");
}

function buildTraits(data: ResumeData, composition?: GrowthWarmComposition): TraitCard[] {
  if (composition?.traitCards?.length) {
    return composition.traitCards
      .map((trait) => ({ title: trait.title?.trim() || "", description: trait.description?.trim() || "", evidence: trait.evidence?.trim() || "" }))
      .filter((trait) => trait.title || trait.description || trait.evidence)
      .slice(0, 3);
  }
  return (data.traits || [])
    .map((trait) => ({ title: trait.title, description: trait.description, evidence: trait.evidence }))
    .filter((trait) => trait.title || trait.description || trait.evidence)
    .slice(0, 3);
}

function buildContactItems(data: ResumeData): ContactItem[] {
  const items: ContactItem[] = [];
  const email = data.profile.email?.trim();
  const phone = data.profile.phone?.trim();
  if (email) items.push({ label: email, url: `mailto:${email}` });
  if (phone) items.push({ label: phone });
  for (const link of data.profile.links || []) {
    const url = sanitizeUrl(link.url);
    if (link.label?.trim() && url) items.push({ label: link.label.trim(), url });
  }
  return items;
}

function buildContactNote(data: ResumeData) {
  const name = data.profile.name?.trim();
  const target = data.profile.headline?.trim();
  if (name && target) return `如果你想进一步了解${name}的项目经历、成长路径或可展示作品，可以通过以下方式联系。`;
  return "如果你想进一步了解我的项目经历、成长路径或可展示作品，可以通过以下方式联系。";
}

function compactText(parts: Array<string | undefined>) {
  return parts.map((part) => part?.trim()).filter(Boolean).join("\n");
}

function formatPeriod(startDate?: string, endDate?: string) {
  if (startDate && endDate) return `${startDate} - ${endDate}`;
  return startDate || endDate || "";
}

function limitSentences(value: string, maxSentences: number) {
  const cleaned = value.replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  const sentences = cleaned.match(/[^。！？.!?]+[。！？.!?]?/g)?.map((item) => item.trim()).filter(Boolean) || [cleaned];
  return sentences.slice(0, maxSentences).join("");
}

function sanitizeUrl(value?: string) {
  const url = value?.trim();
  if (!url) return undefined;
  if (/^(https?:\/\/|mailto:)/i.test(url)) return url;
  return undefined;
}

function sanitizeImageUrl(value?: string) {
  const url = value?.trim();
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  return undefined;
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;");
}

function escapeAttr(value: string) {
  return escapeHtml(value).replace(/'/g, "&#39;");
}
