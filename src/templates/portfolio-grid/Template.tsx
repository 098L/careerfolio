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
  const allWorks = [...viewModel.featuredWorks, ...viewModel.otherWorks];
  const workRows = allWorks.length ? allWorks : viewModel.caseStudies.map((project) => ({
    id: project.id,
    title: project.title,
    type: project.role || "Project",
    summary: project.summary,
    link: project.link,
    tags: project.tags,
    source: "project" as const,
    sourceIndex: project.sourceIndex,
    image: { src: project.imageUrl || viewModel.hero.image.src, alt: project.title },
  }));

  return (
    <article className="min-h-screen bg-[#dce9ff] text-[#101010]">
      <header className="fixed right-4 top-0 z-20 flex items-start gap-1 text-[10px] font-black">
        <a className="grid h-16 w-16 place-items-center rounded-b-full bg-[#ffc400] pt-2" href="#top">
          Home
        </a>
        <a className="grid h-16 w-16 place-items-center rounded-b-full bg-[#1f49ff] pt-2 text-white" href="#works">
          Work
        </a>
        <a className="grid h-16 w-16 place-items-center rounded-b-full bg-[#ff3108] pt-2 text-white" href="#contact">
          About
        </a>
      </header>

      <main id="top">
        <section className="px-4 pb-4 pt-64 md:px-6">
          <div className="flex items-end gap-3">
            <h1 className="text-[clamp(4.8rem,15vw,13rem)] font-black leading-[0.72] tracking-normal text-[#ff3108]">
              Portfolio
            </h1>
            <span className="mb-6 text-4xl font-black text-[#ff3108] md:mb-10 md:text-6xl">06</span>
          </div>
          <p className="mt-3 max-w-sm text-xs font-black uppercase tracking-normal">{viewModel.hero.name}</p>
          <EditButton
            editable={editable}
            label="编辑介绍"
            onClick={() => onEditProfile?.("summary", viewModel.hero.summary)}
          />
        </section>

        <section id="works">
          {workRows.map((work, index) => (
            <section className="grid border-t border-[#101010]/10 md:grid-cols-[31vw_1fr]" key={work.id}>
              <aside className="flex min-h-[360px] flex-col justify-between bg-white px-5 py-5 md:min-h-[620px]">
                <div className="grid grid-cols-[1fr_1.2fr] gap-4 text-[10px] font-black uppercase">
                  <span>Project {String(index + 1).padStart(2, "0")}</span>
                  <span className="text-right normal-case">{work.title}</span>
                </div>
                <div>
                  <p className="max-w-[20rem] text-sm font-bold leading-[1.2] md:text-base">{work.summary || viewModel.hero.summary}</p>
                  {work.tags?.length ? (
                    <p className="mt-5 text-xs font-black uppercase text-[#1f49ff]">{work.tags.slice(0, 4).join(" / ")}</p>
                  ) : null}
                  <div className="mt-6">
                    {work.link ? (
                      <a className="text-sm font-black text-[#1f49ff] underline-offset-4 hover:underline" href={work.link}>
                        View case study →
                      </a>
                    ) : (
                      <span className="text-sm font-black text-[#1f49ff]">View case study →</span>
                    )}
                  </div>
                  <WorkControls
                    editable={editable}
                    onDelete={work.source === "project" ? () => onDeleteProject?.(work.sourceIndex) : undefined}
                    onEdit={work.source === "project" ? () => onEditProject?.(work.sourceIndex, "summary", work.summary || "") : undefined}
                    onHide={() => onHideModule?.(work.id)}
                  />
                </div>
              </aside>

              <div className={`${visualPanelClass(index)} relative min-h-[360px] overflow-hidden md:min-h-[620px]`}>
                <div className={visualTextureClass(index)} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={work.image.alt || ""} className={imageClass(index)} src={work.image.src} />
                <ImageEditControls
                  editable={editable}
                  onReplace={() => onReplaceImage?.(work.id, work.image.src)}
                  onRestore={() => onRestoreImage?.(work.id)}
                />
              </div>
            </section>
          ))}
        </section>

        {viewModel.skills.length > 0 ? (
          <section className="grid bg-[#dce9ff] md:grid-cols-[31vw_1fr]">
            <aside className="bg-white px-5 py-8">
              <p className="text-[10px] font-black uppercase">Signals</p>
              <button className="mt-8 text-sm font-black text-[#1f49ff]" type="button" onClick={onAddProject}>
                Add more work →
              </button>
            </aside>
            <div className="grid gap-4 px-6 py-12 md:grid-cols-3 md:px-12">
              {viewModel.skills.map((group) => (
                <section className="border-t-4 border-[#ff3108] pt-4" key={group.category}>
                  <h2 className="text-3xl font-black text-[#1f49ff]">{group.category}</h2>
                  <p className="mt-4 text-sm font-bold leading-6">{group.items.join(" · ")}</p>
                </section>
              ))}
            </div>
          </section>
        ) : null}

        <section className="relative overflow-hidden bg-[#dce9ff] px-6 py-28 text-center" id="contact">
          <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,#00a825_0_22px,transparent_22px_58px)] opacity-100" />
          <div className="relative mx-auto max-w-5xl bg-[#dce9ff] py-16">
            <h2 className="text-5xl font-black leading-none text-[#1f49ff] md:text-8xl">Let’s work together</h2>
          </div>
        </section>

        <section className="relative min-h-[300px] overflow-hidden bg-[#f4eee3] px-6 py-20 text-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,196,0,0.35),transparent_28%),linear-gradient(170deg,transparent_0_62%,rgba(137,79,31,0.25)_62%_68%,transparent_68%)]" />
          <h2 className="relative text-4xl font-black text-[#8a582d] md:text-7xl">Make a mess with me</h2>
        </section>

        <footer className="flex min-h-[220px] flex-col justify-between bg-white px-6 py-10 text-xs font-bold md:flex-row md:items-end">
          <span>© 2026</span>
          <nav className="flex gap-5" aria-label="Footer links">
            <a href="#top">Home</a>
            <a href="#works">Work</a>
            <a href="#contact">About</a>
          </nav>
          <div className="flex flex-col gap-1 md:items-end">
            <span>{viewModel.hero.name}</span>
            {viewModel.contactLinks.slice(0, 2).map((link) => (
              <a href={link.url} key={`${link.label}-${link.url}`}>
                {link.label}
              </a>
            ))}
          </div>
        </footer>
      </main>
    </article>
  );
}

function visualPanelClass(index: number) {
  const classes = [
    "bg-[#dfff00]",
    "bg-[#7a3f12]",
    "bg-[#fff70a]",
    "bg-[#b6d9f2]",
    "bg-[#dce9ff]",
    "bg-[#edff00]",
  ];

  return classes[index % classes.length];
}

function visualTextureClass(index: number) {
  const classes = [
    "absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,#ff3ecb_0_9%,transparent_20%),radial-gradient(circle_at_78%_82%,#ff3ecb_0_8%,transparent_19%),linear-gradient(125deg,rgba(255,255,0,0.35),transparent_48%)] mix-blend-multiply",
    "absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,196,0,0.18),transparent_35%)]",
    "absolute inset-0 bg-[repeating-linear-gradient(25deg,rgba(255,255,255,0.4)_0_5px,transparent_5px_17px)]",
    "absolute inset-0 bg-[radial-gradient(circle_at_60%_25%,rgba(255,255,255,0.85),transparent_14%),radial-gradient(circle_at_20%_60%,rgba(174,93,25,0.45),transparent_15%)]",
    "absolute inset-0 bg-[repeating-radial-gradient(ellipse_at_center,transparent_0_26px,#1f49ff_27px_31px,transparent_32px_72px)]",
    "absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.06),transparent),repeating-linear-gradient(80deg,rgba(0,0,0,0.12)_0_3px,transparent_3px_20px)] mix-blend-multiply",
  ];

  return classes[index % classes.length];
}

function imageClass(index: number) {
  const base = "absolute object-cover shadow-[0_14px_48px_rgba(0,0,0,0.22)]";
  const classes = [
    "left-[12%] top-[16%] h-[48%] w-[64%] grayscale md:left-[10%] md:top-[18%]",
    "left-1/2 top-1/2 h-[56%] w-[46%] -translate-x-1/2 -translate-y-1/2 grayscale",
    "hidden",
    "left-[18%] top-[18%] h-[66%] w-[48%]",
    "hidden",
    "left-[13%] top-[12%] h-[68%] w-[62%] grayscale mix-blend-multiply",
  ];

  return `${base} ${classes[index % classes.length]}`;
}

function EditButton({ editable, label, onClick }: { editable: boolean; label: string; onClick?: () => void }) {
  if (!editable) return null;

  return (
    <button className="mt-3 border border-[#101010] bg-white px-3 py-1 text-xs font-black" onClick={onClick} type="button">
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
    <div className="absolute right-3 top-3 z-10 flex gap-2">
      <button className="bg-white px-3 py-1 text-xs font-black text-[#101010]" onClick={onReplace} type="button">
        换图
      </button>
      <button className="bg-white px-3 py-1 text-xs font-black text-[#101010]" onClick={onRestore} type="button">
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
