/** 数值展示统一收口：避免二进制浮点误差直接漏到界面（如 13.200000000000003ms）。 */
export const formatFixed = (value: number, digits = 1): string => value.toFixed(digits);

/** 带符号差值，如 +1.4 / -2.0。 */
export const formatDelta = (value: number, digits = 1): string =>
  `${value >= 0 ? '+' : ''}${formatFixed(value, digits)}`;
