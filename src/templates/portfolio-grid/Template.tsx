import type { ResumeData, TemplateOverrides } from "@/types/resume";

import { buildPortfolioGridViewModel } from "./portfolio-grid-adapter";

type PortfolioGridTemplateProps = {
  data: ResumeData;
  overrides?: TemplateOverrides;
  editable?: boolean;
  onEditProfile?: (field: "name" | "headline" | "summary" | "location", currentValue: string) => void;
  onEditProject?: (index: number, field: "summary" | "result", currentValue: string) => void;
  onReplaceImage?: (slotId: string, currentSrc: string) => void;
  onRestoreImage?: (slotId: string) => void;
  onHideModule?: (moduleId: string) => void;
  onDeleteProject?: (index: number) => void;
  onAddProject?: () => void;
};

export function PortfolioGridTemplate({
  data,
  editable = false,
  onAddProject,
  onDeleteProject,
  onEditProfile,
  onEditProject,
  onHideModule,
  onReplaceImage,
  onRestoreImage,
  overrides,
}: PortfolioGridTemplateProps) {
  const viewModel = buildPortfolioGridViewModel(data, overrides);

  return (
    <article className="min-h-screen bg-[#fff7ec] text-[#1f1d1a]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-8 text-sm font-black md:px-10">
        <a href="#top">{viewModel.hero.name}</a>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Portfolio Grid sections">
          <a href="#works">Works</a>
          <a href="#cases">Cases</a>
          <a href="#contact">Contact</a>
        </nav>
        {viewModel.contactLinks[0] ? <a href={viewModel.contactLinks[0].url}>{viewModel.contactLinks[0].label}</a> : null}
      </header>

      <main id="top">
        <section className="mx-auto max-w-7xl px-6 pb-14 pt-10 md:px-10 md:pb-20 md:pt-18">
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-end">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[8px] bg-[#222] shadow-[18px_18px_0_#ff6b35]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={viewModel.hero.image.alt || ""} className="h-full w-full object-cover opacity-90" src={viewModel.hero.image.src} />
              <ImageEditControls
                editable={editable}
                onReplace={() => onReplaceImage?.("hero", viewModel.hero.image.src)}
                onRestore={() => onRestoreImage?.("hero")}
              />
            </div>
            <div>
              <p className="text-sm font-black uppercase text-[#ff6b35]">Selected portfolio</p>
              <h1 className="mt-4 max-w-4xl text-6xl font-black leading-[0.96] tracking-normal md:text-9xl">
                {viewModel.hero.name}
              </h1>
              <p className="mt-6 max-w-2xl text-2xl font-black leading-8">{viewModel.hero.headline}</p>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-[#655f57]">{viewModel.hero.summary}</p>
              <EditButton
                editable={editable}
                label="编辑介绍"
                onClick={() => onEditProfile?.("summary", viewModel.hero.summary)}
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16 md:px-10" id="works">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-black uppercase text-[#ff6b35]">Gallery</p>
              <h2 className="mt-3 text-4xl font-black md:text-7xl">Work that can be opened.</h2>
            </div>
            <EditButton editable={editable} label="增加项目" onClick={() => onAddProject?.()} />
          </div>

          {viewModel.featuredWorks.length > 0 ? (
            <div className="mt-12 grid auto-rows-[minmax(260px,auto)] gap-5 md:grid-cols-3">
              {viewModel.featuredWorks.map((work, index) => (
                <section
                  className={`group relative overflow-hidden rounded-[8px] bg-[#1f1d1a] ${
                    index === 0 || index === 5 ? "md:col-span-2" : ""
                  }`}
                  key={work.id}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={work.image.alt || ""} className="h-full min-h-[280px] w-full object-cover opacity-75 transition duration-300 group-hover:scale-[1.03]" src={work.image.src} />
                  <ImageEditControls
                    editable={editable}
                    onReplace={() => onReplaceImage?.(work.id, work.image.src)}
                    onRestore={() => onRestoreImage?.(work.id)}
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1d1a] to-transparent p-6 text-white">
                    <p className="text-xs font-black uppercase text-[#ffd166]">{work.type || work.source}</p>
                    <h3 className="mt-2 text-2xl font-black">{work.title}</h3>
                    {work.summary ? <p className="mt-2 line-clamp-3 text-sm leading-6 text-white/82">{work.summary}</p> : null}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {work.tags?.slice(0, 3).map((tag) => (
                        <span className="rounded-[6px] bg-white/14 px-3 py-1 text-xs font-bold" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                    <WorkControls
                      editable={editable}
                      onDelete={work.source === "project" ? () => onDeleteProject?.(work.sourceIndex) : undefined}
                      onEdit={work.source === "project" ? () => onEditProject?.(work.sourceIndex, "summary", work.summary || "") : undefined}
                      onHide={() => onHideModule?.(work.id)}
                    />
                    {work.link ? (
                      <a className="mt-4 inline-flex text-sm font-black underline-offset-4 hover:underline" href={work.link}>
                        Open work
                      </a>
                    ) : null}
                  </div>
                </section>
              ))}
            </div>
          ) : null}

          {viewModel.otherWorks.length > 0 ? (
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {viewModel.otherWorks.map((work) => (
                <section className="rounded-[8px] border border-[#1f1d1a] bg-white p-5" key={work.id}>
                  <p className="text-xs font-black uppercase text-[#ff6b35]">{work.type || work.source}</p>
                  <h3 className="mt-2 text-xl font-black">{work.title}</h3>
                  {work.summary ? <p className="mt-3 leading-7 text-[#655f57]">{work.summary}</p> : null}
                </section>
              ))}
            </div>
          ) : null}
        </section>

        {viewModel.caseStudies.length > 0 ? (
          <section className="mx-auto max-w-7xl px-6 py-16 md:px-10" id="cases">
            <h2 className="border-t border-[#1f1d1a] pt-8 text-4xl font-black md:text-7xl">Case studies.</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {viewModel.caseStudies.map((project) => (
                <section className="rounded-[8px] bg-[#ffdd57] p-6 text-[#1f1d1a]" key={project.id}>
                  <p className="text-sm font-black uppercase">{project.period || "Project"}</p>
                  <h3 className="mt-3 text-2xl font-black">{project.title}</h3>
                  <p className="mt-3 whitespace-pre-line leading-7">{project.summary}</p>
                  {project.result ? <p className="mt-4 font-black">{project.result}</p> : null}
                  <WorkControls
                    editable={editable}
                    onDelete={() => onDeleteProject?.(project.sourceIndex)}
                    onEdit={() => onEditProject?.(project.sourceIndex, "summary", project.summary)}
                    onHide={() => onHideModule?.(project.id)}
                  />
                </section>
              ))}
            </div>
          </section>
        ) : null}

        {viewModel.skills.length > 0 ? (
          <section className="mx-auto max-w-7xl px-6 py-16 md:px-10">
            <h2 className="border-t border-[#1f1d1a] pt-8 text-4xl font-black md:text-7xl">Tools & signals.</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {viewModel.skills.map((group) => (
                <section className="rounded-[8px] bg-white p-6" key={group.category}>
                  <h3 className="text-xl font-black">{group.category}</h3>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span className="rounded-[6px] bg-[#ff6b35] px-3 py-2 text-xs font-black text-white" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mx-auto max-w-7xl px-6 py-20 md:px-10" id="contact">
          <div className="rounded-[8px] bg-[#1f1d1a] p-8 text-white md:p-12">
            <p className="text-sm font-black uppercase text-[#ffdd57]">Contact</p>
            <h2 className="mt-3 text-4xl font-black md:text-7xl">Let the work speak, then talk.</h2>
            <div className="mt-8 grid gap-3 text-lg font-bold md:grid-cols-2">
              {viewModel.contactLinks.map((link) => (
                <a className="underline-offset-4 hover:underline" href={link.url} key={`${link.label}-${link.url}`}>
                  {link.label}: {cleanUrl(link.url)}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
    </article>
  );
}

function EditButton({ editable, label, onClick }: { editable: boolean; label: string; onClick?: () => void }) {
  if (!editable) return null;

  return (
    <button className="mt-3 rounded-[6px] border border-[#1f1d1a] px-3 py-1 text-xs font-black" onClick={onClick} type="button">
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
  if (!editable) return null;

  return (
    <div className="absolute right-3 top-3 flex gap-2">
      <button className="rounded-[6px] bg-[#fff7ec] px-3 py-1 text-xs font-black text-[#1f1d1a]" onClick={onReplace} type="button">
        换图
      </button>
      <button className="rounded-[6px] bg-[#fff7ec] px-3 py-1 text-xs font-black text-[#1f1d1a]" onClick={onRestore} type="button">
        默认
      </button>
    </div>
  );
}

function WorkControls({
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
  if (!editable) return null;

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {onEdit ? <EditButton editable label="编辑" onClick={onEdit} /> : null}
      <EditButton editable label="隐藏" onClick={onHide} />
      {onDelete ? <EditButton editable label="删除" onClick={onDelete} /> : null}
    </div>
  );
}

function cleanUrl(url: string) {
  return url.replace(/^mailto:/, "").replace(/^tel:/, "");
}
