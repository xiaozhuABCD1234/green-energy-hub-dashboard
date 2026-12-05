import { cn } from '../../utils/cn';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: string;
  tone?: 'default' | 'positive' | 'warning' | 'danger';
}

const toneClass = {
  default: 'text-text',
  positive: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
} as const;

export function MetricCard({ label, value, unit, trend, tone = 'default' }: MetricCardProps) {
  return (
    <article
      className={cn(
        // 面板内的卡片：不带 HUD 角标（角标只留给外层面板，见 index.css 的 .hud-panel 规则）。
        'metric-card rounded-md border border-border bg-surface-raised p-4 text-text',
        toneClass[tone],
      )}
      aria-label={`${label} ${value}${unit ?? ''}`}
    >
      <p className="m-0 text-[15px] tracking-[0.06em] text-text-secondary">{label}</p>
      <strong className="mr-1 mt-2 inline-block text-[32px] leading-none">{value}</strong>
      {unit && <span className="text-[16px] text-text-muted">{unit}</span>}
      {trend && <small className="mt-1 block text-[16px] text-text-secondary">{trend}</small>}
    </article>
  );
}
