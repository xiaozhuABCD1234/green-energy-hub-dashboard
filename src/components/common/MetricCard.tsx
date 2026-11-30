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
        'metric-card hud-panel rounded-md border border-border bg-surface-raised p-4 text-text',
        toneClass[tone],
      )}
      aria-label={`${label} ${value}${unit ?? ''}`}
    >
      <p className="m-0 text-[11px] tracking-[0.06em] text-text-secondary">{label}</p>
      <strong className="mr-1 mt-2 inline-block text-[26px] leading-none">{value}</strong>
      {unit && <span className="text-[12px] text-text-muted">{unit}</span>}
      {trend && <small className="mt-1 block text-[12px] text-text-secondary">{trend}</small>}
    </article>
  );
}
