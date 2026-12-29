import type { TrendPoint } from '../../types';
import { ChartFrame } from './ChartFrame';
import { getChartTheme } from './chartTheme';

interface TrendLineChartProps {
  data: TrendPoint[];
  title?: string;
  height?: number;
  unit?: string;
}
export function TrendLineChart({ data, title = '趋势', height = 240, unit = '' }: TrendLineChartProps) {
  const theme = getChartTheme();
  const summary = `${title}趋势图，最新值为${data.at(-1)?.value ?? 0}${unit}`;
  return (
    <ChartFrame
      height={height}
      summary={summary}
      option={{
        color: [theme.primary],
        xAxis: {
          type: 'category',
          data: data.map((item) => item.time),
          ...theme.axis,
        },
        yAxis: { type: 'value', ...theme.axis },
        series: [
          {
            type: 'line',
            smooth: true,
            symbol: 'none',
            lineStyle: { color: theme.primary, width: 2 },
            data: data.map((item) => item.value),
          },
        ],
        tooltip: { trigger: 'axis', ...theme.tooltip },
        grid: { left: 36, right: 18, top: 20, bottom: 28 },
      }}
    />
  );
}
