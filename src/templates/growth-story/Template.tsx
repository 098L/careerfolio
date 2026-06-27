import type { ResumeData } from "@/types/resume";

import { buildGrowthStoryViewModel } from "./growth-story-adapter";

type GrowthStoryTemplateProps = {
  data: ResumeData;
};

export function GrowthStoryTemplate({ data }: GrowthStoryTemplateProps) {
  const viewModel = buildGrowthStoryViewModel(data);

  return (
    <article className="min-h-screen bg-[#fbf8cc] text-[#03045e]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-8 text-sm md:px-10">
        <a className="font-semibold tracking-normal" href="#top">
          {viewModel.hero.name}
        </a>
        <nav className="hidden items-center gap-12 md:flex" aria-label="Growth Story sections">
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#work">Work</a>
        </nav>
        <div className="hidden items-center gap-4 font-semibold md:flex" aria-label="Contact links">
          {viewModel.contactLinks.slice(0, 3).map((link) => (
            <a key={`${link.label}-${link.url}`} href={link.url}>
              {link.label}
            </a>
          ))}
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-24 pt-16 md:grid-cols-[1.05fr_0.95fr] md:px-10 md:pt-28">
          <div>
            <p className="mb-2 text-xl font-medium md:text-2xl">Hello, I’m {firstName(viewModel.hero.name)},</p>
            <h1 className="max-w-2xl text-6xl font-black leading-[0.96] tracking-normal md:text-8xl">
              {viewModel.hero.headline}
            </h1>
            {viewModel.hero.location ? (
              <p className="mt-5 text-xl font-medium md:text-2xl">based in {viewModel.hero.location}.</p>
            ) : null}
            <a
              className="mt-7 inline-flex rounded-[6px] border border-[#474306] bg-[#f5ee84] px-8 py-3 text-sm text-[#474306] shadow-[7px_7px_0_#f5ee84]"
              href="#contact"
            >
              Contact
            </a>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[520px]">
            <div className="absolute inset-6 rounded-full border-4 border-[#474306]/35" />
            <div className="absolute inset-10 overflow-hidden rounded-full bg-[#f5ee84]">
              {viewModel.hero.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt={`${viewModel.hero.name} portrait`}
                  className="h-full w-full object-cover"
                  src={viewModel.hero.avatarUrl}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-8xl font-black">
                  {viewModel.hero.name.slice(0, 1)}
                </div>
              )}
            </div>
            <div className="absolute bottom-16 left-2 flex gap-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <span className="h-8 w-1 rotate-[24deg] bg-[#474306]" key={index} />
              ))}
            </div>
            <div className="absolute right-8 top-4 grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <span className="h-2 w-2 rounded-full bg-[#474306]" key={index} />
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16 md:px-10" id="about">
          <h2 className="text-6xl font-black leading-none text-[#f7f197] md:text-8xl">about.</h2>
          <p className="mt-10 max-w-4xl text-lg leading-9 md:text-2xl md:leading-[1.85]">{viewModel.about}</p>

          {viewModel.traits.length > 0 ? (
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {viewModel.traits.map((trait) => (
                <section className="border-l-4 border-[#03045e] pl-5" key={trait.title}>
                  <h3 className="text-xl font-bold">{trait.title}</h3>
                  <p className="mt-3 leading-7">{trait.description}</p>
                  {trait.evidence ? <p className="mt-3 text-sm font-semibold text-[#474306]">{trait.evidence}</p> : null}
                </section>
              ))}
            </div>
          ) : null}

          {viewModel.timeline.length > 0 ? (
            <div className="mt-24 space-y-12 md:ml-[22%]">
              {viewModel.timeline.map((item) => (
                <section className="relative pl-9" key={`${item.period}-${item.title}`}>
                  <span className="absolute left-0 top-3 h-3 w-3 rounded-full bg-[#03045e]" />
                  <p className="font-bold">{item.period}</p>
                  <h3 className="mt-3 text-xl font-bold">{item.title}</h3>
                  <p className="mt-3 max-w-4xl text-lg leading-8">{item.description}</p>
                </section>
              ))}
            </div>
          ) : null}
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16 md:px-10" id="work">
          <h2 className="text-6xl font-black leading-none text-[#f7f197] md:text-8xl">work.</h2>
          <p className="mt-10 max-w-4xl text-lg leading-9 md:text-2xl md:leading-[1.85]">
            These projects show how the story turns into proof: research, structure, prototype, and measurable iteration.
          </p>

          {viewModel.featuredProjects.length > 0 ? (
            <div className="mt-14 grid gap-10 md:grid-cols-2">
              {viewModel.featuredProjects.map((project) => (
                <section key={project.title}>
                  <div className="aspect-[7/5] overflow-hidden bg-[#f5ee84]">
                    {project.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img alt="" className="h-full w-full object-cover" src={project.imageUrl} />
                    ) : (
                      <div className="flex h-full items-center justify-center p-10 text-4xl font-black text-[#474306]">
                        {project.title}
                      </div>
                    )}
                  </div>
                  <p className="mt-4 text-sm italic">{project.period || "Selected project"}</p>
                  <h3 className="mt-1 text-2xl font-bold">{project.title}</h3>
                  <p className="mt-3 leading-7">{project.summary}</p>
                  {project.result ? <p className="mt-3 font-semibold text-[#474306]">{project.result}</p> : null}
                  {project.tags?.length ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span className="rounded-full border border-[#03045e] px-3 py-1 text-sm" key={tag}>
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
            <div className="mt-16 border-t border-[#03045e]/20 pt-10">
              <h3 className="text-2xl font-black">More proof</h3>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {viewModel.otherProjects.map((project) => (
                  <section className="bg-[#f7f197]/40 p-5" key={project.title}>
                    <p className="text-sm italic">{project.period || "Selected project"}</p>
                    <h4 className="mt-2 text-xl font-bold">{project.title}</h4>
                    <p className="mt-3 leading-7">{project.summary}</p>
                  </section>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {viewModel.skills.length > 0 ? (
          <section className="mx-auto max-w-7xl px-6 py-16 md:px-10">
            <h2 className="text-6xl font-black leading-none text-[#f7f197] md:text-8xl">skills.</h2>
            <div className="mt-12 grid gap-7 md:grid-cols-3">
              {viewModel.skills.map((group) => (
                <section key={group.category}>
                  <h3 className="text-xl font-bold">{group.category}</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span className="bg-[#f5ee84] px-3 py-2 text-sm text-[#474306]" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-[0.85fr_1.15fr] md:px-10" id="contact">
          <div>
            <h2 className="text-6xl font-black leading-none text-[#f7f197] md:text-8xl">contact.</h2>
            <div className="mt-10 aspect-[4/3] bg-[#f5ee84]" />
          </div>
          <div className="self-end">
            <p className="max-w-2xl text-lg leading-9 md:text-2xl md:leading-[1.85]">
              If this story feels relevant to your team, I would be glad to share the prototype, design decisions, and badcase notes behind it.
            </p>
            <div className="mt-8 space-y-3 text-lg">
              {viewModel.contactLinks.map((link) => (
                <a className="block underline-offset-4 hover:underline" href={link.url} key={`${link.label}-${link.url}`}>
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

function firstName(name: string) {
  return name.split(" ")[0] || name;
}

function cleanUrl(url: string) {
  return url.replace(/^mailto:/, "").replace(/^tel:/, "");
}
