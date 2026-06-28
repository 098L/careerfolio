import type { ResumeData, TemplateOverrides } from "@/types/resume";

import { buildGrowthWarmViewModel } from "./growth-warm-adapter";

type GrowthWarmTemplateProps = {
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

export function GrowthWarmTemplate({
  data,
  editable = false,
  onAddExperience,
  onAddProject,
  onDeleteExperience,
  onDeleteProject,
  onEditExperience,
  onEditProfile,
  onEditProject,
  onHideModule,
  onReplaceImage,
  onRestoreImage,
  overrides,
}: GrowthWarmTemplateProps) {
  const viewModel = buildGrowthWarmViewModel(data, overrides);
  const allProjects = [...viewModel.featuredProjects, ...viewModel.otherProjects];

  return (
    <article className="min-h-screen bg-[#fbf8cc] text-[#03045e]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 text-sm font-bold md:px-10">
        <a className="text-2xl font-black" href="#top">
          {viewModel.hero.name}
        </a>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Warm Story sections">
          <a href="#about">About</a>
          <a href="#timeline">Timeline</a>
          <a href="#work">Work</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-7xl gap-12 px-6 pb-20 pt-14 md:grid-cols-[1fr_0.72fr] md:px-10 md:pb-28">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.28em] text-[#f77f00]">Growth Story</p>
            <h1 className="mt-8 max-w-4xl text-6xl font-black leading-[0.95] tracking-normal md:text-8xl">
              {viewModel.hero.headline}
            </h1>
            <p className="mt-8 max-w-2xl text-xl leading-9 text-[#33415c]">{viewModel.about}</p>
            <EditButton
              editable={editable}
              label="编辑介绍"
              onClick={() => onEditProfile?.("summary", viewModel.about)}
            />
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[440px] overflow-hidden rounded-full border-[18px] border-[#03045e] bg-[#f4d35e]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={viewModel.hero.image.alt || ""} className="h-full w-full object-cover grayscale" src={viewModel.hero.image.src} />
            <ImageEditControls
              editable={editable}
              onReplace={() => onReplaceImage?.("hero", viewModel.hero.image.src)}
              onRestore={() => onRestoreImage?.("hero")}
            />
          </div>
        </section>

        <section className="border-y-4 border-[#03045e] bg-[#f77f00] py-10" id="about">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 md:grid-cols-3 md:px-10">
            {viewModel.traits.length > 0 ? (
              viewModel.traits.map((trait) => (
                <section className="rounded-[22px] bg-[#fbf8cc] p-7 shadow-[8px_8px_0_#03045e]" key={trait.title}>
                  <h2 className="text-2xl font-black">{trait.title}</h2>
                  <p className="mt-4 leading-7 text-[#33415c]">{trait.description}</p>
                  {trait.evidence ? <p className="mt-4 text-sm font-black text-[#f77f00]">{trait.evidence}</p> : null}
                </section>
              ))
            ) : (
              <section className="rounded-[22px] bg-[#fbf8cc] p-7 shadow-[8px_8px_0_#03045e] md:col-span-3">
                <h2 className="text-2xl font-black">About</h2>
                <p className="mt-4 leading-7 text-[#33415c]">{viewModel.about}</p>
              </section>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-20 md:px-10" id="timeline">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.28em] text-[#f77f00]">Path</p>
              <h2 className="mt-3 text-5xl font-black">Timeline</h2>
            </div>
            <EditButton editable={editable} label="增加经历" onClick={() => onAddExperience?.()} />
          </div>
          <div className="mt-12 grid gap-5">
            {viewModel.timeline.map((item, index) => (
              <section className="grid gap-4 border-t-2 border-[#03045e] py-7 md:grid-cols-[120px_1fr_auto]" key={item.id}>
                <p className="font-black text-[#f77f00]">{String(index + 1).padStart(2, "0")}</p>
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.16em] text-[#33415c]">{item.period}</p>
                  <h3 className="mt-2 text-2xl font-black">{item.title}</h3>
                  <p className="mt-3 max-w-3xl whitespace-pre-line leading-7 text-[#33415c]">{item.description}</p>
                </div>
                <InlineActions
                  editable={editable}
                  onDelete={item.source === "experience" ? () => onDeleteExperience?.(item.sourceIndex) : undefined}
                  onEdit={item.source === "experience" ? () => onEditExperience?.(item.sourceIndex, "summary", item.description) : undefined}
                  onHide={() => onHideModule?.(item.id)}
                />
              </section>
            ))}
          </div>
        </section>

        <section className="bg-[#03045e] px-6 py-20 text-[#fbf8cc] md:px-10" id="work">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.28em] text-[#f77f00]">Proof</p>
                <h2 className="mt-3 text-5xl font-black">Selected Work</h2>
              </div>
              <EditButton editable={editable} label="增加项目" onClick={() => onAddProject?.()} theme="dark" />
            </div>
            <div className="mt-12 grid gap-7 md:grid-cols-2">
              {allProjects.map((project, index) => (
                <section className="rounded-[26px] border-2 border-[#fbf8cc] bg-[#14213d] p-5" key={project.id}>
                  <div className="relative aspect-[16/9] overflow-hidden rounded-[18px] bg-[#f77f00]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={project.image.alt || ""} className="h-full w-full object-cover mix-blend-luminosity" src={project.image.src} />
                    <ImageEditControls
                      editable={editable}
                      onReplace={() => onReplaceImage?.(project.id, project.image.src)}
                      onRestore={() => onRestoreImage?.(project.id)}
                    />
                  </div>
                  <p className="mt-6 text-sm font-black text-[#f77f00]">PROJECT {String(index + 1).padStart(2, "0")}</p>
                  <h3 className="mt-2 text-2xl font-black">{project.title}</h3>
                  <p className="mt-3 whitespace-pre-line leading-7 text-[#e8eddf]">{project.summary}</p>
                  <InlineActions
                    editable={editable}
                    onDelete={() => onDeleteProject?.(project.sourceIndex)}
                    onEdit={() => onEditProject?.(project.sourceIndex, "summary", project.summary)}
                    onHide={() => onHideModule?.(project.id)}
                  />
                </section>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-[0.75fr_1fr] md:px-10" id="contact">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.28em] text-[#f77f00]">Skills</p>
            <h2 className="mt-3 text-5xl font-black">What I bring</h2>
          </div>
          <div className="grid gap-5">
            {viewModel.skills.map((group) => (
              <section className="border-t-2 border-[#03045e] pt-5" key={group.category}>
                <h3 className="text-xl font-black">{group.category}</h3>
                <p className="mt-2 leading-7 text-[#33415c]">{group.items.join(" / ")}</p>
              </section>
            ))}
            <div className="flex flex-wrap gap-4 pt-5 font-black">
              {viewModel.contactLinks.map((link) => (
                <a className="rounded-full bg-[#03045e] px-5 py-3 text-[#fbf8cc]" href={link.url} key={`${link.label}-${link.url}`}>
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

function EditButton({
  editable,
  label,
  onClick,
  theme = "light",
}: {
  editable: boolean;
  label: string;
  onClick?: () => void;
  theme?: "light" | "dark";
}) {
  if (!editable) {
    return null;
  }

  return (
    <button
      className={`mt-4 rounded-full border px-4 py-2 text-xs font-black ${
        theme === "dark" ? "border-[#fbf8cc] text-[#fbf8cc]" : "border-[#03045e] text-[#03045e]"
      }`}
      onClick={onClick}
      type="button"
    >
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
      <button className="rounded-full bg-[#fbf8cc] px-3 py-1 text-xs font-black text-[#03045e]" onClick={onReplace} type="button">
        换图
      </button>
      <button className="rounded-full bg-[#fbf8cc] px-3 py-1 text-xs font-black text-[#03045e]" onClick={onRestore} type="button">
        默认
      </button>
    </div>
  );
}

function InlineActions({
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
    <div className="mt-4 flex flex-wrap gap-2 md:justify-end">
      {onEdit ? (
        <button className="rounded-full border px-3 py-1 text-xs font-black" onClick={onEdit} type="button">
          编辑
        </button>
      ) : null}
      <button className="rounded-full border px-3 py-1 text-xs font-black" onClick={onHide} type="button">
        隐藏
      </button>
      {onDelete ? (
        <button className="rounded-full border px-3 py-1 text-xs font-black" onClick={onDelete} type="button">
          删除
        </button>
      ) : null}
    </div>
  );
}
