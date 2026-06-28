import { growthStoryDefaultImages } from "@/templates/growth-story/growth-story-adapter";
import { growthWarmDefaultImages } from "@/templates/growth-warm/growth-warm-adapter";
import { portfolioGridDefaultImages } from "@/templates/portfolio-grid/portfolio-grid-adapter";
import type { TemplatePreviewVariant } from "@/templates/registry";
import { templatePreviewAssets } from "./template-preview-assets";

type TemplatePreviewProps = {
  variant: TemplatePreviewVariant;
  title?: string;
};

export function TemplatePreview({ variant, title }: TemplatePreviewProps) {
  const previewAsset = templatePreviewAssets[variant];

  if (variant === "coming-soon") {
    return (
      <div className="cf-preview-window cf-preview-coming-soon">
        <div className="cf-preview-empty">
          <span>COMING</span>
          <strong>SOON</strong>
        </div>
      </div>
    );
  }

  return (
    <div className={`cf-preview-window cf-hero-preview cf-preview-${variant}`}>
      {variant === "project-minimal" ? (
        previewAsset ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={previewAsset.alt} className="cf-preview-image" src={previewAsset.src} />
        ) : null
      ) : null}

      {variant === "growth-picto" ? (
        <>
          <div className="cf-hero-preview-nav">
            <strong>Z</strong>
            <span>Contact</span>
          </div>
          <div className="cf-hero-preview-picto">
            <div>
              <h4>{title || "淡雅职业"}</h4>
              <p>成长路径与职业感</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={growthStoryDefaultImages.hero.alt || ""} src={growthStoryDefaultImages.hero.src} />
          </div>
        </>
      ) : null}

      {variant === "growth-warm" ? (
        <>
          <div className="cf-hero-preview-warm">
            <div>
              <span>Growth Story</span>
              <h4>{title || "橙色活力"}</h4>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={growthWarmDefaultImages.hero.alt || ""} src={growthWarmDefaultImages.hero.src} />
          </div>
        </>
      ) : null}

      {variant === "portfolio-vibrant" ? (
        <>
          <div className="cf-hero-preview-bubbles">
            <span />
            <span />
            <span />
          </div>
          <div className="cf-hero-preview-vibrant">
            <h4>{title || "多巴胺"}</h4>
            <span>06</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={portfolioGridDefaultImages.hero.alt || ""} src={portfolioGridDefaultImages.hero.src} />
          </div>
        </>
      ) : null}
    </div>
  );
}
