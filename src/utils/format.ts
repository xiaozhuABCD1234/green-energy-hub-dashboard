/** 数值展示统一收口：避免二进制浮点误差直接漏到界面（如 13.200000000000003ms）。 */
export const formatFixed = (value: number, digits = 1): string => value.toFixed(digits);

/** 带符号差值，如 +1.4 / -2.0。 */
export const formatDelta = (value: number, digits = 1): string =>
  `${value >= 0 ? '+' : ''}${formatFixed(value, digits)}`;

const pad2 = (value: number): string => String(value).padStart(2, '0');

/**
 * 日期时间展示统一收口：本地时区 `YYYY-MM-DD HH:mm`，可选带秒。
 * 无效输入原样返回，避免把 Invalid Date 渲染到界面。
 */
export const formatDateTime = (value: string | Date, { seconds = false } = {}): string => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const base = `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  return seconds ? `${base}:${pad2(date.getSeconds())}` : base;
};

/** 日期 `YYYY-MM-DD`（本地时区），与时钟分两行展示时成对使用。 */
export const formatDate = (value: string | Date): string => formatDateTime(value).slice(0, 10);

/** 时钟 `HH:mm:ss`（本地时区）。 */
export const formatClock = (value: string | Date): string => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
};

/** 当日时间 `HH:mm`（本地时区）。 */
export const formatTimeOfDay = (value: string | Date): string => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
};
