import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChartFrame } from '../charts/ChartFrame';
import { getChartTheme } from '../charts/chartTheme';
import type { RevenueComposition, TrendPoint } from '../../types';

interface PowerLoadChartProps {
  power: TrendPoint[];
  load: TrendPoint[];
  forecast: TrendPoint[];
  /** 统计周期由父级持有：周期按钮放在面板的「功率与负荷」标题行里（见 PowerPeriodTabs）。 */
  period: ChartPeriod;
}

export function PowerLoadChart({ power, load, forecast, period }: PowerLoadChartProps) {
  const now = new Date();
  const theme = getChartTheme();
  const displayPower = reshapeTrend(power, period, now);
  const displayLoad = reshapeTrend(load, period, now);
  const displayForecast = reshapeTrend(forecast, period, now);
  const currentTime = currentPeriodLabel(period, now);
  // 「当前时间」标线落在曲线最左侧时，标签默认画在标线左边，会被纵轴单位「kW」压住——改画到标线右侧。
  const markIndex = displayPower.findIndex((item) => item.time === currentTime);
  const markLabelOnRight = markIndex >= 0 && markIndex <= Math.max(1, displayPower.length * 0.14);
  return (
    // 画布用确定的 clamp 高度：ECharts 不会跟随容器后期拉伸重绘，不能依赖 flex 撑高。
    <div className="power-load-chart flex min-h-0 flex-col">
      <div className="h-[clamp(180px,13vw,240px)] w-full">
        <ChartFrame
          className="h-full w-full"
          height="100%"
          summary={`${period}功率与负荷趋势图，包含光伏出力、园区负荷和预测功率`}
          option={{
            color: [theme.info, theme.primary, theme.forecast],
            tooltip: {
              trigger: 'axis',
              axisPointer: { type: 'line' },
              ...theme.tooltip,
            },
            legend: {
              // 图例放底部：顶部留给「当前时间」标线文字，窄面板下两者不再相撞。
              bottom: 2,
              left: 'center',
              type: 'scroll',
              itemWidth: 17,
              itemHeight: 2,
              textStyle: { color: theme.legendText, fontSize: 15 },
            },
            grid: { left: 42, right: 10, top: 30, bottom: 42 },
            xAxis: {
              type: 'category',
              boundaryGap: false,
              data: displayPower.map((item) => item.time),
              ...theme.axis,
            },
            yAxis: {
              type: 'value',
              name: 'kW',
              nameTextStyle: { color: theme.axisName, fontSize: 15 },
              ...theme.axis,
            },
            series: [
              {
                name: '光伏出力',
                type: 'line',
                data: displayPower.map((item) => item.value),
                symbol: 'none',
                smooth: true,
                lineStyle: { color: theme.info, width: 2 },
                markLine: {
                  silent: true,
                  symbol: 'none',
                  label: {
                    formatter: '当前时间',
                    color: theme.markLabel,
                    fontSize: 14,
                    position: 'insideEndTop',
                    // 负的 distance 把标签推到标线另一侧，align 同步翻转
                    distance: markLabelOnRight ? -6 : 6,
                    align: markLabelOnRight ? 'left' : 'right',
                    rotate: 0,
                  },
                  lineStyle: { color: theme.markLine, type: 'dashed', width: 1 },
                  data: [{ name: '当前时间', xAxis: currentTime }],
                },
              },
              {
                name: '园区负荷',
                type: 'line',
                data: displayLoad.map((item) => item.value),
                symbol: 'none',
                smooth: true,
                lineStyle: { color: theme.primary, width: 2 },
              },
              {
                name: '预测功率',
                type: 'line',
                data: displayForecast.map((item) => item.value),
                symbol: 'none',
                lineStyle: {
                  color: theme.forecast,
                  type: 'dashed',
                  width: 2,
                },
              },
            ],
          }}
        />
      </div>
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
  const theme = getChartTheme();
  const data = [
    {
      name: '在线',
      value: online,
      percent: percentage(online),
      color: theme.primary,
      filter: 'online',
    },
    {
      name: '告警',
      value: warnings,
      percent: percentage(warnings),
      color: theme.warning,
      filter: 'warning',
    },
    {
      name: '离线',
      value: offline,
      percent: percentage(offline),
      color: theme.forecast,
      filter: 'offline',
    },
  ];
  return (
    <div className="device-status-chart relative h-[clamp(150px,12vw,220px)]">
      <ChartFrame
        className="overview-chart h-full w-[56%]"
        height="100%"
        summary={`设备状态环形图：在线${online}，告警${warnings}，离线${offline}`}
        option={{
          color: data.map((item) => item.color),
          tooltip: { trigger: 'item', ...theme.tooltip },
          series: [
            {
              type: 'pie',
              radius: ['58%', '78%'],
              center: ['35%', '50%'],
              data: data.map(({ name, value }) => ({ name, value })),
              label: { show: false },
              itemStyle: { borderColor: theme.panelTone, borderWidth: 2 },
            },
          ],
          graphic: [
            {
              type: 'text',
              left: '28%',
              top: '42%',
              style: {
                text: String(total),
                fill: theme.baseText,
                fontSize: 24,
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
        {/* 状态名不换行、数值右对齐贴着百分比：窄面板里不会把「在线」挤成竖排。 */}
        {data.map((item) => (
          <Link
            key={item.name}
            className="grid grid-cols-[6px_max-content_minmax(0,1fr)_max-content] items-center gap-[5px] text-[16px] text-text-secondary no-underline hover:text-text"
            to={`/devices?status=${item.filter}`}
          >
            <i style={{ backgroundColor: item.color }} />
            <span className="whitespace-nowrap">{item.name}</span>
            <strong className="text-right">{item.value}</strong>
            <em>{item.percent}%</em>
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function GenerationChart({ data }: { data: TrendPoint[] }) {
  const theme = getChartTheme();
  const barData = data.map((item, index) => ({
    value: item.value,
    itemStyle: {
      borderRadius: [3, 3, 0, 0],
      color: index === data.length - 1 ? theme.primary : theme.mutedBar,
    },
  }));
  return (
    <ChartFrame
      className="overview-chart h-[clamp(160px,12vw,220px)] w-full"
      height="100%"
      summary="近7日发电量柱状图"
      option={{
        color: [theme.primary],
        tooltip: { trigger: 'axis', ...theme.tooltip },
        grid: { left: 47, right: 9, top: 15, bottom: 24 },
        xAxis: {
          type: 'category',
          data: data.map((item) => item.time),
          ...theme.axis,
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: 10_000,
          interval: 2_000,
          ...theme.axis,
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
export type ChartPeriod = (typeof periods)[number];
const periodTabClass =
  'min-w-[28px] rounded-sm border border-transparent px-[7px] py-1 text-[16px] text-text-secondary aria-pressed:true:border-primary aria-pressed:true:bg-primary-soft aria-pressed:true:text-primary';

/** 功率负荷曲线的统计周期：按钮放在面板的「功率与负荷」标题行里，不占画布上方的独立一行。 */
export function PowerPeriodTabs({ value, onChange }: { value: ChartPeriod; onChange: (period: ChartPeriod) => void }) {
  return (
    <div className="period-tabs flex gap-0.5" role="group" aria-label="功率负荷统计周期">
      {periods.map((item) => (
        <button
          type="button"
          key={item}
          className={periodTabClass}
          aria-pressed={value === item}
          onClick={() => onChange(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

function reshapeTrend(data: TrendPoint[], period: ChartPeriod, now: Date): TrendPoint[] {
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

function currentPeriodLabel(period: ChartPeriod, now: Date): string {
  if (period === '日') return `${String(now.getHours()).padStart(2, '0')}:00`;
  if (period === '周') return weekLabels[(now.getDay() + 6) % 7]!;
  if (period === '月') return `${now.getDate()}日`;
  return `${now.getMonth() + 1}月`;
}

const periodFactor: Record<ChartPeriod, number> = {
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

export function RevenueChart({ data, composition = [] }: { data: TrendPoint[]; composition?: RevenueComposition[] }) {
  const [period, setPeriod] = useState<ChartPeriod>('周');
  const theme = getChartTheme();
  const displayData = useMemo(
    () =>
      data.map((item) => ({
        ...item,
        value: Number((item.value * periodFactor[period]).toFixed(1)),
      })),
    [data, period],
  );
  return (
    <div className="revenue-chart relative h-[clamp(170px,13vw,240px)] pt-6">
      <div className="period-tabs absolute right-0 top-px z-[2] flex gap-0.5" role="group" aria-label="收益统计周期">
        {periods.map((item) => (
          <button
            type="button"
            key={item}
            className={periodTabClass}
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
          color: [theme.primary],
          tooltip: {
            trigger: 'axis',
            ...theme.tooltip,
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
            ...theme.axis,
          },
          yAxis: {
            type: 'value',
            min: 0,
            max: period === '周' ? 15_000 : undefined,
            ...theme.axis,
          },
          series: [
            {
              name: '运行收益',
              type: 'line',
              data: displayData.map((item) => item.value),
              smooth: true,
              symbolSize: 4,
              lineStyle: { color: theme.primary, width: 2 },
              itemStyle: { color: theme.primary },
            },
          ],
        }}
      />
    </div>
  );
}
