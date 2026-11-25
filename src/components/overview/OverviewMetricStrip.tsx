import type { SystemSummary } from '../../types';
import { cn } from '../../utils/cn';
import { formatDelta, formatFixed } from '../../utils/format';

interface OverviewMetricStripProps {
  summary: SystemSummary;
}

interface MetricDefinition {
  key:
    'totalDevices' | 'onlineDevices' | 'warningCount' | 'systemEfficiency' | 'forecastAccuracy' | 'responseLatencyMs';
  label: string;
  unit: string;
  comparison: (summary: SystemSummary) => string;
}

const metrics: MetricDefinition[] = [
  {
    key: 'totalDevices',
    label: '设备总数',
    unit: '台',
    comparison: () => '已纳入统一监测',
  },
  {
    key: 'onlineDevices',
    label: '在线设备',
    unit: '台',
    comparison: (summary) =>
      `在线率 ${formatFixed((summary.onlineDevices / Math.max(summary.totalDevices, 1)) * 100)}%`,
  },
  {
    key: 'warningCount',
    label: '告警数量',
    unit: '条',
    comparison: (summary) => `占设备 ${formatFixed((summary.warningCount / Math.max(summary.totalDevices, 1)) * 100)}%`,
  },
  {
    key: 'systemEfficiency',
    label: '系统效率',
    unit: '%',
    comparison: (summary) => `较 95% 目标 ${formatDelta(summary.systemEfficiency - 95)}%`,
  },
  {
    key: 'forecastAccuracy',
    label: '预测准确率',
    unit: '%',
    comparison: (summary) => `较 90% 目标 ${formatDelta(summary.forecastAccuracy - 90)}%`,
  },
  {
    key: 'responseLatencyMs',
    label: '响应延时',
    unit: 'ms',
    comparison: (summary) => `较 50ms 目标低 ${formatFixed(Math.max(0, 50 - summary.responseLatencyMs))}ms`,
  },
];

const metricCardClass =
  'overview-metric grid min-w-0 grid-rows-[auto_auto_auto] gap-1.5 rounded-sm border border-border bg-surface-raised p-3 min-[1600px]:gap-0.5 min-[1600px]:px-2 min-[1600px]:py-[7px]';
const metricValueClass =
  'mr-1 font-sans text-[clamp(22px,1.6vw,28px)] font-bold leading-[1.15] text-text min-[1600px]:text-[22px]';
const metricLabelClass = 'overview-metric__label truncate text-[12px] text-text-secondary';
const metricUnitClass = 'text-[12px] text-text-muted';
const metricComparisonClass = 'overview-metric__comparison text-[12px] text-text-muted';

export function OverviewMetricStrip({ summary }: OverviewMetricStripProps) {
  return (
    <div className="overview-summary block h-auto">
      <div className="overview-summary__metrics grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2 min-[1600px]:gap-1.5 max-[767px]:grid-cols-1">
        {metrics.map(({ key, label, unit, comparison }) => (
          <article
            className={cn(metricCardClass, `overview-metric--${key}`)}
            key={key}
            aria-label={`${label} ${summary[key]}${unit}`}
          >
            <span className={metricLabelClass}>{label}</span>
            <div className="overview-metric__value flex min-w-0 items-baseline">
              <strong className={metricValueClass}>{summary[key]}</strong>
              <small className={metricUnitClass}>{unit}</small>
            </div>
            <small className={cn(metricComparisonClass, key === 'warningCount' && 'text-warning')}>
              {comparison(summary)}
            </small>
          </article>
        ))}
        <article
          className={cn(metricCardClass, 'overview-metric--revenue col-span-full max-[767px]:col-auto')}
          aria-label={`今日运行收益 ${summary.todayRevenue}元`}
        >
          <span className={metricLabelClass}>今日运行收益</span>
          <div className="overview-metric__value flex min-w-0 items-baseline">
            <strong className={metricValueClass}>{summary.todayRevenue.toLocaleString('zh-CN')}</strong>
            <small className={metricUnitClass}>元</small>
          </div>
          <small className={cn(metricComparisonClass, 'text-success')}>
            较昨日 {summary.todayRevenueChangePercent >= 0 ? '+' : ''}
            {summary.todayRevenueChangePercent}%
          </small>
        </article>
      </div>
    </div>
  );
}
