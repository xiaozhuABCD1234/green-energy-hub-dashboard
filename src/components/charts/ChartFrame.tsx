import ReactECharts from "echarts-for-react";
import type { EChartsOption } from "echarts";

interface ChartFrameProps {
  option: EChartsOption;
  summary: string;
  height: number | string;
  className?: string;
}
export function ChartFrame({
  option,
  summary,
  height,
  className = "",
}: ChartFrameProps) {
  const lightOption: EChartsOption = {
    backgroundColor: "transparent",
    textStyle: {
      color: "#171c19",
      fontFamily: 'Inter, "PingFang SC", "Microsoft YaHei", sans-serif',
    },
    animationDuration: 350,
    ...option,
  };
  return (
    <div
      className={`chart-frame ${className}`.trim()}
      role="img"
      aria-label={summary}
    >
      <ReactECharts
        option={lightOption}
        style={{ height, width: "100%" }}
        notMerge
        lazyUpdate
      />
      <p className="visually-hidden">{summary}</p>
    </div>
  );
}
