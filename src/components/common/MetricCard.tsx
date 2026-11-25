interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: string;
  tone?: "default" | "positive" | "warning" | "danger";
}

export function MetricCard({
  label,
  value,
  unit,
  trend,
  tone = "default",
}: MetricCardProps) {
  return (
    <article
      className={`metric-card metric-card--${tone}`}
      aria-label={`${label} ${value}${unit ?? ""}`}
    >
      <p>{label}</p>
      <strong>{value}</strong>
      {unit && <span>{unit}</span>}
      {trend && <small>{trend}</small>}
    </article>
  );
}
