import type { ResumeData, ResumeLink, TemplateImageOverride } from "@/types/resume";
import { escapeAttr, escapeHtml, firstName, htmlDocument } from "../shared.ts";
import type { HtmlTemplateRenderOptions } from "../shared.ts";
import { buildGrowthStoryViewModel } from "./view-model.ts";

type GrowthStoryViewModel = ReturnType<typeof buildGrowthStoryViewModel>;
type GrowthStoryTimelineItem = GrowthStoryViewModel["timeline"][number];
type GrowthStoryProject = GrowthStoryViewModel["featuredProjects"][number];

type Copy = {
  nav: {
    home: string;
    about: string;
    process: string;
    portfolio: string;
    strengths: string;
    contact: string;
  };
  cta: string;
  secondaryCta: string;
  metrics: {
    projects: string;
    timeline: string;
    methods: string;
  };
  aboutHeading: string;
  aboutSupport: string;
  processHeading: string;
  processIntro: string;
  portfolioHeading: string;
  portfolioIntro: string;
  strengthsHeading: string;
  strengthsIntro: string;
  caseLink: string;
  copyrightPrefix: string;
};

type TextCard = {
  title: string;
  description: string;
};

export function buildGrowthStoryHtml(data: ResumeData, options: HtmlTemplateRenderOptions = {}) {
  const view = buildGrowthStoryViewModel(data, { composition: options.composition });
  const copy = copyFor(view);
  const displayName = view.hero.name || "Ruby";
  const displayFirstName = firstName(displayName);
  const brandMark = displayFirstName.charAt(0) || displayName.charAt(0) || "R";
  const projects = [...view.featuredProjects, ...view.otherProjects];
  const processCards = buildProcessCards(view).slice(0, 4);
  const strengthCards = buildStrengthCards(view).slice(0, 3);
  const navItems = [
    { href: "#top", label: copy.nav.home, show: true },
    { href: "#about", label: copy.nav.about, show: view.timeline.length > 0 || Boolean(view.about) },
    { href: "#process", label: copy.nav.process, show: processCards.length > 0 },
    { href: "#portfolio", label: copy.nav.portfolio, show: projects.length > 0 },
    { href: "#strengths", label: copy.nav.strengths, show: strengthCards.length > 0 },
  ].filter((item) => item.show);
  const contactLinks = renderContactLinks(view.contactLinks);

  return htmlDocument({
    markerClass: "cf-html-growth-story",
    title: `${displayName} - 淡雅职业展示页`,
    styles: styles(),
    body: `<article class="page">
<header class="nav">
<a class="brand" href="#top"><span class="brand-mark">${escapeHtml(brandMark)}</span>${escapeHtml(displayFirstName)}</a>
<nav>${navItems.map((item) => `<a href="${item.href}">${escapeHtml(item.label)}</a>`).join("")}<a class="nav-cta" href="#contact">${escapeHtml(copy.nav.contact)}</a></nav>
</header>
<main id="top">
<div class="hero-wrap">
<section class="hero">
<div class="hero-copy">
<h1>${isChinese(view) ? "你好，我是" : "Hello, I'm"} <span>${escapeHtml(displayFirstName)}${isChinese(view) ? "。" : "."}</span></h1>
<p><strong>${escapeHtml(view.hero.headline || copy.aboutHeading)}</strong>${view.about ? `<br>${escapeHtml(view.about)}` : ""}</p>
<a class="button" href="#contact">${escapeHtml(copy.cta)}</a>
<div class="metrics">
<div><span><b>${projects.length}</b><span>${escapeHtml(copy.metrics.projects)}</span></span></div>
<div><span><b>${view.timeline.length}</b><span>${escapeHtml(copy.metrics.timeline)}</span></span></div>
<div><span><b>${processCards.length || strengthCards.length}</b><span>${escapeHtml(copy.metrics.methods)}</span></span></div>
</div>
</div>
${renderHeroFigure(view.hero.image, displayName)}
</section>
</div>
${renderAboutSection(view, copy)}
${processCards.length ? renderProcessSection(processCards, copy) : ""}
${projects.length ? renderPortfolioSection(projects, copy) : ""}
${strengthCards.length ? renderStrengthsSection(strengthCards, copy) : ""}
</main>
<footer class="footer" id="contact">
<div class="footer-inner">
<a class="brand" href="#top"><span class="brand-mark">${escapeHtml(brandMark)}</span>${escapeHtml(displayFirstName)}</a>
<nav>${navItems.filter((item) => item.href !== "#top").map((item) => `<a href="${item.href}">${escapeHtml(item.label)}</a>`).join("")}</nav>
<div class="contact-links">${contactLinks || `<span>${escapeHtml(copy.nav.contact)}</span>`}</div>
<div class="copyright">${escapeHtml(displayFirstName)} ${escapeHtml(copy.copyrightPrefix)} 2026</div>
</div>
</footer>
</article>`,
  });
}

function renderHeroFigure(image: TemplateImageOverride, name: string) {
  const src = sanitizeImageUrl(image.src);

  if (!src) {
    return `<figure class="hero-figure is-placeholder" aria-label="${escapeAttr(name)}"></figure>`;
  }

  return `<figure class="hero-figure"><img src="${escapeAttr(src)}" alt="${escapeAttr(image.alt || name)}"></figure>`;
}

function renderAboutSection(view: GrowthStoryViewModel, copy: Copy) {
  const pathItems = view.timeline.slice(0, 3);
  const fallbackCards = view.traits.slice(0, 3).map((trait) => ({
    period: trait.evidence || copy.nav.about,
    title: trait.title,
    description: trait.description,
  }));
  const cards = pathItems.length ? pathItems : fallbackCards;

  return `<section class="about-card" id="about">
<div class="path-list">${cards.map((item) => renderPathItem(item)).join("")}</div>
<div class="about">
<h2>${escapeHtml(copy.aboutHeading)}</h2>
<p>${escapeHtml(view.about || copy.aboutSupport)}</p>
<div class="about-actions"><a class="button" href="#contact">${escapeHtml(copy.cta)}</a>${view.featuredProjects.length ? `<a class="button ghost" href="#portfolio">${escapeHtml(copy.secondaryCta)}</a>` : ""}</div>
</div>
</section>`;
}

function renderPathItem(item: GrowthStoryTimelineItem | { period: string; title: string; description: string }) {
  return `<section class="path-item">
<span>${escapeHtml(item.period)}</span>
<div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></div>
</section>`;
}

function renderProcessSection(cards: TextCard[], copy: Copy) {
  return `<section class="section-gray" id="process">
<div class="process">
<div><h2>${escapeHtml(copy.processHeading)}</h2><p>${escapeHtml(copy.processIntro)}</p></div>
<div class="process-grid">${cards.map((card, index) => `<section class="step"><span class="step-icon">0${index + 1}</span><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.description)}</p></section>`).join("")}</div>
</div>
</section>`;
}

function renderPortfolioSection(projects: GrowthStoryProject[], copy: Copy) {
  return `<section class="portfolio" id="portfolio">
<div class="section-head"><h2>${escapeHtml(copy.portfolioHeading)}</h2><p>${escapeHtml(copy.portfolioIntro)}</p></div>
<div class="project-grid">${projects.slice(0, 6).map((project) => renderProject(project, copy)).join("")}</div>
</section>`;
}

function renderProject(project: GrowthStoryProject, copy: Copy) {
  const imageUrl = sanitizeImageUrl(project.image.src);
  const link = sanitizeUrl(project.link);

  return `<section class="project">
<div class="project-visual">${imageUrl ? `<img src="${escapeAttr(imageUrl)}" alt="${escapeAttr(project.image.alt || project.title)}">` : ""}</div>
<div class="project-body">
<small>${escapeHtml(project.period || "Case Study")}</small>
<h3>${escapeHtml(project.title)}</h3>
<p>${escapeHtml(project.summary)}</p>
${link ? `<a class="case-link" href="${escapeAttr(link)}">${escapeHtml(copy.caseLink)}</a>` : ""}
</div>
</section>`;
}

function renderStrengthsSection(cards: TextCard[], copy: Copy) {
  return `<section class="strengths-wrap" id="strengths">
<div class="strengths">
<div><h2>${escapeHtml(copy.strengthsHeading)}</h2><p>${escapeHtml(copy.strengthsIntro)}</p></div>
<div class="strength-cards">${cards.map((card, index) => `<section class="strength${index === 0 ? " active" : ""}"><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.description)}</p></section>`).join("")}</div>
</div>
</section>`;
}

function buildProcessCards(view: GrowthStoryViewModel): TextCard[] {
  const traitCards = view.traits.map((trait) => ({ title: trait.title, description: trait.description }));
  const timelineCards = view.timeline.map((item) => ({ title: item.title, description: item.description }));
  const projectCards = [...view.featuredProjects, ...view.otherProjects].slice(0, 2).map((project) => ({
    title: project.title,
    description: project.summary,
  }));

  return [...traitCards, ...timelineCards, ...projectCards].filter((card) => card.title || card.description);
}

function buildStrengthCards(view: GrowthStoryViewModel): TextCard[] {
  const skillCards = view.skills.map((group) => ({
    title: group.category,
    description: group.items.join(" · "),
  }));
  const traitCards = view.traits.map((trait) => ({
    title: trait.title,
    description: trait.evidence ? `${trait.description} ${trait.evidence}` : trait.description,
  }));

  return [...skillCards, ...traitCards].filter((card) => card.title && card.description);
}

function renderContactLinks(links: ResumeLink[]) {
  return links
    .map((link) => {
      const url = sanitizeUrl(link.url);
      if (!url) return "";
      return `<a href="${escapeAttr(url)}">${escapeHtml(link.label)}</a>`;
    })
    .join("");
}

function copyFor(view: GrowthStoryViewModel): Copy {
  if (!isChinese(view)) {
    return {
      nav: {
        home: "Home",
        about: "About",
        process: "Method",
        portfolio: "Work",
        strengths: "Strengths",
        contact: "Contact",
      },
      cta: "Say Hello",
      secondaryCta: "View Work",
      metrics: {
        projects: "Proof projects",
        timeline: "Growth stages",
        methods: "Methods",
      },
      aboutHeading: "A calm portfolio for a focused professional story.",
      aboutSupport: "The page turns education, experience, projects, and strengths into a readable career narrative.",
      processHeading: "Work Process",
      processIntro: "Selected signals from the resume are arranged into a clear path: background, proof, method, and direction.",
      portfolioHeading: "Portfolio",
      portfolioIntro: "Projects are shown as compact proof cards, keeping the visual rhythm light and easy to scan.",
      strengthsHeading: "What I Do",
      strengthsIntro: "Skills become service-like strengths, so the reader can understand the candidate quickly.",
      caseLink: "View Case",
      copyrightPrefix: "©",
    };
  }

  return {
    nav: {
      home: "首页",
      about: "关于我",
      process: "方法",
      portfolio: "项目",
      strengths: "能力",
      contact: "联系我",
    },
    cta: "联系我",
    secondaryCta: "查看项目",
    metrics: {
      projects: "项目证明",
      timeline: "成长阶段",
      methods: "能力方法",
    },
    aboutHeading: "把分散经历整理成清晰、可信的职业故事。",
    aboutSupport: "这里保留教育、实习与项目中的关键线索，让面试官更快理解候选人的成长路径和当前方向。",
    processHeading: "成长方法",
    processIntro: "从简历中提取背景、选择、实践和证明点，组织成适合淡雅职业模板的阅读节奏。",
    portfolioHeading: "项目证明",
    portfolioIntro: "项目以轻量卡片呈现，重点说明做过什么、解决什么问题，以及能证明哪些能力。",
    strengthsHeading: "能力结构",
    strengthsIntro: "技能与特质被整理为可扫描的能力说明，帮助面试官快速捕捉优势。",
    caseLink: "了解详情",
    copyrightPrefix: "©",
  };
}

function isChinese(view: GrowthStoryViewModel) {
  return /[\u4e00-\u9fff]/.test(
    [
      view.hero.name,
      view.hero.headline,
      view.about,
      ...view.timeline.map((item) => `${item.title} ${item.description}`),
      ...view.featuredProjects.map((item) => `${item.title} ${item.summary}`),
    ].join(""),
  );
}

function sanitizeUrl(value?: string) {
  const url = value?.trim();
  if (!url) return undefined;
  if (/^(https?:\/\/|mailto:|tel:|#)/i.test(url)) return url;
  return undefined;
}

function sanitizeImageUrl(value?: string) {
  const url = value?.trim();
  if (!url) return undefined;
  if (/^(https?:\/\/|data:image\/)/i.test(url)) return url;
  return undefined;
}

function styles() {
  return `<style>
*,*::before,*::after{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#fff;color:#132238;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",Arial,sans-serif}a{color:inherit;text-decoration:none}img{display:block;width:100%;height:100%;object-fit:cover}.page{min-height:100vh;overflow:hidden}.nav{position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;max-width:1080px;height:68px;margin:0 auto;padding:0 28px;font-size:12px;font-weight:700;color:#424e60}.brand{display:flex;align-items:center;gap:10px;font-size:19px;font-weight:950;color:#132238}.brand-mark{display:grid;width:34px;height:34px;place-items:center;border-radius:999px;background:#a53dff;color:#fff;font-size:14px;box-shadow:0 16px 34px rgba(165,61,255,.23)}.nav nav{display:flex;align-items:center;gap:26px}.nav-cta,.button{display:inline-flex;min-height:36px;align-items:center;justify-content:center;border-radius:4px;background:#a53dff;color:#fff;padding:0 18px;font-size:12px;font-weight:850;box-shadow:0 16px 32px rgba(165,61,255,.22)}.button.ghost{background:#fff;color:#a53dff;border:1px solid rgba(165,61,255,.35);box-shadow:none}.hero-wrap{position:relative;isolation:isolate}.hero-wrap::before{content:"";position:absolute;inset:-68px 0 0;z-index:-1;background:radial-gradient(circle at 69% 19%,rgba(241,219,255,.88),transparent 31%),radial-gradient(circle at 88% 38%,rgba(207,248,237,.74),transparent 26%)}.hero{display:grid;grid-template-columns:.96fr .88fr;gap:76px;align-items:center;max-width:1080px;margin:0 auto;padding:74px 28px 118px}.hero h1{margin:0;color:#132238;font-size:clamp(42px,6vw,56px);line-height:1.08;font-weight:950;letter-spacing:0}.hero h1 span{display:block}.hero p{max-width:585px;margin:24px 0 0;color:#556070;font-size:15px;line-height:1.78}.hero p strong{display:block;margin-bottom:8px;color:#132238;font-size:17px}.hero .button{margin-top:30px}.metrics{display:grid;width:min(480px,100%);grid-template-columns:repeat(3,minmax(0,1fr));margin-top:58px;overflow:hidden;border-radius:6px;background:rgba(241,219,255,.78)}.metrics>div{display:grid;place-items:center;min-height:76px;border-right:1px solid rgba(255,255,255,.72);text-align:center}.metrics>div:last-child{border-right:0}.metrics b{display:block;color:#424e60;font-size:22px;line-height:1.1}.metrics span span{display:block;margin-top:4px;color:#697484;font-size:11px}.hero-figure{height:390px;margin:0;overflow:hidden;border-radius:24px;background:#eef0f3;box-shadow:0 28px 100px rgba(43,56,76,.11)}.hero-figure.is-placeholder{background:linear-gradient(135deg,#f6f2fb,#e8ecef)}.about-card{position:relative;z-index:2;display:grid;grid-template-columns:.82fr 1fr;gap:54px;max-width:900px;margin:-54px auto 0;padding:50px 60px;border-radius:8px;background:#fff;box-shadow:0 36px 105px rgba(43,56,76,.11)}.path-list{display:grid;gap:14px;align-content:start}.path-item{display:grid;grid-template-columns:120px 1fr;gap:18px;min-height:92px;padding:18px 20px;border-radius:8px;background:rgba(241,219,255,.42)}.path-item span{color:#a53dff;font-size:12px;font-weight:850}.path-item h3{margin:0;color:#132238;font-size:14px;line-height:1.4}.path-item p{margin:7px 0 0;color:#697484;font-size:12px;line-height:1.58}.about h2,.process h2,.portfolio h2,.strengths h2{margin:0;color:#132238;font-size:30px;line-height:1.16;font-weight:950}.about p,.process p,.portfolio p,.strengths p,.project p{color:#556070;line-height:1.76}.about p{margin:18px 0 0;font-size:14px}.about-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}.section-gray{margin-top:-38px;padding:164px 0 92px;background:#eef0f3}.process{display:grid;grid-template-columns:.82fr 1.18fr;gap:76px;max-width:900px;margin:0 auto;padding:0 28px}.process>div:first-child p,.strengths>div:first-child p{margin-top:18px;font-size:14px}.process-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.step{min-height:176px;padding:26px 24px;border-radius:8px;background:#fff}.step-icon{display:grid;width:52px;height:52px;place-items:center;border-radius:6px;background:rgba(241,219,255,.7);color:#a53dff;font-size:18px;font-weight:950}.step h3{margin:20px 0 0;color:#132238;font-size:15px;line-height:1.35}.step p{margin:10px 0 0;font-size:12px}.portfolio{max-width:980px;margin:0 auto;padding:88px 40px}.section-head{max-width:620px;margin:0 auto;text-align:center}.section-head p{margin:16px auto 0;font-size:14px}.project-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;margin-top:44px}.project{display:flex;min-height:402px;overflow:hidden;flex-direction:column;border:1px solid #e6e8eb;border-radius:6px;background:#fff}.project-visual{height:180px;background:linear-gradient(135deg,#f4f5f7,#e4e6ea)}.project-body{display:flex;flex:1;flex-direction:column;padding:22px}.project small{color:#87909d;font-size:10px;font-weight:850;letter-spacing:.06em;text-transform:uppercase}.project h3{margin:10px 0 0;color:#132238;font-size:16px;line-height:1.36}.project p{margin:12px 0 0;font-size:13px}.case-link{align-self:flex-start;margin-top:auto;border:1px solid rgba(165,61,255,.3);border-radius:4px;color:#a53dff;padding:8px 12px;font-size:12px;font-weight:850}.strengths-wrap{padding:88px 0;background:#eef0f3}.strengths{display:grid;grid-template-columns:.78fr 1fr;gap:76px;max-width:900px;margin:0 auto;padding:0 28px}.strength-cards{display:grid;gap:18px}.strength{position:relative;min-height:108px;padding:26px 30px;border-radius:7px;background:#fff;box-shadow:0 30px 80px rgba(28,25,25,.08)}.strength.active::before{content:"";position:absolute;inset:0 auto 0 0;width:5px;border-radius:7px 0 0 7px;background:#a53dff}.strength h3{margin:0;color:#132238;font-size:16px}.strength p{margin:10px 0 0;font-size:13px}.footer{background:#2b384c;color:#fff}.footer-inner{display:grid;grid-template-columns:auto 1fr auto auto;gap:28px;align-items:center;max-width:980px;min-height:160px;margin:0 auto;padding:36px 40px}.footer .brand{color:#fff}.footer nav,.contact-links{display:flex;flex-wrap:wrap;gap:18px;color:rgba(255,255,255,.74);font-size:12px}.copyright{color:rgba(255,255,255,.52);font-size:12px}@media(max-width:860px){.nav{height:auto;padding:20px 24px}.nav nav{display:none}.hero{grid-template-columns:1fr;gap:36px;padding:54px 24px 96px}.hero h1{font-size:42px}.hero-figure{height:320px}.metrics{margin-top:36px}.about-card{grid-template-columns:1fr;margin:0 20px;padding:28px}.path-item{grid-template-columns:1fr;gap:8px}.section-gray{margin-top:0;padding:76px 0}.process,.strengths{grid-template-columns:1fr;gap:32px}.process-grid,.project-grid{grid-template-columns:1fr}.portfolio{padding:70px 24px}.footer-inner{grid-template-columns:1fr;min-height:0;padding:40px 24px}}</style>`;
}
