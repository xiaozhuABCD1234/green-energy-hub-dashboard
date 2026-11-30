import type { DashboardTheme } from '../../config/dashboardPreferences';

/**
 * 图表皮肤调色板：与 index.css 的 [data-theme] 块一一对应。
 * 新增皮肤时在此登记同名条目即可，组件通过 getChartTheme() 动态取用。
 */
export interface ChartPalette {
  primary: string;
  info: string;
  purple: string;
  forecast: string;
  warning: string;
  grid: string;
  /** 图表基础文本（轴外标题、graphic 等）。 */
  baseText: string;
  legendText: string;
  axisName: string;
  markLabel: string;
  markLine: string;
  mutedBar: string;
  /** 面板底色近似值（canvas 里无法解析 CSS 变量，如环形图描边）。 */
  panelTone: string;
  areaPrimary: string;
  areaInfo: string;
  axis: {
    axisLine: { lineStyle: { color: string } };
    axisLabel: { color: string; fontSize: number };
    axisTick: { show: boolean };
    splitLine: { lineStyle: { color: string } };
  };
  tooltip: {
    backgroundColor: string;
    borderColor: string;
    borderWidth: number;
    textStyle: { color: string; fontSize: number };
  };
}

export const chartThemes: Record<DashboardTheme, ChartPalette> = {
  standard: {
    primary: '#38bdf8',
    info: '#60a5fa',
    purple: '#a78bfa',
    forecast: '#7c93b8',
    warning: '#f5a623',
    grid: 'rgb(110 150 210 / 0.14)',
    baseText: '#dbe9ff',
    legendText: '#9db4d8',
    axisName: '#8fa8cf',
    markLabel: '#b6c8e8',
    markLine: '#5b79a8',
    mutedBar: '#3b6398',
    panelTone: '#0c1f45',
    areaPrimary: 'rgba(56, 189, 248, .12)',
    areaInfo: 'rgba(96, 165, 250, .12)',
    axis: {
      axisLine: { lineStyle: { color: '#2b4a7e' } },
      axisLabel: { color: '#9db4d8', fontSize: 11 },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: 'rgb(110 150 210 / 0.12)' } },
    },
    tooltip: {
      backgroundColor: '#10254d',
      borderColor: '#2e5a96',
      borderWidth: 1,
      textStyle: { color: '#e9f2ff', fontSize: 12 },
    },
  },
  contrast: {
    primary: '#6ccaff',
    info: '#93bbfd',
    purple: '#c4b5fd',
    forecast: '#a9c0e0',
    warning: '#ffb742',
    grid: 'rgb(108 202 255 / 0.2)',
    baseText: '#ffffff',
    legendText: '#dbe7f7',
    axisName: '#dbe7f7',
    markLabel: '#ffffff',
    markLine: '#6a8fc7',
    mutedBar: '#4a6ea8',
    panelTone: '#05070d',
    areaPrimary: 'rgba(108, 202, 255, .16)',
    areaInfo: 'rgba(147, 187, 253, .16)',
    axis: {
      axisLine: { lineStyle: { color: '#4a6ea8' } },
      axisLabel: { color: '#dbe7f7', fontSize: 11 },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: 'rgb(108 202 255 / 0.18)' } },
    },
    tooltip: {
      backgroundColor: '#05070d',
      borderColor: '#4a6ea8',
      borderWidth: 1,
      textStyle: { color: '#ffffff', fontSize: 12 },
    },
  },
  jade: {
    primary: '#16845b',
    info: '#3478c9',
    purple: '#7655b5',
    forecast: '#8b9690',
    warning: '#c98218',
    grid: '#edf0ee',
    baseText: '#171c19',
    legendText: '#59635d',
    axisName: '#7a847e',
    markLabel: '#59635d',
    markLine: '#aeb8b2',
    mutedBar: '#91bdaa',
    panelTone: '#ffffff',
    areaPrimary: 'rgba(22, 132, 91, .12)',
    areaInfo: 'rgba(52, 120, 201, .1)',
    axis: {
      axisLine: { lineStyle: { color: '#dfe5e1' } },
      axisLabel: { color: '#7a847e', fontSize: 11 },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#edf0ee' } },
    },
    tooltip: {
      backgroundColor: '#ffffff',
      borderColor: '#e3e8e4',
      borderWidth: 1,
      textStyle: { color: '#171c19', fontSize: 12 },
    },
  },
};

/** 读取当前 data-theme 对应的图表调色板（未登记主题回退 standard）。 */
export function getChartTheme(): ChartPalette {
  const theme = document.documentElement.dataset.theme as DashboardTheme | undefined;
  return (theme && chartThemes[theme]) || chartThemes.standard;
}

/* 兼容别名：历史组件直接引用 standard 皮肤的字段。新代码请用 getChartTheme()。 */
export const chartColors = chartThemes.standard;
export const lightChartAxisStyle = chartThemes.standard.axis;
export const lightChartTooltipStyle = chartThemes.standard.tooltip;
