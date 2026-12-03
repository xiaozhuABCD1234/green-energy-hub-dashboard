import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, subtitle, leading, status, actions, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        // 共享页头基础样式；边框/阴影等由调用方（app-header / edge-page-header）补充。
        // 换行与否按内容区实际宽度决定（侧栏占位后与视口断点不一致）：
        // 标题块最小宽度取自身内容宽，放不下时动作区整体换到下一行，而不是先收缩把标题拆字。
        'page-header flex flex-wrap items-center gap-x-4 gap-y-3',
        'text-text',
        className,
      )}
    >
      <div className="page-header__heading flex min-w-[fit-content(100%)] flex-1 items-center gap-2">
        {leading}
        <div className="min-w-0">
          <div className="page-header__title-line flex flex-wrap items-center gap-2">
            <h1 className="m-0 whitespace-nowrap text-[clamp(22px,1.95vw,28px)] font-[650] leading-tight">{title}</h1>
            {status}
          </div>
          {subtitle && <p className="m-0 mt-1 truncate text-[12px] text-text-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && (
        <div className="page-header__actions ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
