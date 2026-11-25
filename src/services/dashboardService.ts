import { deviceDetails, overviewBySite, summaryBySite, topologyBySite } from '../mock';
import type {
  DeviceDetail,
  DispatchRecord,
  DispatchRequest,
  OverviewAlarm,
  OverviewData,
  SiteId,
  SystemSummary,
  TopologyNode,
} from '../types';
import { withSimulation, type MockFetchOptions } from './simulation';

const clamp = (value: number, minimum: number, maximum: number): number => Math.min(maximum, Math.max(minimum, value));

export async function getSystemSummary(
  siteId: SiteId = 'enterprise-park',
  options: MockFetchOptions = {},
): Promise<SystemSummary> {
  return withSimulation(() => summaryBySite[siteId]!, options);
}

export function applySummaryTick(summary: SystemSummary, random: () => number = Math.random): SystemSummary {
  const nudge = (amount: number): number => (random() * 2 - 1) * amount;
  const onlineDevices = clamp(Math.round(summary.onlineDevices + nudge(1)), 0, summary.totalDevices);
  const warningCount = clamp(Math.round(summary.warningCount + nudge(1)), 0, summary.totalDevices - onlineDevices);
  return {
    ...summary,
    onlineDevices,
    warningCount,
    systemEfficiency: Number(clamp(summary.systemEfficiency + nudge(0.3), 80, 99.5).toFixed(1)),
    forecastAccuracy: Number(clamp(summary.forecastAccuracy + nudge(0.4), 75, 98).toFixed(1)),
    responseLatencyMs: Number(clamp(summary.responseLatencyMs + nudge(4), 12, 250).toFixed(1)),
    todayRevenue: Math.max(0, Math.round(summary.todayRevenue + random() * 80)),
    updatedAt: new Date().toISOString(),
  };
}

const alarmTemplates: Array<Pick<OverviewAlarm, 'device' | 'cause' | 'recommendation'>> = [
  {
    device: '储能 PCS',
    cause: 'PCS通信波动',
    recommendation: '复核通信网关与 Modbus TCP 心跳状态。',
  },
  {
    device: '光伏逆变器',
    cause: '组串效率偏低',
    recommendation: '检查组串电流偏差并安排热斑巡检。',
  },
  {
    device: '智能并网点',
    cause: '并网电压波动',
    recommendation: '复核无功补偿目标与母线电压。',
  },
];

/** Pure overview alarm simulation: an 18% event gate and a 0.54% overall critical-event probability. */
export function applyOverviewAlarmTick(
  data: OverviewData,
  random: () => number = Math.random,
  now: () => Date = () => new Date(),
): OverviewData {
  if (random() >= 0.18) return data;

  const levelRoll = random();
  const level: OverviewAlarm['level'] = levelRoll >= 0.97 ? 'critical' : levelRoll >= 0.35 ? 'warning' : 'info';
  const template = alarmTemplates[Math.min(alarmTemplates.length - 1, Math.floor(random() * alarmTemplates.length))]!;
  const occurredAt = now().toISOString();
  const alarm: OverviewAlarm = {
    id: `live-${occurredAt}`,
    level,
    device: template.device,
    occurredAt,
    status: 'active',
    cause: template.cause,
    recommendation: template.recommendation,
    history: [
      {
        occurredAt,
        status: 'active',
        note: '模拟遥测连续三个采集周期越过告警阈值。',
      },
    ],
  };
  return { ...data, alarms: [alarm, ...data.alarms].slice(0, 12) };
}

export async function getTopology(
  siteId: SiteId = 'enterprise-park',
  options: MockFetchOptions = {},
): Promise<TopologyNode[]> {
  return withSimulation(() => topologyBySite[siteId]!, options);
}

export async function getDeviceDetail(
  deviceId: string,
  options: MockFetchOptions = {},
): Promise<DeviceDetail | undefined> {
  return withSimulation(() => deviceDetails[deviceId], options);
}

export async function getOverviewData(
  siteId: SiteId = 'enterprise-park',
  options: MockFetchOptions = {},
): Promise<OverviewData> {
  return withSimulation(() => overviewBySite[siteId]!, options);
}

export async function simulateDispatch(
  request: DispatchRequest,
  options: MockFetchOptions = {},
): Promise<DispatchRecord> {
  return withSimulation(
    () => ({
      ...request,
      id: `demo-${request.deviceId}-${Date.now()}`,
      mode: 'demo' as const,
      message: '演示模式：未连接真实设备，策略仅生成模拟下发记录。',
      createdAt: new Date().toISOString(),
    }),
    { latencyMs: 1_000, ...options },
  );
}
