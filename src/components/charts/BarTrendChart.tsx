import type { TrendPoint } from "../../types";
import { ChartFrame } from "./ChartFrame";
import {
  chartColors,
  lightChartAxisStyle,
  lightChartTooltipStyle,
} from "./chartTheme";

interface BarTrendChartProps {
  data: TrendPoint[];
  title?: string;
  height?: number;
  unit?: string;
}
export function BarTrendChart({
  data,
  title = "柱状趋势",
  height = 240,
  unit = "",
}: BarTrendChartProps) {
  const summary = `${title}柱状图，共${data.length}个数据点，单位${unit || "未指定"}`;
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
            type: "bar",
            data: data.map((item) => item.value),
            barMaxWidth: 28,
            itemStyle: {
              color: chartColors.primary,
              borderRadius: [3, 3, 0, 0],
            },
          },
        ],
        tooltip: { trigger: "axis", ...lightChartTooltipStyle },
        grid: { left: 36, right: 18, top: 20, bottom: 28 },
      }}
    />
  );
}
