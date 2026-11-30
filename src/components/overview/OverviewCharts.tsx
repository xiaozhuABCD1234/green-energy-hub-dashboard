import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChartFrame } from '../charts/ChartFrame';
import { chartColors, lightChartAxisStyle, lightChartTooltipStyle } from '../charts/chartTheme';
import type { RevenueComposition, TrendPoint } from '../../types';

interface PowerLoadChartProps {
  power: TrendPoint[];
  load: TrendPoint[];
  forecast: TrendPoint[];
}

export function PowerLoadChart({ power, load, forecast }: PowerLoadChartProps) {
  const [period, setPeriod] = useState<Period>('日');
  const now = new Date();
  const displayPower = reshapeTrend(power, period, now);
  const displayLoad = reshapeTrend(load, period, now);
  const displayForecast = reshapeTrend(forecast, period, now);
  const currentTime = currentPeriodLabel(period, now);
  return (
    <div className="power-load-chart relative h-[280px] min-h-[280px] min-[1600px]:h-[210px]">
      <div
        className="period-tabs period-tabs--power absolute right-0 top-px z-[2] flex gap-0.5"
        role="group"
        aria-label="功率负荷统计周期"
      >
        {periods.map((item) => (
          <button
            type="button"
            key={item}
            className="min-w-[28px] rounded-sm border border-transparent px-[7px] py-1 text-[12px] text-text-secondary aria-pressed:true:border-primary aria-pressed:true:bg-primary-soft aria-pressed:true:text-primary"
            aria-pressed={period === item}
            onClick={() => setPeriod(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <ChartFrame
        className="overview-chart h-full w-full"
        height="100%"
        summary={`${period}功率与负荷趋势图，包含光伏出力、园区负荷和预测功率`}
        option={{
          color: [chartColors.info, chartColors.primary, chartColors.forecast],
          tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'line' },
            ...lightChartTooltipStyle,
          },
          legend: {
            top: 0,
            right: 112,
            itemWidth: 17,
            itemHeight: 2,
            textStyle: { color: '#9db4d8', fontSize: 11 },
          },
          grid: { left: 42, right: 10, top: 33, bottom: 24 },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: displayPower.map((item) => item.time),
            ...lightChartAxisStyle,
          },
          yAxis: {
            type: 'value',
            name: 'kW',
            nameTextStyle: { color: '#8fa8cf', fontSize: 11 },
            ...lightChartAxisStyle,
          },
          series: [
            {
              name: '光伏出力',
              type: 'line',
              data: displayPower.map((item) => item.value),
              symbol: 'none',
              smooth: true,
              lineStyle: { color: chartColors.info, width: 2 },
              markLine: {
                silent: true,
                symbol: 'none',
                label: {
                  formatter: '当前时间',
                  color: '#b6c8e8',
                  fontSize: 10,
                  position: 'insideEndTop',
                  distance: 6,
                },
                lineStyle: { color: '#5b79a8', type: 'dashed', width: 1 },
                data: [{ name: '当前时间', xAxis: currentTime }],
              },
            },
            {
              name: '园区负荷',
              type: 'line',
              data: displayLoad.map((item) => item.value),
              symbol: 'none',
              smooth: true,
              lineStyle: { color: chartColors.primary, width: 2 },
            },
            {
              name: '预测功率',
              type: 'line',
              data: displayForecast.map((item) => item.value),
              symbol: 'none',
              lineStyle: {
                color: chartColors.forecast,
                type: 'dashed',
                width: 2,
              },
            },
          ],
        }}
      />
    </div>
  );
}

interface DeviceStatusPanelProps {
  total: number;
  online: number;
  warnings: number;
}

export function DeviceStatusPanel({ total, online, warnings }: DeviceStatusPanelProps) {
  const offline = Math.max(0, total - online - warnings);
  const percentage = (value: number) => (total === 0 ? '0.0' : ((value / total) * 100).toFixed(1));
  const data = [
    {
      name: '在线',
      value: online,
      percent: percentage(online),
      color: chartColors.primary,
      filter: 'online',
    },
    {
      name: '告警',
      value: warnings,
      percent: percentage(warnings),
      color: chartColors.warning,
      filter: 'warning',
    },
    {
      name: '离线',
      value: offline,
      percent: percentage(offline),
      color: chartColors.forecast,
      filter: 'offline',
    },
  ];
  return (
    <div className="device-status-chart relative h-[220px] min-h-[220px] min-[1600px]:h-[145px]">
      <ChartFrame
        className="overview-chart h-full w-[56%]"
        height="100%"
        summary={`设备状态环形图：在线${online}，告警${warnings}，离线${offline}`}
        option={{
          color: data.map((item) => item.color),
          tooltip: { trigger: 'item', ...lightChartTooltipStyle },
          series: [
            {
              type: 'pie',
              radius: ['58%', '78%'],
              center: ['35%', '50%'],
              data: data.map(({ name, value }) => ({ name, value })),
              label: { show: false },
              itemStyle: { borderColor: '#0c1f45', borderWidth: 2 },
            },
          ],
          graphic: [
            {
              type: 'text',
              left: '28%',
              top: '42%',
              style: {
                text: String(total),
                fill: '#e9f2ff',
                fontSize: 18,
                fontWeight: 700,
              },
            },
          ],
        }}
      />
      <nav
        className="device-status-chart__legend absolute right-0.5 top-3 grid w-[48%] gap-[7px]"
        aria-label="按状态查看设备"
      >
        {data.map((item) => (
          <Link
            key={item.name}
            className="grid grid-cols-[6px_1fr_auto_34px] items-center gap-[5px] text-[12px] text-text-secondary no-underline hover:text-text"
            to={`/devices?status=${item.filter}`}
          >
            <i style={{ backgroundColor: item.color }} />
            <span>{item.name}</span>
            <strong>{item.value}</strong>
            <em>{item.percent}%</em>
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function GenerationChart({ data }: { data: TrendPoint[] }) {
  const barData = data.map((item, index) => ({
    value: item.value,
    itemStyle: {
      borderRadius: [3, 3, 0, 0],
      color: index === data.length - 1 ? chartColors.primary : '#3b6398',
    },
  }));
  return (
    <ChartFrame
      className="overview-chart h-[220px] w-full min-[1600px]:h-[160px]"
      height="100%"
      summary="近7日发电量柱状图"
      option={{
        color: [chartColors.primary],
        tooltip: { trigger: 'axis', ...lightChartTooltipStyle },
        grid: { left: 47, right: 9, top: 15, bottom: 24 },
        xAxis: {
          type: 'category',
          data: data.map((item) => item.time),
          ...lightChartAxisStyle,
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: 10_000,
          interval: 2_000,
          ...lightChartAxisStyle,
        },
        series: [
          {
            name: '日发电量',
            type: 'bar',
            data: barData,
            barWidth: '48%',
          },
        ],
      }}
    />
  );
}

const periods = ['日', '周', '月', '年'] as const;
type Period = (typeof periods)[number];
const periodFactor: Record<Period, number> = {
  日: 0.18,
  周: 1,
  月: 4.28,
  年: 52,
};

const weekLabels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

function sampleTrend(data: TrendPoint[], labels: string[]): TrendPoint[] {
  if (data.length === 0) return [];
  if (labels.length === 1) return [{ time: labels[0]!, value: data[0]!.value }];
  return labels.map((time, index) => ({
    time,
    value: data[Math.round((index * (data.length - 1)) / (labels.length - 1))]!.value,
  }));
}

function reshapeTrend(data: TrendPoint[], period: Period, now: Date): TrendPoint[] {
  if (period === '日') return data;
  if (period === '周') return sampleTrend(data, weekLabels);
  if (period === '月') {
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return sampleTrend(
      data,
      Array.from({ length: days }, (_, index) => `${index + 1}日`),
    );
  }
  return sampleTrend(
    data,
    Array.from({ length: 12 }, (_, index) => `${index + 1}月`),
  );
}

function currentPeriodLabel(period: Period, now: Date): string {
  if (period === '日') return `${String(now.getHours()).padStart(2, '0')}:00`;
  if (period === '周') return weekLabels[(now.getDay() + 6) % 7]!;
  if (period === '月') return `${now.getDate()}日`;
  return `${now.getMonth() + 1}月`;
}

export function RevenueChart({ data, composition = [] }: { data: TrendPoint[]; composition?: RevenueComposition[] }) {
  const [period, setPeriod] = useState<Period>('周');
  const displayData = useMemo(
    () =>
      data.map((item) => ({
        ...item,
        value: Number((item.value * periodFactor[period]).toFixed(1)),
      })),
    [data, period],
  );
  return (
    <div className="revenue-chart relative h-[240px] pt-6 min-[1600px]:h-[170px] min-[1600px]:pt-3.5">
      <div className="period-tabs absolute right-0 top-px z-[2] flex gap-0.5" role="group" aria-label="收益统计周期">
        {periods.map((item) => (
          <button
            type="button"
            key={item}
            className="min-w-[28px] rounded-sm border border-transparent px-[7px] py-1 text-[12px] text-text-secondary aria-pressed:true:border-primary aria-pressed:true:bg-primary-soft aria-pressed:true:text-primary"
            aria-pressed={period === item}
            onClick={() => setPeriod(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <ChartFrame
        className="overview-chart h-full w-full"
        height="100%"
        summary={`${period}收益趋势折线图`}
        option={{
          color: [chartColors.primary],
          tooltip: {
            trigger: 'axis',
            ...lightChartTooltipStyle,
            formatter: (parameters: unknown) => {
              const points = Array.isArray(parameters)
                ? (parameters as Array<{
                    axisValue?: string;
                    seriesName?: string;
                    value?: number;
                  }>)
                : [];
              const trend = points.map(
                (point) => `${point.seriesName ?? '运行收益'}：${Number(point.value ?? 0).toLocaleString('zh-CN')} 元`,
              );
              const breakdown = composition.map((item) => `${item.name}：${item.value}%`);
              return [points[0]?.axisValue ?? '', ...trend, '收益构成', ...breakdown].join('<br/>');
            },
          },
          grid: { left: 48, right: 9, top: 13, bottom: 24 },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: displayData.map((item) => item.time),
            ...lightChartAxisStyle,
          },
          yAxis: {
            type: 'value',
            min: 0,
            max: period === '周' ? 15_000 : undefined,
            ...lightChartAxisStyle,
          },
          series: [
            {
              name: '运行收益',
              type: 'line',
              data: displayData.map((item) => item.value),
              smooth: true,
              symbolSize: 4,
              lineStyle: { color: chartColors.primary, width: 2 },
              itemStyle: { color: chartColors.primary },
            },
          ],
        }}
      />
    </div>
  );
}
