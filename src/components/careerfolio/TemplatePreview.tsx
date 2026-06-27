type TemplatePreviewProps = {
  variant: "project" | "growth" | "grid";
  title?: string;
};

export function TemplatePreview({ variant, title }: TemplatePreviewProps) {
  return (
    <div className={`cf-preview-window cf-preview-${variant}`}>
      <div className="cf-browser-dots">
        <span />
        <span />
        <span />
      </div>
      {variant === "project" ? (
        <>
          <div className="cf-mock-title">{title || "AI Product\nBuilder"}</div>
          <div className="cf-mini-stats">
            <div />
            <div />
            <div />
          </div>
          <div className="cf-project-sheet" />
        </>
      ) : null}
      {variant === "growth" ? (
        <>
          <div className="cf-mock-title">{title || "Hello, I'm\nKevin Wang"}</div>
          <div className="cf-growth-person" />
          <div className="cf-timeline">
            <div />
            <div />
            <div />
          </div>
        </>
      ) : null}
      {variant === "grid" ? (
        <div className="cf-work-grid">
          <div />
          <div />
          <div />
          <div />
        </div>
      ) : null}
    </div>
  );
}
