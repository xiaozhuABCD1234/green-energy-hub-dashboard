import type { EChartsOption } from 'echarts';
import { ChartFrame } from '../charts/ChartFrame';
import { chartColors, lightChartAxisStyle, lightChartTooltipStyle } from '../charts/chartTheme';
import type { EdgeTrends } from '../../types';

const grid = { left: 38, right: 12, top: 32, bottom: 26 };

const lineSeries = (name: string, data: number[], color: string, areaColor?: string) => ({
  name,
  type: 'line' as const,
  smooth: true,
  showSymbol: false,
  data,
  lineStyle: { color, width: 2 },
  itemStyle: { color },
  areaStyle: areaColor ? { color: areaColor, opacity: 0.22 } : undefined,
});

const formatTimeLabel = (value: number): string => {
  const date = new Date(value);
  const pad = (part: number): string => String(part).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const createRangeLabels = (count: number, hours: number, updatedAt?: string): string[] => {
  const parsedEnd = updatedAt ? new Date(updatedAt).getTime() : Date.now();
  const end = Number.isFinite(parsedEnd) ? parsedEnd : Date.now();
  const start = end - hours * 60 * 60 * 1_000;
  const interval = count > 1 ? (end - start) / (count - 1) : 0;
  return Array.from({ length: count }, (_, index) => formatTimeLabel(start + interval * index));
};

const chartOption = (
  series: EChartsOption['series'],
  labels: string[],
  valueRange?: { minimum: number; maximum: number },
): EChartsOption => ({
  animationDuration: 350,
  tooltip: { trigger: 'axis', ...lightChartTooltipStyle },
  legend: {
    show: true,
    top: 1,
    right: 6,
    textStyle: { color: '#9db4d8', fontSize: 12 },
    itemWidth: 14,
    itemHeight: 2,
  },
  grid,
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: labels,
    ...lightChartAxisStyle,
    axisLabel: {
      ...lightChartAxisStyle.axisLabel,
      fontSize: 12,
      interval: Math.max(0, Math.floor(labels.length / 4) - 1),
    },
  },
  yAxis: {
    type: 'value',
    min: valueRange?.minimum,
    max: valueRange?.maximum,
    splitNumber: valueRange ? 1 : 3,
    ...lightChartAxisStyle,
    axisLabel: { ...lightChartAxisStyle.axisLabel, fontSize: 12 },
  },
  series,
});

function TrendSurface({ title, summary, option }: { title: string; summary: string; option: EChartsOption }) {
  return (
    <article className="edge-trend-surface min-h-0 min-w-0 overflow-hidden rounded-[9px] border border-border max-[1023px]:min-h-[280px]">
      <header className="flex min-h-[44px] items-center justify-between border-b border-border px-2.5 py-2">
        <div className="flex items-baseline gap-1.5">
          <h3 className="m-0 text-[13px] text-text">{title}</h3>
        </div>
        <i className="text-[12px] not-italic text-success">实时</i>
      </header>
      <ChartFrame
        className="edge-trend-chart h-[220px] overflow-hidden"
        height="100%"
        summary={summary}
        option={option}
      />
    </article>
  );
}

export function EdgeTrendGrid({
  trends,
  updatedAt,
  timeRange = '1h',
}: {
  trends: EdgeTrends;
  updatedAt?: string;
  timeRange?: '1h' | '6h' | '24h';
}) {
  const count = trends.cpuPercent.length;
  const hours = Number.parseInt(timeRange, 10);
  const rangeLabel = `近${hours}小时`;
  const labels = createRangeLabels(count, hours, updatedAt);
  const onlineStatus = trends.onlineDevices.map((value) => (value > 0 ? 1 : 0));
  return (
    <section className="edge-trend-region hud-panel mt-4 min-w-0 rounded-lg border border-border bg-surface p-[18px] shadow-panel">
      <header className="mb-[13px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="m-0 text-[18px] text-text">趋势监控</h2>
        </div>
        <small className="text-[12px] text-text-secondary">
          {rangeLabel} · {labels.at(0)} — {labels.at(-1)} · 实时更新
        </small>
      </header>
      <div className="edge-trend-grid grid grid-cols-4 gap-4 max-[1439px]:grid-cols-2 max-[1023px]:grid-cols-1">
        <TrendSurface
          title={`资源利用率趋势（${rangeLabel}）`}
          summary={`资源利用率趋势，${rangeLabel} ${count} 个数据点，CPU、NPU 与内存占用率实时变化`}
          option={chartOption(
            [
              lineSeries('CPU', trends.cpuPercent, chartColors.info),
              lineSeries('NPU', trends.npuPercent, chartColors.purple),
              lineSeries('内存', trends.memoryPercent, chartColors.primary),
            ],
            labels,
          )}
        />
        <TrendSurface
          title={`推理时延趋势（${rangeLabel}）`}
          summary={`推理时延趋势，${rangeLabel} ${trends.latencyMs.length} 个数据点，单位毫秒`}
          option={chartOption(
            [lineSeries('时延 ms', trends.latencyMs, chartColors.primary, 'rgba(56, 189, 248, .12)')],
            labels,
          )}
        />
        <TrendSurface
          title={`推理吞吐量趋势（${rangeLabel}）`}
          summary={`推理吞吐量趋势，${rangeLabel} ${trends.throughputPerSecond.length} 个数据点，单位次每秒`}
          option={chartOption(
            [lineSeries('吞吐 FPS', trends.throughputPerSecond, chartColors.info, 'rgba(96, 165, 250, .12)')],
            labels,
          )}
        />
        <TrendSurface
          title={`节点在线状态（${rangeLabel}）`}
          summary={`节点在线状态趋势，${rangeLabel} ${onlineStatus.length} 个数据点，0/1 归一化，当前节点恒久在线`}
          option={chartOption([lineSeries('在线', onlineStatus, chartColors.primary)], labels, {
            minimum: 0,
            maximum: 1,
          })}
        />
      </div>
    </section>
  );
}
