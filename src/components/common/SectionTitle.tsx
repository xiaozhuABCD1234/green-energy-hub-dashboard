import type { ReactNode } from 'react';

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

/** 页面内区块标题，固定为 h2：页面级 h1 由共享页头（PageHeader）负责。 */
export function SectionTitle({ title, subtitle, action }: SectionTitleProps) {
  return (
    <div className="section-title flex items-center justify-between gap-3">
      <div>
        <h2 className="m-0 text-[clamp(24px,2vw,28px)] font-[650] text-text">{title}</h2>
        {subtitle && <p className="m-0 mt-1 text-[13px] text-text-secondary">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
