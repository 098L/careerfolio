import { buildGrowthStoryViewModel } from "../../templates/growth-story/growth-story-adapter.ts";
import type { ResumeData } from "@/types/resume";
import { escapeAttr, escapeHtml, firstName, htmlDocument, linkList } from "../shared.ts";
import type { HtmlTemplateRenderOptions } from "../shared.ts";

export function buildGrowthStoryHtml(data: ResumeData, options: HtmlTemplateRenderOptions = {}) {
  const view = buildGrowthStoryViewModel(data, { templateId: "growth-story", imageOverrides: {}, hiddenModuleIds: [], composition: options.composition });
  const projects = [...view.featuredProjects, ...view.otherProjects];
  const processCards = [
    ...view.traits.slice(0, 2).map((trait) => ({ title: trait.title, description: trait.description })),
    ...view.timeline.slice(0, 2).map((item) => ({ title: item.title, description: item.description })),
  ].slice(0, 4);

  return htmlDocument({
    markerClass: "cf-html-growth-story",
    title: `${view.hero.name} - 淡雅职业展示页`,
    styles: styles(),
    body: `<article class="page">
<header class="nav">
<a class="brand" href="#top"><span>${escapeHtml(view.hero.name.charAt(0))}</span>${escapeHtml(firstName(view.hero.name))}</a>
<nav><a href="#about">About</a><a href="#process">Process</a><a href="#portfolio">Portfolio</a><a class="nav-cta" href="#contact">Contact</a></nav>
</header>
<main id="top">
<section class="hero">
<div>
<h1>Hello, I'm <span>${escapeHtml(view.hero.name)}</span></h1>
<p><strong>${escapeHtml(view.hero.headline)}</strong> ${escapeHtml(view.about)}</p>
<a class="button" href="#contact">Say Hello!</a>
<div class="metrics"><div><b>${view.timeline.length}</b><span>Story points</span></div><div><b>${projects.length}</b><span>Projects</span></div><div><b>${view.skills.length}</b><span>Skill groups</span></div></div>
</div>
<figure><img src="${escapeAttr(view.hero.image.src)}" alt="${escapeAttr(view.hero.image.alt || view.hero.name)}"></figure>
</section>
<section class="about-card" id="about">
<figure><img src="${escapeAttr(view.contactImage.src)}" alt="${escapeAttr(view.contactImage.alt || "contact image")}"></figure>
<div><h2>I am a professional learner, builder, and AI product candidate.</h2><p>${escapeHtml(view.about)}</p>${view.traits.map((trait) => `<section class="trait"><h3>${escapeHtml(trait.title)}</h3><p>${escapeHtml(trait.description)}</p>${trait.evidence ? `<strong>${escapeHtml(trait.evidence)}</strong>` : ""}</section>`).join("")}</div>
</section>
<section class="process" id="process"><div><h2>Work Process</h2><p>This template turns a scattered resume into a readable story: background, choices, proof, and current direction.</p></div><div class="process-grid">${processCards.map((card, index) => `<section><span>${index + 1}</span><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.description)}</p></section>`).join("")}</div></section>
<section class="portfolio" id="portfolio"><div class="section-head"><h2>Portfolio</h2><p>Projects become proof cards. Extra content continues below instead of being dropped.</p></div><div class="project-grid">${projects.map((project) => `<section class="project"><img src="${escapeAttr(project.image.src)}" alt="${escapeAttr(project.image.alt || project.title)}"><div><small>${escapeHtml(project.period || "Case Study")}</small><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.summary)}</p></div></section>`).join("")}</div></section>
<section class="skills"><div><h2>What I do?</h2><p>Skills and experiences are shown as service-like strengths, which makes a student profile easier to scan.</p></div><div>${view.skills.slice(0, 3).map((group, index) => `<section class="${index === 0 ? "active" : ""}"><h3>${escapeHtml(group.category)}</h3><p>${escapeHtml(group.items.join(" · "))}</p></section>`).join("")}</div></section>
<footer id="contact"><a class="brand" href="#top"><span>${escapeHtml(view.hero.name.charAt(0))}</span>${escapeHtml(firstName(view.hero.name))}</a><nav>${linkList(view.contactLinks)}</nav></footer>
</main>
</article>`,
  });
}

function styles() {
  return `<style>
*,*::before,*::after{box-sizing:border-box}body{margin:0;background:#fff;color:#132238;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}a{color:inherit;text-decoration:none}.page{min-height:100vh}.nav{max-width:1280px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;padding:24px 40px;font-size:14px}.brand{display:flex;align-items:center;gap:12px;font-size:24px;font-weight:900}.brand span{display:grid;width:36px;height:36px;place-items:center;border-radius:999px;background:#a53dff;color:white;font-size:16px}.nav nav{display:flex;align-items:center;gap:32px;font-weight:700;color:#333}.nav-cta,.button{border-radius:4px;background:#a53dff;color:white;padding:12px 20px;font-weight:800}.hero{position:relative;overflow:hidden;isolation:isolate;display:grid;grid-template-columns:.9fr .8fr;gap:48px;align-items:center;max-width:1280px;margin:0 auto;padding:120px 40px 128px}.hero::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 72% 20%,rgba(237,216,255,.75),transparent 34%),radial-gradient(circle at 86% 42%,rgba(196,245,233,.62),transparent 28%)}.hero h1{max-width:760px;margin:0;font-size:72px;line-height:1.05;font-weight:900}.hero h1 span{display:block}.hero p{max-width:680px;margin:28px 0 0;color:#556070;font-size:18px;line-height:1.8}.hero p strong{color:#132238}.button{display:inline-flex;margin-top:32px}.metrics{display:grid;grid-template-columns:repeat(3,1fr);max-width:660px;margin-top:40px;overflow:hidden;border:1px solid white;border-radius:6px;background:rgba(237,216,255,.55);text-align:center}.metrics div{padding:20px;border-right:1px solid rgba(255,255,255,.8)}.metrics div:last-child{border-right:0}.metrics b{display:block;color:#424e60;font-size:26px}.metrics span{color:#697484;font-size:14px}.hero figure{margin:0;aspect-ratio:536/636;overflow:hidden;border-radius:25px;background:white;box-shadow:0 24px 116px rgba(43,56,76,.09)}img{display:block;width:100%;height:100%;object-fit:cover}.about-card{max-width:1024px;margin:-48px auto 0;position:relative;display:grid;grid-template-columns:.85fr 1fr;gap:40px;border-radius:8px;background:white;padding:48px;box-shadow:0 36px 105px rgba(43,56,76,.1)}.about-card figure{margin:0;aspect-ratio:424/468;overflow:hidden;border-radius:8px;background:#f0f1f3}.about-card h2,.process h2,.portfolio h2,.skills h2{margin:0;font-size:44px;line-height:1.14;font-weight:900}.about-card p,.process p,.portfolio p,.skills p,.project p{color:#556070;line-height:1.75}.trait{margin-top:18px;border-left:4px solid #a53dff;padding-left:16px}.trait h3{margin:0;font-weight:900}.trait strong{display:block;margin-top:4px;color:#a53dff;font-size:12px}.process,.skills{display:grid;grid-template-columns:.8fr 1fr;gap:56px;margin-top:80px;padding:96px 40px;background:#f0f1f3}.process>*,.skills>*{max-width:640px}.process{justify-content:center}.process-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}.process-grid section{border-radius:12px;background:white;padding:32px}.process-grid span{display:grid;width:64px;height:64px;place-items:center;border-radius:6px;background:rgba(237,216,255,.65);color:#a53dff;font-size:24px;font-weight:900}.process-grid h3,.project h3,.skills h3{margin:28px 0 0;font-size:22px;font-weight:900}.portfolio{max-width:1280px;margin:0 auto;padding:96px 40px}.section-head{text-align:center;max-width:680px;margin:0 auto}.project-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:56px}.project{overflow:hidden;border:1px solid #e6e8eb;border-radius:8px;background:white}.project img{aspect-ratio:424/248}.project div{padding:24px}.project small{color:#87909d;font-size:12px;font-weight:800;text-transform:uppercase}.project h3{margin-top:8px;font-size:19px}.project p{font-size:14px}.skills{margin-top:0}.skills section{position:relative;margin-bottom:24px;border-radius:6px;background:white;padding:32px;box-shadow:0 32px 96px rgba(28,25,25,.08)}.skills section.active::before{content:"";position:absolute;inset:0 auto 0 0;width:5px;border-radius:6px 0 0 6px;background:#a53dff}footer{display:flex;align-items:center;justify-content:space-between;padding:64px 40px;background:#2b384c;color:white}footer nav{display:flex;gap:20px;font-size:14px}@media(max-width:820px){.nav nav{display:none}.nav,.hero,.portfolio,footer{padding-left:24px;padding-right:24px}.hero,.about-card,.process,.skills{grid-template-columns:1fr}.hero h1{font-size:48px}.about-card{margin:0 24px;padding:28px}.project-grid,.process-grid{grid-template-columns:1fr}footer{align-items:flex-start;flex-direction:column;gap:24px}}</style>`;
}
