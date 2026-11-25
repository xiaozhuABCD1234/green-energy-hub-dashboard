import { ChartFrame } from "./ChartFrame";

interface MiniSparklineProps {
  data: number[];
  label: string;
  height?: number;
}
export function MiniSparkline({
  data,
  label,
  height = 56,
}: MiniSparklineProps) {
  const summary = `${label}迷你趋势图，最新值${data.at(-1) ?? 0}`;
  return (
    <ChartFrame
      height={height}
      summary={summary}
      option={{
        xAxis: {
          type: "category",
          show: false,
          data: data.map((_, index) => String(index + 1)),
        },
        yAxis: { type: "value", show: false },
        grid: { left: 0, right: 0, top: 2, bottom: 2 },
        series: [
          { type: "line", data, smooth: true, symbol: "none", areaStyle: {} },
        ],
      }}
    />
  );
}
