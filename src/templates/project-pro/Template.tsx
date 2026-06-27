import type { ResumeData, TemplateOverrides } from "@/types/resume";

import { buildProjectProViewModel } from "./project-pro-adapter";

type ProjectProTemplateProps = {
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

export function ProjectProTemplate({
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
}: ProjectProTemplateProps) {
  const viewModel = buildProjectProViewModel(data, overrides);

  return (
    <article className="min-h-screen bg-[#f6f3ed] text-[#151515]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-8 text-sm font-semibold md:px-10">
        <a href="#top">{viewModel.hero.name}</a>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Project Pro sections">
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
        {viewModel.contactLinks[0] ? <a href={viewModel.contactLinks[0].url}>{viewModel.contactLinks[0].label}</a> : null}
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-7xl gap-10 px-6 pb-18 pt-10 md:grid-cols-[1.05fr_0.95fr] md:px-10 md:pb-24 md:pt-20">
          <div>
            <p className="mb-5 inline-flex rounded-[6px] bg-[#e8ff66] px-4 py-2 text-xs font-black uppercase tracking-normal text-[#151515]">
              Project-led portfolio
            </p>
            <h1 className="max-w-3xl text-5xl font-black leading-[1.02] tracking-normal md:text-8xl">
              {viewModel.hero.headline}
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-[#4d4d4d] md:text-xl">{viewModel.hero.summary}</p>
            <EditButton
              editable={editable}
              label="编辑标题"
              onClick={() => onEditProfile?.("headline", viewModel.hero.headline)}
            />

            <div className="mt-10 grid max-w-2xl grid-cols-3 border-y border-[#151515]">
              {viewModel.stats.map((stat) => (
                <div className="border-r border-[#151515] py-5 pr-4 last:border-r-0" key={stat.label}>
                  <strong className="block text-3xl font-black">{stat.value}</strong>
                  <span className="text-xs font-bold uppercase text-[#626262]">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative min-h-[420px] overflow-hidden rounded-[8px] bg-[#151515] p-4 shadow-[18px_18px_0_#e8ff66]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={viewModel.hero.image.alt || ""} className="h-full min-h-[390px] w-full rounded-[4px] object-cover opacity-90" src={viewModel.hero.image.src} />
            <ImageEditControls
              editable={editable}
              onReplace={() => onReplaceImage?.("hero", viewModel.hero.image.src)}
              onRestore={() => onRestoreImage?.("hero")}
            />
            <div className="absolute bottom-6 left-6 right-6 rounded-[6px] bg-[#f6f3ed] p-5">
              <p className="text-sm font-bold text-[#626262]">{viewModel.hero.location || "Open to opportunities"}</p>
              <h2 className="mt-1 text-2xl font-black">{viewModel.hero.name}</h2>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16 md:px-10" id="projects">
          <div className="flex flex-col justify-between gap-6 border-t border-[#151515] pt-8 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-black uppercase text-[#626262]">Selected work</p>
              <h2 className="mt-3 text-4xl font-black md:text-6xl">Projects with proof.</h2>
            </div>
            <EditButton editable={editable} label="增加项目" onClick={() => onAddProject?.()} />
          </div>

          {viewModel.featuredProjects.length > 0 ? (
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              {viewModel.featuredProjects.map((project, index) => (
                <section className={index === 0 ? "md:pt-12" : ""} key={project.id}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[8px] bg-[#dcd7cc]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={project.image.alt || ""} className="h-full w-full object-cover" src={project.image.src} />
                    <ImageEditControls
                      editable={editable}
                      onReplace={() => onReplaceImage?.(project.id, project.image.src)}
                      onRestore={() => onRestoreImage?.(project.id)}
                    />
                  </div>
                  <div className="mt-5 flex items-center gap-3 text-xs font-black uppercase text-[#626262]">
                    <span>{project.period || "Selected project"}</span>
                    {project.role ? <span>{project.role}</span> : null}
                  </div>
                  <h3 className="mt-2 text-3xl font-black">{project.title}</h3>
                  <p className="mt-4 whitespace-pre-line text-base leading-8 text-[#4d4d4d]">{project.summary}</p>
                  {project.result ? <p className="mt-4 font-black text-[#151515]">{project.result}</p> : null}
                  <ProjectControls
                    editable={editable}
                    onDelete={() => onDeleteProject?.(project.sourceIndex)}
                    onEdit={() => onEditProject?.(project.sourceIndex, "summary", project.summary)}
                    onHide={() => onHideModule?.(project.id)}
                  />
                  {project.tags?.length ? (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span className="rounded-[6px] border border-[#151515] px-3 py-1 text-xs font-bold" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </section>
              ))}
            </div>
          ) : null}

          {viewModel.otherProjects.length > 0 ? (
            <div className="mt-16 grid gap-4">
              <h3 className="text-2xl font-black">More projects</h3>
              {viewModel.otherProjects.map((project) => (
                <section className="grid gap-4 border-t border-[#151515]/20 py-6 md:grid-cols-[0.35fr_1fr_0.2fr]" key={project.id}>
                  <p className="font-bold text-[#626262]">{project.period || "Project"}</p>
                  <div>
                    <h4 className="text-xl font-black">{project.title}</h4>
                    <p className="mt-2 whitespace-pre-line leading-7 text-[#4d4d4d]">{project.summary}</p>
                  </div>
                  <ProjectControls
                    editable={editable}
                    onDelete={() => onDeleteProject?.(project.sourceIndex)}
                    onEdit={() => onEditProject?.(project.sourceIndex, "summary", project.summary)}
                    onHide={() => onHideModule?.(project.id)}
                  />
                </section>
              ))}
            </div>
          ) : null}
        </section>

        {viewModel.experiences.length > 0 ? (
          <section className="mx-auto max-w-7xl px-6 py-16 md:px-10" id="experience">
            <div className="flex items-end justify-between border-t border-[#151515] pt-8">
              <h2 className="text-4xl font-black md:text-6xl">Experience.</h2>
              <EditButton editable={editable} label="增加经历" onClick={() => onAddExperience?.()} />
            </div>
            <div className="mt-10 grid gap-5">
              {viewModel.experiences.map((experience) => (
                <section className="grid gap-4 rounded-[8px] bg-white p-6 md:grid-cols-[0.25fr_0.35fr_1fr_0.2fr]" key={experience.id}>
                  <p className="text-sm font-black text-[#626262]">{experience.period}</p>
                  <h3 className="text-xl font-black">
                    {experience.role}
                    <span className="block text-sm font-bold text-[#626262]">{experience.company}</span>
                  </h3>
                  <p className="whitespace-pre-line leading-7 text-[#4d4d4d]">{experience.summary}</p>
                  <div className="flex flex-wrap gap-2 self-start">
                    <EditButton
                      editable={editable}
                      label="编辑"
                      onClick={() => onEditExperience?.(experience.sourceIndex, "summary", experience.summary || "")}
                    />
                    <EditButton editable={editable} label="隐藏" onClick={() => onHideModule?.(experience.id)} />
                    <EditButton editable={editable} label="删除" onClick={() => onDeleteExperience?.(experience.sourceIndex)} />
                  </div>
                </section>
              ))}
            </div>
          </section>
        ) : null}

        {viewModel.skills.length > 0 ? (
          <section className="mx-auto max-w-7xl px-6 py-16 md:px-10">
            <h2 className="border-t border-[#151515] pt-8 text-4xl font-black md:text-6xl">Capabilities.</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {viewModel.skills.map((group) => (
                <section className="rounded-[8px] bg-[#151515] p-6 text-[#f6f3ed]" key={group.category}>
                  <h3 className="text-xl font-black">{group.category}</h3>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span className="rounded-[6px] bg-[#e8ff66] px-3 py-2 text-xs font-black text-[#151515]" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </section>
        ) : null}

        <ContactSection
          contactLinks={viewModel.contactLinks}
          image={viewModel.contactImage}
          editable={editable}
          onReplaceImage={onReplaceImage}
          onRestoreImage={onRestoreImage}
        />
      </main>
    </article>
  );
}

function ContactSection({
  contactLinks,
  editable,
  image,
  onReplaceImage,
  onRestoreImage,
}: {
  contactLinks: { label: string; url: string }[];
  editable: boolean;
  image: { src: string; alt?: string };
  onReplaceImage?: (slotId: string, currentSrc: string) => void;
  onRestoreImage?: (slotId: string) => void;
}) {
  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-[0.8fr_1.2fr] md:px-10" id="contact">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[8px] bg-[#151515]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={image.alt || ""} className="h-full w-full object-cover opacity-90" src={image.src} />
        <ImageEditControls
          editable={editable}
          onReplace={() => onReplaceImage?.("contact", image.src)}
          onRestore={() => onRestoreImage?.("contact")}
        />
      </div>
      <div className="self-end border-t border-[#151515] pt-8">
        <p className="text-sm font-black uppercase text-[#626262]">Contact</p>
        <h2 className="mt-3 text-4xl font-black md:text-6xl">Ready to talk.</h2>
        <div className="mt-8 grid gap-3 text-lg font-bold">
          {contactLinks.map((link) => (
            <a className="underline-offset-4 hover:underline" href={link.url} key={`${link.label}-${link.url}`}>
              {link.label}: {cleanUrl(link.url)}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function EditButton({ editable, label, onClick }: { editable: boolean; label: string; onClick?: () => void }) {
  if (!editable) return null;

  return (
    <button className="mt-3 rounded-[6px] border border-[#151515] px-3 py-1 text-xs font-black" onClick={onClick} type="button">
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
      <button className="rounded-[6px] bg-[#f6f3ed] px-3 py-1 text-xs font-black" onClick={onReplace} type="button">
        换图
      </button>
      <button className="rounded-[6px] bg-[#f6f3ed] px-3 py-1 text-xs font-black" onClick={onRestore} type="button">
        默认
      </button>
    </div>
  );
}

function ProjectControls({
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
      <EditButton editable label="编辑" onClick={onEdit} />
      <EditButton editable label="隐藏" onClick={onHide} />
      <EditButton editable label="删除" onClick={onDelete} />
    </div>
  );
}

function cleanUrl(url: string) {
  return url.replace(/^mailto:/, "").replace(/^tel:/, "");
}
