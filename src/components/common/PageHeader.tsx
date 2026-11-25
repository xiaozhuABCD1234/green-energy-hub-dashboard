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
        'page-header flex items-center justify-between gap-4',
        'text-[#253047]',
        className,
      )}
    >
      <div className="page-header__heading flex min-w-0 items-center">
        {leading}
        <div>
          <div className="page-header__title-line flex items-center gap-2">
            <h1 className="m-0 text-[28px] font-[650] leading-tight">{title}</h1>
            {status}
          </div>
          {subtitle && <p className="m-0 mt-1 text-[12px] text-[#7b8798]">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="page-header__actions flex items-center">{actions}</div>}
    </header>
  );
}
