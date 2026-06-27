import type { ResumeData, TemplateOverrides } from "@/types/resume";

import { buildGrowthStoryViewModel } from "./growth-story-adapter";

type GrowthStoryTemplateProps = {
  data: ResumeData;
  overrides?: TemplateOverrides;
  editable?: boolean;
  onEditProfile?: (field: "name" | "headline" | "summary" | "location", currentValue: string) => void;
  onEditExperience?: (index: number, field: "summary", currentValue: string) => void;
  onEditProject?: (index: number, field: "summary" | "result", currentValue: string) => void;
  onReplaceImage?: (slotId: string, currentSrc: string) => void;
  onRestoreImage?: (slotId: string) => void;
  onHideModule?: (moduleId: string) => void;
  onDeleteProject?: (index: number) => void;
  onDeleteExperience?: (index: number) => void;
  onAddProject?: () => void;
  onAddExperience?: () => void;
};

export function GrowthStoryTemplate({
  data,
  editable = false,
  onAddExperience,
  onAddProject,
  onDeleteProject,
  onEditProfile,
  onEditProject,
  onHideModule,
  onReplaceImage,
  onRestoreImage,
  overrides,
}: GrowthStoryTemplateProps) {
  const viewModel = buildGrowthStoryViewModel(data, overrides);
  const processCards = buildProcessCards(viewModel);

  return (
    <article className="min-h-screen bg-white text-[#132238]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 text-sm md:px-10">
        <a className="flex items-center gap-3 font-black text-2xl" href="#top">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#a53dff] text-base text-white">
            {viewModel.hero.name.charAt(0)}
          </span>
          {firstName(viewModel.hero.name)}
        </a>
        <nav className="hidden items-center gap-8 font-semibold text-[#333] md:flex" aria-label="Growth Story sections">
          <a href="#about">About</a>
          <a href="#process">Process</a>
          <a href="#portfolio">Portfolio</a>
          <a className="rounded-[4px] bg-[#a53dff] px-5 py-3 text-white" href="#contact">
            Contact
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_20%,rgba(237,216,255,0.75),transparent_34%),radial-gradient(circle_at_86%_42%,rgba(196,245,233,0.62),transparent_28%)]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-24 pt-24 md:grid-cols-[0.9fr_0.8fr] md:px-10 md:pb-32 md:pt-32">
            <div>
              <h1 className="max-w-2xl text-5xl font-black leading-[1.05] tracking-normal md:text-7xl">
                Hello, I’m
                <span className="block">{viewModel.hero.name}</span>
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-8 text-[#556070]">
                <strong className="font-semibold text-[#132238]">{viewModel.hero.headline}</strong>
                {` ${viewModel.about}`}
              </p>
              <EditButton
                editable={editable}
                label="编辑介绍"
                onClick={() => onEditProfile?.("summary", viewModel.about)}
              />
              <a className="mt-8 inline-flex rounded-[4px] bg-[#a53dff] px-6 py-3 font-bold text-white" href="#contact">
                Say Hello!
              </a>
              <div className="mt-10 grid max-w-2xl grid-cols-3 overflow-hidden rounded-[6px] border border-white bg-[rgba(237,216,255,0.55)] text-center">
                <Metric value={String(viewModel.timeline.length)} label="Story points" />
                <Metric value={String(viewModel.featuredProjects.length + viewModel.otherProjects.length)} label="Projects" />
                <Metric value={String(viewModel.skills.length)} label="Skill groups" />
              </div>
            </div>

            <div className="relative mx-auto aspect-[536/636] w-full max-w-[536px] overflow-hidden rounded-[25px] bg-white shadow-[0_24px_116px_rgba(43,56,76,0.09)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={viewModel.hero.image.alt || ""} className="h-full w-full object-cover" src={viewModel.hero.image.src} />
              <ImageEditControls
                editable={editable}
                onReplace={() => onReplaceImage?.("hero", viewModel.hero.image.src)}
                onRestore={() => onRestoreImage?.("hero")}
              />
            </div>
          </div>
        </section>

        <section className="relative mx-auto -mt-12 grid max-w-5xl gap-10 rounded-[8px] bg-white p-8 shadow-[0_36px_105px_rgba(43,56,76,0.1)] md:grid-cols-[0.85fr_1fr] md:p-12" id="about">
          <div>
            <div className="relative aspect-[424/468] overflow-hidden rounded-[8px] bg-[#f0f1f3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={viewModel.contactImage.alt || ""} className="h-full w-full object-cover" src={viewModel.contactImage.src} />
              <ImageEditControls
                editable={editable}
                onReplace={() => onReplaceImage?.("contact", viewModel.contactImage.src)}
                onRestore={() => onRestoreImage?.("contact")}
              />
            </div>
          </div>
          <div className="self-center">
            <h2 className="text-4xl font-black leading-tight">I am a professional learner, builder, and AI product candidate.</h2>
            <p className="mt-6 text-lg leading-8 text-[#556070]">{viewModel.about}</p>
            {viewModel.traits.length > 0 ? (
              <div className="mt-7 grid gap-3">
                {viewModel.traits.map((trait) => (
                  <section className="border-l-4 border-[#a53dff] pl-4" key={trait.title}>
                    <h3 className="font-black">{trait.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-[#556070]">{trait.description}</p>
                    {trait.evidence ? <p className="mt-1 text-xs font-bold text-[#a53dff]">{trait.evidence}</p> : null}
                  </section>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <section className="mt-20 bg-[#f0f1f3] py-24" id="process">
          <div className="mx-auto grid max-w-7xl gap-14 px-6 md:grid-cols-[0.8fr_1fr] md:px-10">
            <div className="self-center">
              <h2 className="text-4xl font-black md:text-5xl">Work Process</h2>
              <p className="mt-6 max-w-xl text-lg leading-8 text-[#697484]">
                This template turns a scattered resume into a readable story: background, choices, proof, and current direction.
              </p>
              <EditButton editable={editable} label="增加经历" onClick={() => onAddExperience?.()} />
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {processCards.map((card, index) => (
                <section className={`rounded-[12px] bg-white p-8 ${index % 2 === 1 ? "md:translate-y-6" : ""}`} key={card.title}>
                  <div className="grid h-16 w-16 place-items-center rounded-[6px] bg-[rgba(237,216,255,0.65)] text-2xl font-black text-[#a53dff]">
                    {index + 1}
                  </div>
                  <h3 className="mt-8 text-xl font-black">{card.title}</h3>
                  <p className="mt-3 leading-7 text-[#556070]">{card.description}</p>
                </section>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-24 md:px-10" id="portfolio">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl font-black md:text-5xl">Portfolio</h2>
            <p className="mt-5 text-[#697484]">
              Projects become proof cards. Extra content continues below instead of being dropped.
            </p>
          </div>

          {viewModel.featuredProjects.length || viewModel.otherProjects.length ? (
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {[...viewModel.featuredProjects, ...viewModel.otherProjects].map((project) => (
                <section className="overflow-hidden rounded-[8px] border border-[#e6e8eb] bg-white" key={project.id}>
                  <div className="relative aspect-[424/248] bg-[#f0f1f3]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={project.image.alt || ""} className="h-full w-full object-cover" src={project.image.src} />
                    <ImageEditControls
                      editable={editable}
                      onReplace={() => onReplaceImage?.(project.id, project.image.src)}
                      onRestore={() => onRestoreImage?.(project.id)}
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-bold uppercase text-[#87909d]">{project.period || "Case Study"}</p>
                    <h3 className="mt-2 text-lg font-black">{project.title}</h3>
                    <p className="mt-3 line-clamp-4 text-sm leading-6 text-[#556070]">{project.summary}</p>
                    <ProjectActions
                      editable={editable}
                      onDelete={() => onDeleteProject?.(project.sourceIndex)}
                      onEdit={() => onEditProject?.(project.sourceIndex, "summary", project.summary)}
                      onHide={() => onHideModule?.(project.id)}
                    />
                  </div>
                </section>
              ))}
            </div>
          ) : null}
          <div className="mt-10 text-center">
            <EditButton editable={editable} label="增加项目" onClick={() => onAddProject?.()} />
          </div>
        </section>

        <section className="bg-[#f0f1f3] py-24">
          <div className="mx-auto grid max-w-7xl gap-14 px-6 md:grid-cols-[0.8fr_1fr] md:px-10">
            <div className="self-center">
              <h2 className="text-4xl font-black md:text-5xl">What I do?</h2>
              <p className="mt-6 max-w-xl text-lg leading-8 text-[#87909d]">
                Skills and experiences are shown as service-like strengths, which makes a student profile easier to scan.
              </p>
            </div>
            <div className="grid gap-6">
              {viewModel.skills.slice(0, 3).map((group, index) => (
                <section className="relative rounded-[6px] bg-white p-8 shadow-[0_32px_96px_rgba(28,25,25,0.08)]" key={group.category}>
                  {index === 0 ? <span className="absolute inset-y-0 left-0 w-[5px] rounded-l-[6px] bg-[#a53dff]" /> : null}
                  <h3 className="text-2xl font-black">{group.category}</h3>
                  <p className="mt-3 leading-7 text-[#424e60]">{group.items.join(" · ")}</p>
                </section>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#2b384c] py-16 text-white" id="contact">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 md:flex-row md:items-center md:justify-between md:px-10">
            <a className="flex items-center gap-3 font-black text-2xl" href="#top">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#a53dff] text-sm">{viewModel.hero.name.charAt(0)}</span>
              {firstName(viewModel.hero.name)}
            </a>
            <div className="flex flex-wrap gap-5 text-sm">
              {viewModel.contactLinks.map((link) => (
                <a href={link.url} key={`${link.label}-${link.url}`}>
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-r border-white/80 px-4 py-5 last:border-r-0">
      <strong className="block text-2xl font-black text-[#424e60]">{value}</strong>
      <span className="text-sm text-[#697484]">{label}</span>
    </div>
  );
}

function buildProcessCards(viewModel: ReturnType<typeof buildGrowthStoryViewModel>) {
  const timelineCards = viewModel.timeline.slice(0, 2).map((item) => ({
    title: item.title,
    description: item.description,
  }));
  const traitCards = viewModel.traits.slice(0, 2).map((trait) => ({
    title: trait.title,
    description: trait.description,
  }));

  return [...traitCards, ...timelineCards].slice(0, 4);
}

function EditButton({ editable, label, onClick }: { editable: boolean; label: string; onClick?: () => void }) {
  if (!editable) {
    return null;
  }

  return (
    <button className="mt-3 rounded-[4px] border border-[#a53dff] px-3 py-1 text-xs font-bold text-[#a53dff]" onClick={onClick} type="button">
      {label}
    </button>
  );
}

function ImageEditControls({
  editable,
  onReplace,
  onRestore,
}: {
  editable: boolean;
  onReplace?: () => void;
  onRestore?: () => void;
}) {
  if (!editable) {
    return null;
  }

  return (
    <div className="absolute right-3 top-3 flex gap-2">
      <button className="rounded-[4px] bg-white px-3 py-1 text-xs font-bold text-[#a53dff]" onClick={onReplace} type="button">
        换图
      </button>
      <button className="rounded-[4px] bg-white px-3 py-1 text-xs font-bold text-[#a53dff]" onClick={onRestore} type="button">
        默认
      </button>
    </div>
  );
}

function ProjectActions({
  editable,
  onDelete,
  onEdit,
  onHide,
}: {
  editable: boolean;
  onDelete?: () => void;
  onEdit?: () => void;
  onHide?: () => void;
}) {
  if (!editable) {
    return null;
  }

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <EditButton editable label="编辑项目" onClick={onEdit} />
      <EditButton editable label="隐藏" onClick={onHide} />
      <EditButton editable label="删除" onClick={onDelete} />
    </div>
  );
}

function firstName(name: string) {
  return name.split(" ")[0] || name;
}
