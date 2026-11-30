import type { PropsWithChildren, ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface DashboardPanelProps extends PropsWithChildren {
  title?: ReactNode;
  className?: string;
  action?: ReactNode;
  /** 面板头附加样式（边框、留白等按页面变体传入）。 */
  headerClassName?: string;
}

export function DashboardPanel({ title, action, className, headerClassName, children }: DashboardPanelProps) {
  return (
    <section
      className={cn(
        'dashboard-panel hud-panel min-h-0 min-w-0 rounded-lg border border-border bg-surface p-4 text-text shadow-panel',
        className,
      )}
    >
      {(title || action) && (
        <header className={cn('dashboard-panel__header flex items-center justify-between gap-3', headerClassName)}>
          <div>{title}</div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
