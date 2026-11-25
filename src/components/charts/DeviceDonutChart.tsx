import { ChartFrame } from "./ChartFrame";
import { chartColors, lightChartTooltipStyle } from "./chartTheme";

export interface DonutItem {
  name: string;
  value: number;
}
interface DeviceDonutChartProps {
  data: DonutItem[];
  title?: string;
  height?: number;
}
export function DeviceDonutChart({
  data,
  title = "设备状态",
  height = 220,
}: DeviceDonutChartProps) {
  const summary = `${title}环形图：${data.map((item) => `${item.name}${item.value}`).join("，")}`;
  return (
    <ChartFrame
      height={height}
      summary={summary}
      option={{
        color: [
          chartColors.primary,
          chartColors.info,
          chartColors.warning,
          chartColors.forecast,
        ],
        tooltip: { trigger: "item", ...lightChartTooltipStyle },
        series: [
          {
            type: "pie",
            radius: ["55%", "78%"],
            data,
            label: { color: "#4f5953", formatter: "{b}: {c}" },
            itemStyle: { borderColor: "#ffffff", borderWidth: 2 },
          },
        ],
      }}
    />
  );
}
