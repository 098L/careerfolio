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
  const projects = [...viewModel.featuredProjects, ...viewModel.otherProjects];

  return (
    <article className="min-h-screen bg-[#f3f3f3] text-[#181717]">
      <header className="mx-auto flex max-w-[1120px] items-center justify-end px-6 py-24 text-[15px] font-medium md:px-0">
        <nav className="hidden items-center gap-8 md:flex" aria-label="Project Pro sections">
          <a href="#projects">项目</a>
          <a href="#experience">经历</a>
          <a href="#skills">技能</a>
          <a href="#contact">联系</a>
        </nav>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-[1120px] gap-12 px-6 pb-20 pt-20 md:grid-cols-[360px_1fr] md:px-0 md:pb-28">
          <div>
            <h1 className="flex max-w-[360px] flex-col text-5xl font-medium leading-[0.98] tracking-normal md:text-6xl">
              <span>你好，</span>
              <span>我是{viewModel.hero.name}。</span>
            </h1>
            <EditButton
              editable={editable}
              label="编辑标题"
              onClick={() => onEditProfile?.("headline", viewModel.hero.headline)}
            />
          </div>
          <p className="max-w-[560px] self-center whitespace-pre-line text-[21px] leading-[1.35] tracking-normal text-[#606060] md:text-2xl md:leading-[1.32]">
            {viewModel.hero.headline}
            {viewModel.hero.summary ? `\n${viewModel.hero.summary}` : null}
          </p>
          <a className="text-5xl leading-none" href="#projects" aria-label="Scroll to projects">
            ↓
          </a>
        </section>

        <section className="mx-auto max-w-[1120px] px-6 md:px-0" id="projects">
          <div className="mb-10 flex justify-end">
            <EditButton editable={editable} label="增加项目" onClick={() => onAddProject?.()} />
          </div>
          {projects.map((project, index) => (
            <section className="grid gap-8 border-b border-[#606060] py-14 md:grid-cols-[340px_1fr]" key={project.id}>
              <div className="flex min-h-[350px] flex-col">
                <p className="text-lg font-medium tracking-normal">{formatProjectNumber(index)} / {project.title}</p>
                {project.meta ? <p className="mt-3 text-sm leading-[1.35] tracking-normal text-[#606060]">{project.meta}</p> : null}
                <div className="mt-10 grid gap-5">
                  {project.bodyParagraphs.map((paragraph) => (
                    <p className="text-lg leading-[1.25] tracking-normal" key={paragraph}>
                      {paragraph}
                    </p>
                  ))}
                </div>
                {project.link ? (
                  <a className="mt-auto pt-10 text-lg font-medium underline underline-offset-4" href={project.link}>
                    查看项目详情 ↗
                  </a>
                ) : (
                  <span className="mt-auto pt-10 text-lg font-medium text-[#606060] underline underline-offset-4">查看项目详情</span>
                )}
                <ProjectControls
                  editable={editable}
                  onDelete={() => onDeleteProject?.(project.sourceIndex)}
                  onEdit={() => onEditProject?.(project.sourceIndex, "summary", project.summary)}
                  onHide={() => onHideModule?.(project.id)}
                />
              </div>
              <div className="relative min-h-[360px] bg-[#606060]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={project.image.alt || ""} className="h-full min-h-[360px] w-full object-cover opacity-80" src={project.image.src} />
                <ImageEditControls
                  editable={editable}
                  onReplace={() => onReplaceImage?.(project.id, project.image.src)}
                  onRestore={() => onRestoreImage?.(project.id)}
                />
              </div>
            </section>
          ))}
        </section>

        {viewModel.education.length > 0 || viewModel.experiences.length > 0 ? (
          <section className="mx-auto max-w-[1120px] px-6 py-20 md:px-0" id="experience">
            <div className="grid gap-14">
              {viewModel.education.length > 0 ? (
                <div className="grid gap-8 border-b border-[#606060] pb-14 md:grid-cols-[260px_1fr]">
                  <h2 className="text-3xl font-medium tracking-normal">学习经历</h2>
                  <div className="grid gap-8">
                    {viewModel.education.map((item) => (
                      <section className="grid gap-4 md:grid-cols-[180px_1fr]" key={item.id}>
                        <p className="text-sm text-[#606060]">{item.period}</p>
                        <div>
                          <h3 className="text-xl font-medium">{item.title}</h3>
                          {item.subtitle ? <p className="mt-2 text-lg text-[#606060]">{item.subtitle}</p> : null}
                          {item.summary ? <p className="mt-3 whitespace-pre-line text-lg leading-[1.35]">{item.summary}</p> : null}
                        </div>
                      </section>
                    ))}
                  </div>
                </div>
              ) : null}

              {viewModel.experiences.length > 0 ? (
                <div className="grid gap-8 border-b border-[#606060] pb-14 md:grid-cols-[260px_1fr]">
                  <div>
                    <h2 className="text-3xl font-medium tracking-normal">工作经历</h2>
                    <EditButton editable={editable} label="增加经历" onClick={() => onAddExperience?.()} />
                  </div>
                  <div className="grid gap-8">
                    {viewModel.experiences.map((experience) => (
                      <section className="grid gap-4 md:grid-cols-[180px_1fr]" key={experience.id}>
                        <p className="text-sm text-[#606060]">{experience.period}</p>
                        <div>
                          <h3 className="text-xl font-medium">{experience.title}</h3>
                          <p className="mt-3 whitespace-pre-line text-lg leading-[1.35]">{experience.summary}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <EditButton
                              editable={editable}
                              label="编辑"
                              onClick={() => onEditExperience?.(experience.sourceIndex, "summary", experience.summary || "")}
                            />
                            <EditButton editable={editable} label="隐藏" onClick={() => onHideModule?.(experience.id)} />
                            <EditButton editable={editable} label="删除" onClick={() => onDeleteExperience?.(experience.sourceIndex)} />
                          </div>
                        </div>
                      </section>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {viewModel.skills.length > 0 ? (
          <section className="mx-auto max-w-[1120px] px-6 py-20 md:px-0" id="skills">
            <div className="grid gap-8 border-b border-[#606060] pb-14">
              {viewModel.skills.map((group) => (
                <section className="grid gap-6 md:grid-cols-[220px_1fr]" key={group.category}>
                  <h2 className="text-xl font-medium leading-none underline underline-offset-4 md:text-2xl">{group.category}</h2>
                  <p className="max-w-[760px] text-lg leading-[1.45] tracking-normal text-[#181717] md:text-xl">
                    {group.items.join("、")}
                  </p>
                </section>
              ))}
            </div>
          </section>
        ) : null}

        <footer className="mx-auto flex max-w-[1120px] flex-col gap-8 px-6 py-20 text-lg font-medium md:flex-row md:items-center md:justify-between md:px-0" id="contact">
          <a className="text-[#2429af]" href="#top">
            {viewModel.hero.name} ⏤ {new Date().getFullYear()}
          </a>
          <div className="flex flex-wrap gap-8">
            {viewModel.contactLinks.map((link) => (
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

function EditButton({ editable, label, onClick }: { editable: boolean; label: string; onClick?: () => void }) {
  if (!editable) return null;

  return (
    <button className="mt-3 rounded-[4px] border border-[#181717] px-3 py-1 text-xs font-medium" onClick={onClick} type="button">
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
      <button className="rounded-[4px] bg-[#f3f3f3] px-3 py-1 text-xs font-medium" onClick={onReplace} type="button">
        换图
      </button>
      <button className="rounded-[4px] bg-[#f3f3f3] px-3 py-1 text-xs font-medium" onClick={onRestore} type="button">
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

function formatProjectNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}
