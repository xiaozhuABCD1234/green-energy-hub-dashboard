export const chartColors = {
  primary: '#16845b',
  info: '#3478c9',
  purple: '#7655b5',
  forecast: '#8b9690',
  warning: '#c98218',
  grid: '#edf0ee',
} as const;

export const lightChartAxisStyle = {
  axisLine: { lineStyle: { color: '#dfe5e1' } },
  axisLabel: { color: '#7a847e', fontSize: 11 },
  axisTick: { show: false },
  splitLine: { lineStyle: { color: '#edf0ee' } },
};

export const lightChartTooltipStyle = {
  backgroundColor: '#ffffff',
  borderColor: '#e3e8e4',
  borderWidth: 1,
  textStyle: { color: '#171c19', fontSize: 12 },
};
