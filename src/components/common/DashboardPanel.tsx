import type { PropsWithChildren, ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface DashboardPanelProps extends PropsWithChildren {
  title?: ReactNode;
  className?: string;
  action?: ReactNode;
}

export function DashboardPanel({ title, action, className, children }: DashboardPanelProps) {
  return (
    <section
      className={cn(
        'dashboard-panel min-h-0 min-w-0 rounded-lg border border-border bg-surface p-4 text-text shadow-panel',
        className,
      )}
    >
      {(title || action) && (
        <header className="dashboard-panel__header flex items-center justify-between gap-3">
          <div>{title}</div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
