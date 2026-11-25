import type { PropsWithChildren, ReactNode } from "react";

interface DashboardPanelProps extends PropsWithChildren {
  title?: ReactNode;
  className?: string;
  action?: ReactNode;
}

export function DashboardPanel({
  title,
  action,
  className = "",
  children,
}: DashboardPanelProps) {
  return (
    <section className={`dashboard-panel ${className}`.trim()}>
      {(title || action) && (
        <header className="dashboard-panel__header">
          <div>{title}</div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
