/**
 * Mock 服务的统一包装：模拟延迟、可注入失败与超时保护。
 * 生产路径默认零延迟、零失败，行为与纯 clone 一致；
 * 测试或演示可通过 options 让 StateNotice 的错误分支真正可达。
 */
export interface MockFetchOptions {
  /** 模拟网络延迟（毫秒），默认 0 */
  latencyMs?: number;
  /** 0~1 的失败概率，默认 0 */
  failureRate?: number;
  /** 超时（毫秒），超过即拒绝，默认 8_000 */
  timeoutMs?: number;
  /** 可注入随机源（决定 failureRate 命中），默认 Math.random */
  random?: () => number;
}

export const MOCK_SERVICE_TIMEOUT_MS = 8_000;

const delay = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });

export async function withSimulation<T>(produce: () => T, options: MockFetchOptions = {}): Promise<T> {
  const { latencyMs = 0, failureRate = 0, timeoutMs = MOCK_SERVICE_TIMEOUT_MS, random = Math.random } = options;

  if (failureRate > 0 && random() < failureRate) {
    if (latencyMs > 0) await delay(latencyMs);
    throw new Error('数据服务暂时不可用（模拟错误）');
  }

  if (latencyMs <= 0) return structuredClone(produce());

  let cancelTimeoutGuard: () => void = () => undefined;
  try {
    return await Promise.race([
      delay(latencyMs).then(() => structuredClone(produce())),
      new Promise<never>((_, reject) => {
        const timer = window.setTimeout(() => reject(new Error(`数据服务响应超时（${timeoutMs}ms，模拟）`)), timeoutMs);
        cancelTimeoutGuard = () => window.clearTimeout(timer);
      }),
    ]);
  } finally {
    cancelTimeoutGuard();
  }
}
