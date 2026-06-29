import Link from "next/link";

type ShellProps = {
  active: "home" | "resume" | "templates" | "preview" | "deploy";
  children: React.ReactNode;
};

const navItems = [
  { label: "首页", href: "/", key: "home" },
  { label: "简历解析", href: "/resume", key: "resume" },
  { label: "模板选择", href: "/templates", key: "templates" },
  { label: "预览与编辑", href: "/preview", key: "preview" },
  { label: "部署", href: "/deploy", key: "deploy" },
] as const;

export function CareerfolioShell({ active, children }: ShellProps) {
  return (
    <main className="cf-page">
      <header className="cf-nav-shell" aria-label="主导航">
        <Link className="cf-brand" href="/" aria-label="Careerfolio 首页">
          <SparkIcon className="cf-spark" />
          <span className="cf-brand-name">Careerfolio</span>
        </Link>

        <nav className="cf-nav-links" aria-label="页面章节">
          {navItems.map((item) => (
            <Link className={`cf-nav-item ${active === item.key ? "is-active" : ""}`} href={item.href} key={item.key}>
              {item.label}
            </Link>
          ))}
        </nav>

        <button className="cf-login" type="button" aria-label="登录功能即将开放">
          <UserIcon />
          登录
        </button>
      </header>
      {children}
    </main>
  );
}

export function SparkIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.8c.55 4.28 1.08 6.37 2.36 7.64S17.72 12.25 22 12.8c-4.28.55-6.37 1.08-7.64 2.36S12.55 18.52 12 22c-.55-3.48-1.08-5.57-2.36-6.84S6.28 13.35 2 12.8c4.28-.55 6.37-1.08 7.64-2.36S11.45 7.08 12 2.8Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.9"
      />
    </svg>
  );
}

export function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 20h4.2L18.7 9.5a2.4 2.4 0 0 0 0-3.4l-.8-.8a2.4 2.4 0 0 0-3.4 0L4 15.8V20Z"
        stroke="currentColor"
        strokeLinejoin="round"
      />
      <path d="M13.5 6.3l4.2 4.2" stroke="currentColor" strokeLinecap="round" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M4.8 20.2c.85-3.5 3.32-5.45 7.2-5.45s6.35 1.95 7.2 5.45"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}
