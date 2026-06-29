import Link from "next/link";

import { CareerfolioShell, SparkIcon } from "@/components/careerfolio/Shell";
import { TemplatePreview } from "@/components/careerfolio/TemplatePreview";
import type { TemplatePreviewVariant } from "@/html-templates/catalog";

export default function Home() {
  return (
    <CareerfolioShell active="home">
      <section className="cf-hero" id="hero">
        <h1 className="cf-hero-title">
          用一个<span className="cf-accent">网站</span>讲述自己，
          <br />
          而不仅仅是<span className="cf-accent">一份简历。</span>
        </h1>

        <p className="cf-hero-copy">
          Careerfolio 会从你的简历中整理出项目、作品和个人特质，
          <br />
          生成一个可预览、可编辑、可分享的求职展示页，
          <br />
          让面试官更快看见你的能力与故事。
        </p>

        <Link className="cf-cta" href="/resume">
          <SparkIcon />
          开始生成我的展示页
          <span className="cf-arrow">→</span>
        </Link>

        <div className="cf-mini-flow" aria-label="产品流程">
          <span>Resume</span>
          <span className="cf-arrow-muted">→</span>
          <span>Profile</span>
          <span className="cf-arrow-muted">→</span>
          <span>Website</span>
        </div>
      </section>

      <section className="cf-steps" id="steps">
        <SectionTitle>从简历到展示页，只需三步</SectionTitle>
        <p className="cf-section-subtitle">让你的经历被更好地看见</p>

        <div className="cf-step-grid">
          <StepCard title="1. 简历解析" copy="上传或粘贴简历，AI 自动提取关键信息，识别你的核心优势。" />
          <StepCard title="2. 模板选择" copy="根据你的特点推荐合适的展示模板，突出你最值得被看见的亮点。" />
          <StepCard title="3. 预览与编辑" copy="生成展示页并自由编辑内容与样式，一键分享给面试官。" />
        </div>
      </section>

      <section className="cf-templates-home" id="templates">
        <div className="cf-templates-inner">
          <SectionTitle>为不同的你，准备了不同的展示方式</SectionTitle>
          <p className="cf-section-subtitle">三种模板路径，总有一种适合你</p>

          <div className="cf-template-grid">
            <HomeTemplateCard
              copy="突出项目成果与实践能力，适合项目经历丰富的你。"
              title="项目经历型"
              variant="project-minimal"
            />
            <HomeTemplateCard
              copy="用成长路径和个人特质打动面试官，适合转专业或复合背景的你。"
              title="成长叙事型"
              variant="growth-picto"
            />
            <HomeTemplateCard
              copy="用作品和可视化成果说话，适合设计、开发、研究等方向的你。"
              title="Portfolio Grid"
              variant="portfolio-vibrant"
            />
          </div>
        </div>
      </section>
    </CareerfolioShell>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="cf-section-title">
      <SparkIcon className="cf-title-spark" />
      {children}
      <SparkIcon className="cf-title-spark" />
    </h2>
  );
}

function StepCard({ title, copy }: { title: string; copy: string }) {
  return (
    <article className="cf-step">
      <div className="cf-step-icon-wrap">
        <SparkIcon className="cf-step-icon" />
      </div>
      <h3 className="cf-step-title">{title}</h3>
      <p className="cf-step-desc">{copy}</p>
    </article>
  );
}

function HomeTemplateCard({
  copy,
  title,
  variant,
}: {
  copy: string;
  title: string;
  variant: TemplatePreviewVariant;
}) {
  return (
    <article className="cf-template-card">
      <TemplatePreview variant={variant} />
      <h3 className="cf-template-title">{title}</h3>
      <p className="cf-template-desc">{copy}</p>
      <div className="cf-card-footer">
        <Link className="cf-round-arrow" href="/templates" aria-label={`${title} 查看模板`}>
          →
        </Link>
      </div>
    </article>
  );
}
