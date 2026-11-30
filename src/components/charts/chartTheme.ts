export const chartColors = {
  primary: '#38bdf8',
  info: '#60a5fa',
  purple: '#a78bfa',
  forecast: '#7c93b8',
  warning: '#f5a623',
  grid: 'rgb(110 150 210 / 0.14)',
} as const;

export const lightChartAxisStyle = {
  axisLine: { lineStyle: { color: '#2b4a7e' } },
  axisLabel: { color: '#9db4d8', fontSize: 11 },
  axisTick: { show: false },
  splitLine: { lineStyle: { color: 'rgb(110 150 210 / 0.12)' } },
};

export const lightChartTooltipStyle = {
  backgroundColor: '#10254d',
  borderColor: '#2e5a96',
  borderWidth: 1,
  textStyle: { color: '#e9f2ff', fontSize: 12 },
};
