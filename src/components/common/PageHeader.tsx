import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  leading,
  status,
  actions,
  className = "",
}: PageHeaderProps) {
  return (
    <header className={`page-header ${className}`.trim()}>
      <div className="page-header__heading">
        {leading}
        <div>
          <div className="page-header__title-line">
            <h1>{title}</h1>
            {status}
          </div>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}
