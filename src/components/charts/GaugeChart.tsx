import { ChartFrame } from "./ChartFrame";

interface GaugeChartProps {
  value: number;
  title: string;
  height?: number;
  unit?: string;
  max?: number;
}
export function GaugeChart({
  value,
  title,
  height = 220,
  unit = "%",
  max = 100,
}: GaugeChartProps) {
  const summary = `${title}仪表盘，当前${value}${unit}，满量程${max}${unit}`;
  return (
    <ChartFrame
      height={height}
      summary={summary}
      option={{
        series: [
          {
            type: "gauge",
            max,
            detail: { formatter: `{value}${unit}` },
            data: [{ value, name: title }],
          },
        ],
      }}
    />
  );
}
