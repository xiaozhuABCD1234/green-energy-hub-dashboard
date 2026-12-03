import type { SystemSummary } from '../../types';
import { cn } from '../../utils/cn';
import { formatDelta, formatFixed } from '../../utils/format';

interface OverviewMetricStripProps {
  summary: SystemSummary;
  /** 数据条作为弹性项的尺寸（并排时按栏数比例分配宽度），由父级传入。 */
  className?: string;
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

const metricLabelClass = 'truncate text-[11px] tracking-[0.08em] text-text-muted';
const metricValueClass =
  'mr-1.5 font-display text-[clamp(17px,1.25vw,21px)] font-bold leading-none text-text tabular-nums';
const metricUnitClass = 'text-[11px] text-text-muted';
const metricComparisonClass = 'truncate text-[11px] text-text-muted';

export function OverviewMetricStrip({ summary, className }: OverviewMetricStripProps) {
  return (
    // 栏数随可用宽度递增（两栏 → 四栏 → 七栏单行）；行间距与分隔线由 index.css 的数据带规则给出。
    <div className={cn('overview-summary min-w-0', className)}>
      <dl className="overview-summary__band m-0 grid grid-cols-[repeat(2,minmax(0,1fr))] min-[640px]:grid-cols-4 min-[900px]:grid-cols-7">
        {metrics.map(({ key, label, unit, comparison }) => (
          <div
            className="grid min-w-0 grid-rows-[auto_auto_auto] gap-1"
            key={key}
            aria-label={`${label} ${summary[key]}${unit}`}
          >
            <dt className={metricLabelClass}>{label}</dt>
            <dd className="m-0 grid min-w-0 grid-rows-[auto_auto] gap-1">
              <div className="flex min-w-0 items-baseline">
                <strong
                  className={cn(metricValueClass, key === 'warningCount' && summary.warningCount > 0 && 'text-warning')}
                >
                  {summary[key]}
                </strong>
                <small className={metricUnitClass}>{unit}</small>
              </div>
              <small className={cn(metricComparisonClass, key === 'warningCount' && 'text-warning')}>
                {comparison(summary)}
              </small>
            </dd>
          </div>
        ))}
        <div
          className="grid min-w-0 grid-rows-[auto_auto_auto] gap-1"
          aria-label={`今日运行收益 ${summary.todayRevenue}元`}
        >
          <dt className={metricLabelClass}>今日运行收益</dt>
          <dd className="m-0 grid min-w-0 grid-rows-[auto_auto] gap-1">
            <div className="flex min-w-0 items-baseline">
              <strong className="mr-1.5 font-display text-[clamp(19px,1.45vw,24px)] font-bold leading-none text-accent tabular-nums">
                {summary.todayRevenue.toLocaleString('zh-CN')}
              </strong>
              <small className={metricUnitClass}>元</small>
            </div>
            <small className="truncate text-[11px] text-success">
              较昨日 {summary.todayRevenueChangePercent >= 0 ? '+' : ''}
              {summary.todayRevenueChangePercent}%
            </small>
          </dd>
        </div>
      </dl>
    </div>
  );
}
