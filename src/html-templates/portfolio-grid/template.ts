import { buildPortfolioGridViewModel } from "../../templates/portfolio-grid/portfolio-grid-adapter.ts";
import type { ResumeData } from "@/types/resume";
import { escapeAttr, escapeHtml, htmlDocument } from "../shared.ts";
import type { HtmlTemplateRenderOptions } from "../shared.ts";

export function buildPortfolioGridHtml(data: ResumeData, options: HtmlTemplateRenderOptions = {}) {
  const view = buildPortfolioGridViewModel(data, { templateId: "portfolio-grid", imageOverrides: {}, hiddenModuleIds: [], composition: options.composition });
  const works = [...view.featuredWorks, ...view.otherWorks];
  const rows = works.length ? works : view.caseStudies.map((project) => ({
    id: project.id,
    title: project.title,
    type: project.role || "Project",
    summary: project.summary,
    link: project.link,
    tags: project.tags,
    source: "project" as const,
    sourceIndex: project.sourceIndex,
    image: { src: project.imageUrl || view.hero.image.src, alt: project.title },
  }));

  return htmlDocument({
    markerClass: "cf-html-portfolio-grid",
    title: `${view.hero.name} - 多巴胺作品展示页`,
    styles: styles(),
    body: `<article class="page">
<header><a class="tab yellow" href="#top">Home</a><a class="tab blue" href="#works">Work</a><a class="tab red" href="#contact">About</a></header>
<main id="top">
<section class="hero"><div><h1>Portfolio</h1><span>06</span></div><p>${escapeHtml(view.hero.name)}</p></section>
<section id="works">${rows.map((work, index) => `<section class="work-row"><aside><div class="row-meta"><span>Project ${String(index + 1).padStart(2, "0")}</span><span>${escapeHtml(work.title)}</span></div><div><p>${escapeHtml(work.summary || view.hero.summary)}</p>${work.tags?.length ? `<strong>${escapeHtml(work.tags.slice(0, 4).join(" / "))}</strong>` : ""}${work.link ? `<a href="${escapeAttr(work.link)}">View case study →</a>` : `<span class="disabled">View case study →</span>`}</div></aside><figure class="${panelClass(index)}"><div class="${textureClass(index)}"></div>${imageClass(index) === "hidden" ? "" : `<img class="${imageClass(index)}" src="${escapeAttr(work.image.src)}" alt="${escapeAttr(work.image.alt || work.title)}">`}</figure></section>`).join("")}</section>
${view.skills.length ? `<section class="signals"><aside><p>Signals</p></aside><div>${view.skills.map((group) => `<section><h2>${escapeHtml(group.category)}</h2><p>${escapeHtml(group.items.join(" · "))}</p></section>`).join("")}</div></section>` : ""}
<section class="contact" id="contact"><div></div><h2>Let's work together</h2></section>
<section class="mess"><h2>Make a mess with me</h2></section>
<footer><span>© 2026</span><nav><a href="#top">Home</a><a href="#works">Work</a><a href="#contact">About</a></nav><div><span>${escapeHtml(view.hero.name)}</span>${view.contactLinks.slice(0, 2).map((link) => `<a href="${escapeAttr(link.url)}">${escapeHtml(link.label)}</a>`).join("")}</div></footer>
</main>
</article>`,
  });
}

function styles() {
  return `<style>
*,*::before,*::after{box-sizing:border-box}body{margin:0;background:#dce9ff;color:#101010;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}a{color:inherit;text-decoration:none}img{display:block;object-fit:cover}.page{min-height:100vh}header{position:fixed;right:16px;top:0;z-index:20;display:flex;align-items:flex-start;gap:4px;font-size:10px;font-weight:900}.tab{display:grid;width:64px;height:64px;place-items:center;border-radius:0 0 999px 999px;padding-top:8px}.yellow{background:#ffc400}.blue{background:#1f49ff;color:white}.red{background:#ff3108;color:white}.hero{padding:256px 24px 24px}.hero div{display:flex;align-items:flex-end;gap:12px}.hero h1{margin:0;color:#ff3108;font-size:clamp(4.8rem,15vw,13rem);line-height:.72;font-weight:900}.hero span{margin-bottom:36px;color:#ff3108;font-size:60px;font-weight:900}.hero p{max-width:360px;margin:12px 0 0;font-size:12px;font-weight:900;text-transform:uppercase}.work-row{display:grid;grid-template-columns:31vw 1fr;border-top:1px solid rgba(16,16,16,.1)}.work-row aside{display:flex;min-height:620px;flex-direction:column;justify-content:space-between;background:white;padding:20px}.row-meta{display:grid;grid-template-columns:1fr 1.2fr;gap:16px;font-size:10px;font-weight:900;text-transform:uppercase}.row-meta span:last-child{text-align:right;text-transform:none}.work-row aside p{max-width:320px;font-size:16px;font-weight:800;line-height:1.25}.work-row aside strong{display:block;margin-top:20px;color:#1f49ff;font-size:12px;text-transform:uppercase}.work-row aside a,.disabled{display:inline-block;margin-top:24px;color:#1f49ff;font-size:14px;font-weight:900}.work-row figure{position:relative;margin:0;min-height:620px;overflow:hidden}.panel-0{background:#dfff00}.panel-1{background:#7a3f12}.panel-2{background:#fff70a}.panel-3{background:#b6d9f2}.panel-4{background:#dce9ff}.panel-5{background:#edff00}.texture{position:absolute;inset:0}.texture-0{background:radial-gradient(circle at 18% 18%,#ff3ecb 0 9%,transparent 20%),radial-gradient(circle at 78% 82%,#ff3ecb 0 8%,transparent 19%),linear-gradient(125deg,rgba(255,255,0,.35),transparent 48%);mix-blend-mode:multiply}.texture-1{background:radial-gradient(circle at 50% 50%,rgba(255,196,0,.18),transparent 35%)}.texture-2{background:repeating-linear-gradient(25deg,rgba(255,255,255,.4) 0 5px,transparent 5px 17px)}.texture-3{background:radial-gradient(circle at 60% 25%,rgba(255,255,255,.85),transparent 14%),radial-gradient(circle at 20% 60%,rgba(174,93,25,.45),transparent 15%)}.texture-4{background:repeating-radial-gradient(ellipse at center,transparent 0 26px,#1f49ff 27px 31px,transparent 32px 72px)}.texture-5{background:linear-gradient(90deg,rgba(0,0,0,.06),transparent),repeating-linear-gradient(80deg,rgba(0,0,0,.12) 0 3px,transparent 3px 20px);mix-blend-mode:multiply}.work-img{position:absolute;object-fit:cover;box-shadow:0 14px 48px rgba(0,0,0,.22)}.img-0{left:10%;top:18%;width:64%;height:48%;filter:grayscale(1)}.img-1{left:50%;top:50%;width:46%;height:56%;transform:translate(-50%,-50%);filter:grayscale(1)}.img-3{left:18%;top:18%;width:48%;height:66%}.img-5{left:13%;top:12%;width:62%;height:68%;filter:grayscale(1);mix-blend-mode:multiply}.signals{display:grid;grid-template-columns:31vw 1fr;background:#dce9ff}.signals aside{background:white;padding:32px 20px}.signals aside p{margin:0;font-size:10px;font-weight:900;text-transform:uppercase}.signals>div{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:48px}.signals section{border-top:4px solid #ff3108;padding-top:16px}.signals h2{margin:0;color:#1f49ff;font-size:32px}.signals p{font-size:14px;font-weight:800;line-height:1.7}.contact{position:relative;overflow:hidden;background:#dce9ff;padding:112px 24px;text-align:center}.contact div{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#00a825 0 22px,transparent 22px 58px)}.contact h2{position:relative;max-width:960px;margin:0 auto;background:#dce9ff;padding:64px 0;color:#1f49ff;font-size:88px;line-height:1;font-weight:900}.mess{position:relative;overflow:hidden;min-height:300px;background:#f4eee3;padding:80px 24px;text-align:center}.mess::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(255,196,0,.35),transparent 28%),linear-gradient(170deg,transparent 0 62%,rgba(137,79,31,.25) 62% 68%,transparent 68%)}.mess h2{position:relative;margin:0;color:#8a582d;font-size:72px;font-weight:900}footer{display:flex;min-height:220px;align-items:flex-end;justify-content:space-between;background:white;padding:40px 24px;font-size:12px;font-weight:800}footer nav{display:flex;gap:20px}footer div{display:flex;flex-direction:column;align-items:flex-end;gap:4px}@media(max-width:820px){.hero{padding-top:160px}.hero span{font-size:40px}.work-row,.signals{grid-template-columns:1fr}.work-row aside,.work-row figure{min-height:360px}.signals>div{grid-template-columns:1fr;padding:32px 24px}.contact h2{font-size:48px}.mess h2{font-size:42px}footer{align-items:flex-start;flex-direction:column;gap:24px}footer div{align-items:flex-start}}</style>`;
}

function panelClass(index: number) {
  return `panel-${index % 6}`;
}

function textureClass(index: number) {
  return `texture texture-${index % 6}`;
}

function imageClass(index: number) {
  if ([2, 4].includes(index % 6)) return "hidden";
  return `work-img img-${index % 6}`;
}
