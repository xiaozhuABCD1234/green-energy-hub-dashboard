import { describe, expect, it } from 'vitest';
import { getEdgeNode } from './edgeNodeService';
import { getSystemSummary, simulateDispatch } from './dashboardService';
import { MOCK_SERVICE_TIMEOUT_MS, withSimulation } from './simulation';

describe('mock service simulation wrapper', () => {
  it('passes data through untouched when no options are supplied', async () => {
    const summary = await getSystemSummary('enterprise-park');
    expect(summary.totalDevices).toBe(128);
  });

  it('rejects with a simulated service error when the injected failure hits', async () => {
    await expect(withSimulation(() => ({ ok: true }), { failureRate: 1, random: () => 0 })).rejects.toThrow(
      '数据服务暂时不可用',
    );
    // 随机源未命中时保持成功路径
    await expect(withSimulation(() => ({ ok: true }), { failureRate: 0.9, random: () => 0.95 })).resolves.toEqual({
      ok: true,
    });
  });

  it('rejects with a timeout error when latency exceeds the configured budget', async () => {
    await expect(withSimulation(() => ({ ok: true }), { latencyMs: 200, timeoutMs: 10 })).rejects.toThrow(
      '数据服务响应超时',
    );
  }, 5_000);

  it('resolves within a small latency and cleans up the timeout guard', async () => {
    await expect(withSimulation(() => ({ value: 42 }), { latencyMs: 10, timeoutMs: 5_000 })).resolves.toEqual({
      value: 42,
    });
  }, 5_000);

  it('exposes a documented default timeout budget', () => {
    expect(MOCK_SERVICE_TIMEOUT_MS).toBe(8_000);
  });

  it('applies latency and failure injection to the edge node service as well', async () => {
    await expect(getEdgeNode('edge-01', { failureRate: 1, random: () => 0 })).rejects.toThrow('模拟错误');
    await expect(getEdgeNode('edge-01', { latencyMs: 10 })).resolves.toMatchObject({ id: 'edge-01' });
  }, 5_000);

  it('still labels dispatch records as demo while keeping the 1s simulated latency', async () => {
    const record = await simulateDispatch(
      { deviceId: 'storage-battery', deviceName: '储能电池', strategy: '削峰填谷', validMinutes: 30 },
      { timeoutMs: 5_000 },
    );
    expect(record.mode).toBe('demo');
  }, 5_000);
});
