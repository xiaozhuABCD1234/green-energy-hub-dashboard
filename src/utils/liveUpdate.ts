export const clamp = (
  value: number,
  minimum: number,
  maximum: number,
): number => Math.min(maximum, Math.max(minimum, value));

export const boundedNudge = (
  value: number,
  minimum: number,
  maximum: number,
  delta: number,
  random: () => number = Math.random,
): number => clamp(value + (random() * 2 - 1) * delta, minimum, maximum);

export function createBoundedInterval(
  callback: () => void,
  milliseconds: number,
): () => void {
  const safeMilliseconds = Number.isFinite(milliseconds)
    ? clamp(Math.round(milliseconds), 1_000, 60_000)
    : 1_000;
  const timer = window.setInterval(callback, safeMilliseconds);
  return () => window.clearInterval(timer);
}
