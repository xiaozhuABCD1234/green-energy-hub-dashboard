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
        // 头部允许换行：窄面板里标题与动作各占一行，而不是互相挤压把文字折成竖排。
        <header
          className={cn(
            'dashboard-panel__header flex flex-wrap items-center justify-between gap-x-3 gap-y-2',
            headerClassName,
          )}
        >
          <div className="min-w-0">{title}</div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
