import { echarts, ReactECharts } from './echarts';
import { getChartTheme } from './chartTheme';
import type { EChartsOption } from 'echarts';

interface ChartFrameProps {
  option: EChartsOption;
  summary: string;
  height: number | string;
  className?: string;
}
export function ChartFrame({ option, summary, height, className = '' }: ChartFrameProps) {
  const baseOption: EChartsOption = {
    backgroundColor: 'transparent',
    textStyle: {
      color: getChartTheme().baseText,
      fontFamily: 'Inter, "PingFang SC", "Microsoft YaHei", sans-serif',
    },
    animationDuration: 350,
    ...option,
  };
  return (
    <div className={`chart-frame ${className}`.trim()} role="img" aria-label={summary}>
      <ReactECharts echarts={echarts} option={baseOption} style={{ height, width: '100%' }} notMerge lazyUpdate />
      <p className="sr-only">{summary}</p>
    </div>
  );
}
