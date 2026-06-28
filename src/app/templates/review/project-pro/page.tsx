import Link from "next/link";

import { TemplateShowcase } from "@/components/careerfolio/TemplateShowcase";

export default function ProjectProReviewPage() {
  return (
    <main className="min-h-screen bg-[#f3f3f3]">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-black/10 bg-[#f3f3f3]/88 px-6 py-4 backdrop-blur md:px-10">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-black/45">Review Preview</p>
          <h1 className="mt-1 text-2xl font-black tracking-normal text-[#181717]">极简模板默认预览</h1>
        </div>
        <Link className="rounded-full border border-black/15 px-5 py-3 text-sm font-bold text-[#181717]" href="/templates">
          返回模板选择
        </Link>
      </header>
      <TemplateShowcase templateId="project-pro" />
    </main>
  );
}
