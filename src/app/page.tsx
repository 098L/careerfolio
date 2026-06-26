export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f8fb] px-6 py-12 text-slate-950">
      <section className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-4xl flex-col justify-center">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.18em] text-slate-500">
          Project setup
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-normal text-slate-950 sm:text-6xl">
          AI 求职展示页生成器 MVP
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
          当前工程骨架已经建立。下一阶段会根据前端设计沟通结果，开始实现首页、
          模板选择和三个求职展示页模板。
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            ["1", "首页与输入页", "承接简历文本、PDF 入口和示例体验。"],
            ["2", "模板推荐", "基于展示资产推荐 Project Pro、Growth Story 或 Portfolio Grid。"],
            ["3", "展示页生成", "把同一份 ResumeData 渲染成不同求职表达路径。"],
          ].map(([step, title, body]) => (
            <article
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              key={step}
            >
              <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white">
                {step}
              </div>
              <h2 className="text-base font-semibold text-slate-950">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
