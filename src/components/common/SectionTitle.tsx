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
        <h2 className="m-0 text-[clamp(30px,2vw,34px)] font-[650] text-text">{title}</h2>
        {subtitle && <p className="m-0 mt-1 text-[17px] text-text-secondary">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
