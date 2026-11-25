import type { SystemSummary } from "../../types";

interface OverviewMetricStripProps {
  summary: SystemSummary;
}

interface MetricDefinition {
  key:
    | "totalDevices"
    | "onlineDevices"
    | "warningCount"
    | "systemEfficiency"
    | "forecastAccuracy"
    | "responseLatencyMs";
  label: string;
  unit: string;
  comparison: (summary: SystemSummary) => string;
}

const metrics: MetricDefinition[] = [
  {
    key: "totalDevices",
    label: "设备总数",
    unit: "台",
    comparison: () => "已纳入统一监测",
  },
  {
    key: "onlineDevices",
    label: "在线设备",
    unit: "台",
    comparison: (summary) =>
      `在线率 ${((summary.onlineDevices / Math.max(summary.totalDevices, 1)) * 100).toFixed(1)}%`,
  },
  {
    key: "warningCount",
    label: "告警数量",
    unit: "条",
    comparison: (summary) =>
      `占设备 ${((summary.warningCount / Math.max(summary.totalDevices, 1)) * 100).toFixed(1)}%`,
  },
  {
    key: "systemEfficiency",
    label: "系统效率",
    unit: "%",
    comparison: (summary) =>
      `较 95% 目标 ${summary.systemEfficiency >= 95 ? "+" : ""}${(summary.systemEfficiency - 95).toFixed(1)}%`,
  },
  {
    key: "forecastAccuracy",
    label: "预测准确率",
    unit: "%",
    comparison: (summary) =>
      `较 90% 目标 ${summary.forecastAccuracy >= 90 ? "+" : ""}${(summary.forecastAccuracy - 90).toFixed(1)}%`,
  },
  {
    key: "responseLatencyMs",
    label: "响应延时",
    unit: "ms",
    comparison: (summary) =>
      `较 50ms 目标低 ${Math.max(0, 50 - summary.responseLatencyMs)}ms`,
  },
];

export function OverviewMetricStrip({ summary }: OverviewMetricStripProps) {
  return (
    <div className="overview-summary">
      <div className="overview-summary__metrics">
        {metrics.map(({ key, label, unit, comparison }) => (
          <article
            className={`overview-metric overview-metric--${key}`}
            key={key}
            aria-label={`${label} ${summary[key]}${unit}`}
          >
            <span className="overview-metric__label">{label}</span>
            <div className="overview-metric__value">
              <strong>{summary[key]}</strong>
              <small>{unit}</small>
            </div>
            <small className="overview-metric__comparison">
              {comparison(summary)}
            </small>
          </article>
        ))}
        <article
          className="overview-metric overview-metric--revenue"
          aria-label={`今日运行收益 ${summary.todayRevenue}元`}
        >
          <span className="overview-metric__label">今日运行收益</span>
          <div className="overview-metric__value">
            <strong>{summary.todayRevenue.toLocaleString("zh-CN")}</strong>
            <small>元</small>
          </div>
          <small className="overview-metric__comparison">
            较昨日 {summary.todayRevenueChangePercent >= 0 ? "+" : ""}
            {summary.todayRevenueChangePercent}%
          </small>
        </article>
      </div>
    </div>
  );
}
