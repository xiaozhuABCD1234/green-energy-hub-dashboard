import type { TrendPoint } from "../../types";
import { ChartFrame } from "./ChartFrame";
import {
  chartColors,
  lightChartAxisStyle,
  lightChartTooltipStyle,
} from "./chartTheme";

interface TrendLineChartProps {
  data: TrendPoint[];
  title?: string;
  height?: number;
  unit?: string;
}
export function TrendLineChart({
  data,
  title = "趋势",
  height = 240,
  unit = "",
}: TrendLineChartProps) {
  const summary = `${title}趋势图，最新值为${data.at(-1)?.value ?? 0}${unit}`;
  return (
    <ChartFrame
      height={height}
      summary={summary}
      option={{
        color: [chartColors.primary],
        xAxis: {
          type: "category",
          data: data.map((item) => item.time),
          ...lightChartAxisStyle,
        },
        yAxis: { type: "value", ...lightChartAxisStyle },
        series: [
          {
            type: "line",
            smooth: true,
            symbol: "none",
            lineStyle: { color: chartColors.primary, width: 2 },
            data: data.map((item) => item.value),
          },
        ],
        tooltip: { trigger: "axis", ...lightChartTooltipStyle },
        grid: { left: 36, right: 18, top: 20, bottom: 28 },
      }}
    />
  );
}
