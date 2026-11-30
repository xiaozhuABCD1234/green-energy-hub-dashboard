import type { TrendPoint } from '../../types';
import { ChartFrame } from './ChartFrame';
import { getChartTheme } from './chartTheme';

interface BarTrendChartProps {
  data: TrendPoint[];
  title?: string;
  height?: number;
  unit?: string;
}
export function BarTrendChart({ data, title = '柱状趋势', height = 240, unit = '' }: BarTrendChartProps) {
  const theme = getChartTheme();
  const summary = `${title}柱状图，共${data.length}个数据点，单位${unit || '未指定'}`;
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
            type: 'bar',
            data: data.map((item) => item.value),
            barMaxWidth: 28,
            itemStyle: {
              color: theme.primary,
              borderRadius: [3, 3, 0, 0],
            },
          },
        ],
        tooltip: { trigger: 'axis', ...theme.tooltip },
        grid: { left: 36, right: 18, top: 20, bottom: 28 },
      }}
    />
  );
}
