import type { DeviceDetail, OverviewData, Site, SiteId, SystemSummary, TopologyNode, TrendPoint } from '../types';

export const sites: Site[] = [
  { id: 'enterprise-park', name: '华东智慧能源园区', productTier: 'enterprise', location: '上海' },
  { id: 'pro-campus', name: '江南零碳校园', productTier: 'pro', location: '杭州' },
  { id: 'lite-farm', name: '云岭光伏农场', productTier: 'lite', location: '云南' },
];

const summaries: Record<SiteId, SystemSummary> = {
  'enterprise-park': {
    siteId: 'enterprise-park', siteName: '华东智慧能源园区', productTier: 'enterprise',
    totalDevices: 128, onlineDevices: 121, warningCount: 2, alarmCount: 2, systemEfficiency: 96.4,
    forecastAccuracy: 92.7, responseLatencyMs: 36, todayRevenue: 38620, todayRevenueChangePercent: 8.6,
    pvPowerKw: 5230, loadPowerKw: 3560, storagePowerKw: -468, storagePowerDirection: 'charging', gridPowerKw: 2356, gridFlowDirection: 'import', updatedAt: '2026-08-27T08:00:00.000Z',
  },
  'lite-farm': {
    siteId: 'lite-farm', siteName: '云岭光伏农场', productTier: 'lite',
    totalDevices: 36, onlineDevices: 35, warningCount: 1, alarmCount: 1, systemEfficiency: 94.2,
    forecastAccuracy: 92.4, responseLatencyMs: 26, todayRevenue: 8240, todayRevenueChangePercent: 5.2,
    pvPowerKw: 148, loadPowerKw: 96, storagePowerKw: 22, storagePowerDirection: 'discharging', gridPowerKw: 74, gridFlowDirection: 'export', updatedAt: '2026-08-27T08:00:00.000Z',
  },
  'pro-campus': {
    siteId: 'pro-campus', siteName: '江南零碳校园', productTier: 'pro',
    totalDevices: 72, onlineDevices: 70, warningCount: 1, alarmCount: 1, systemEfficiency: 95.4,
    forecastAccuracy: 94.1, responseLatencyMs: 21, todayRevenue: 17560, todayRevenueChangePercent: 6.4,
    pvPowerKw: 318, loadPowerKw: 208, storagePowerKw: -38, storagePowerDirection: 'charging', gridPowerKw: 148, gridFlowDirection: 'import', updatedAt: '2026-08-27T08:00:00.000Z',
  },
};

const enterpriseTopology: TopologyNode[] = [
  { id: 'pv-a', name: '光伏阵列 A', type: 'pv', kind: 'pv', status: 'online', x: 22, y: 150, powerKw: 1743, soc: 0, voltage: 760, temperature: 31.2, capacityKw: 1743, value: 1743, unit: 'kW' },
  { id: 'pv-b', name: '光伏阵列 B', type: 'pv', kind: 'pv', status: 'online', x: 336, y: 150, powerKw: 1744, soc: 0, voltage: 758, temperature: 31.6, capacityKw: 1744, value: 1744, unit: 'kW' },
  { id: 'pv-c', name: '光伏阵列 C', type: 'pv', kind: 'pv', status: 'online', x: 650, y: 150, powerKw: 1743, soc: 0, voltage: 762, temperature: 31.4, capacityKw: 1743, value: 1743, unit: 'kW' },
  { id: 'inverter-a', name: '逆变器 A', type: 'inverter', kind: 'inverter', status: 'online', x: 124, y: 382, powerKw: 1712, soc: 0, voltage: 380, temperature: 38.2, capacityKw: 1800, value: 98.2, unit: '%' },
  { id: 'inverter-b', name: '逆变器 B', type: 'inverter', kind: 'inverter', status: 'online', x: 438, y: 382, powerKw: 1710, soc: 0, voltage: 381, temperature: 38.6, capacityKw: 1800, value: 98.1, unit: '%' },
  { id: 'inverter-c', name: '逆变器 C', type: 'inverter', kind: 'inverter', status: 'online', x: 752, y: 382, powerKw: 1708, soc: 0, voltage: 379, temperature: 38.4, capacityKw: 1800, value: 97.9, unit: '%' },
  { id: 'storage-pcs', name: '储能 PCS', type: 'storage', kind: 'pcs', status: 'online', x: 326, y: 469, powerKw: -468, soc: 68, voltage: 750, temperature: 29.8, capacityKw: 2000, value: -468, unit: 'kW' },
  { id: 'storage-battery', name: '储能电池', type: 'storage', kind: 'storage', status: 'online', x: 414, y: 469, powerKw: -468, soc: 68, voltage: 750, temperature: 28.6, capacityKw: 2000, value: 68, unit: '%' },
  { id: 'smart-load', name: '智慧负荷中心', type: 'load', kind: 'load', status: 'warning', x: 574, y: 462, powerKw: 3560, soc: 0, voltage: 380, temperature: 27.4, capacityKw: 5000, value: 3560, unit: 'kW' },
  { id: 'grid-point', name: '智能并网点', type: 'grid', kind: 'grid', status: 'online', x: 758, y: 454, powerKw: 2356, soc: 0, voltage: 10230, temperature: 26.1, capacityKw: 6000, value: 2356, unit: 'kW' },
  { id: 'edge-01', name: '边缘 AI 节点', type: 'edge', kind: 'edge', status: 'online', x: 218, y: 474, powerKw: 0.033, soc: 0, voltage: 220, temperature: 48.3, value: 18.6, unit: 'ms', edgeNodeId: 'edge-01' },
];

const liteTopology: TopologyNode[] = [
  { id: 'pv-lite-a', name: '光伏组串 A', type: 'pv', kind: 'pv', status: 'online', x: 100, y: 160, powerKw: 148, soc: 0, voltage: 720, temperature: 32.1, capacityKw: 220, value: 148, unit: 'kW' },
  { id: 'storage-lite', name: '农场储能柜', type: 'storage', kind: 'storage', status: 'online', x: 420, y: 470, powerKw: 22, soc: 61, voltage: 680, temperature: 28.2, capacityKw: 100, value: 61, unit: '%' },
  { id: 'grid-lite', name: '农网接入点', type: 'grid', kind: 'grid', status: 'online', x: 760, y: 454, powerKw: 74, soc: 0, voltage: 10000, temperature: 25.4, capacityKw: 250, value: 74, unit: 'kW' },
  { id: 'edge-lite-01', name: '轻量边缘网关', type: 'edge', kind: 'edge', status: 'online', x: 218, y: 474, powerKw: 0.018, soc: 0, voltage: 220, temperature: 41.7, value: 26, unit: 'ms', edgeNodeId: 'edge-lite-01' },
];

const proTopology: TopologyNode[] = [
  { id: 'pv-pro-a', name: '教学楼光伏阵列', type: 'pv', kind: 'pv', status: 'online', x: 100, y: 160, powerKw: 318, soc: 0, voltage: 740, temperature: 30.8, capacityKw: 480, value: 318, unit: 'kW' },
  { id: 'storage-pro', name: '校园储能站', type: 'storage', kind: 'storage', status: 'online', x: 420, y: 470, powerKw: -38, soc: 64, voltage: 700, temperature: 27.8, capacityKw: 300, value: 64, unit: '%' },
  { id: 'grid-pro', name: '校园并网点', type: 'grid', kind: 'grid', status: 'online', x: 760, y: 454, powerKw: 148, soc: 0, voltage: 10000, temperature: 25.9, capacityKw: 600, value: 148, unit: 'kW' },
  { id: 'edge-pro-01', name: '校园边缘网关', type: 'edge', kind: 'edge', status: 'online', x: 218, y: 474, powerKw: 0.025, soc: 0, voltage: 220, temperature: 44.6, value: 21, unit: 'ms', edgeNodeId: 'edge-pro-01' },
];

const create24HourTrend = (baseline: number): TrendPoint[] => Array.from({ length: 24 }, (_, hour) => ({
  time: `${String(hour).padStart(2, '0')}:00`,
  value: Number((baseline + ((hour * 7) % 27) + (hour > 17 ? -8 : 0)).toFixed(1)),
}));

const enterprisePowerShape = [0, 0, 0, 0, 0, 0, 180, 720, 1680, 2920, 4100, 4930, 5230, 5080, 4620, 3820, 2700, 1450, 520, 80, 0, 0, 0, 0];
const enterpriseForecastShape = [0, 0, 0, 0, 0, 0, 160, 690, 1590, 2810, 3980, 4860, 5160, 5010, 4500, 3740, 2630, 1390, 490, 70, 0, 0, 0, 0];
const enterpriseLoadShape = [2800, 2740, 2700, 2680, 2700, 2820, 3010, 3290, 3560, 3720, 3880, 4010, 4080, 4030, 3950, 3860, 3920, 4050, 4110, 3980, 3720, 3450, 3160, 2940];

const scaledHourlyTrend = (shape: number[], scale: number): TrendPoint[] => shape.map((value, hour) => ({
  time: `${String(hour).padStart(2, '0')}:00`,
  value: Number((value * scale).toFixed(1)),
}));

const scaledWeekTrend = (shape: number[], scale: number): TrendPoint[] => shape.map((value, index) => ({
  time: `周${index + 1}`,
  value: Number((value * scale).toFixed(1)),
}));

const createDeviceDetail = (node: TopologyNode, index: number): DeviceDetail => ({
  ...node,
  manufacturer: '绿电芯枢', model: `${node.kind.toUpperCase()}-${String(index + 1).padStart(2, '0')}`, firmwareVersion: `3.4.${index + 1}`,
  measurements: { powerKw: Number((120 + index * 37.6).toFixed(1)), voltageV: Number((380 + index * 12.4).toFixed(1)), currentA: Number((126 + index * 4.8).toFixed(1)), temperatureC: Number((25 + index * 0.7).toFixed(1)), ...(node.kind === 'storage' ? { socPercent: 68.4 } : {}) },
  trend24h: create24HourTrend(42 + index * 5),
  alarms: node.id === 'storage-battery' ? [{ id: 'battery-warning-01', level: 'warning', message: '电池簇温差接近阈值', occurredAt: '2026-08-27T07:42:00.000Z', acknowledged: false }] : [],
  communications: { protocol: node.kind === 'edge' ? 'MQTT' : 'Modbus TCP', address: `10.10.${Math.floor(index / 10) + 1}.${18 + index}`, signalStrength: 96 - index, lastHeartbeat: '2026-08-27T08:00:00.000Z', connected: node.status !== 'offline' },
});

const allTopologyNodes = [...enterpriseTopology, ...proTopology, ...liteTopology];
export const deviceDetails: Record<string, DeviceDetail> = allTopologyNodes.reduce<Record<string, DeviceDetail>>((details, node, index) => {
  details[node.id] = createDeviceDetail(node, index);
  return details;
}, {});

const createOverviewData = (siteId: SiteId): OverviewData => {
  const summary = summaries[siteId];
  const powerScale = summary.pvPowerKw / summaries['enterprise-park'].pvPowerKw;
  const loadScale = summary.loadPowerKw / summaries['enterprise-park'].loadPowerKw;
  const revenueScale = summary.todayRevenue / summaries['enterprise-park'].todayRevenue;
  return {
    environment: siteId === 'enterprise-park'
      ? { weather: '晴', temperatureRangeC: [12, 18], humidityPercent: 45, windSpeedMs: 2.6, irradianceWm2: 826 }
      : { weather: '晴', temperatureRangeC: [14, 21], humidityPercent: 52, windSpeedMs: 2.1, irradianceWm2: 742 },
    assets: siteId === 'enterprise-park'
      ? {
          pvCapacityMw: 5.23,
          storagePowerMw: 2,
          storageEnergyMwh: 4,
          gridVoltageKv: 10.23,
          edgeLatencyMs: 18.6,
          reactivePowerKvar: 312,
          powerFactor: 0.98,
          frequencyHz: 50.02,
          gridPowerKw: summary.gridPowerKw,
          gridFlowDirection: summary.gridFlowDirection,
          storagePowerKw: summary.storagePowerKw,
          storageMode: summary.storagePowerDirection,
        }
      : {
          pvCapacityMw: Number((summary.pvPowerKw / 1000).toFixed(2)),
          storagePowerMw: .3,
          storageEnergyMwh: .6,
          gridVoltageKv: 10,
          edgeLatencyMs: summary.responseLatencyMs,
          reactivePowerKvar: Math.round(312 * powerScale),
          powerFactor: 0.98,
          frequencyHz: 50.02,
          gridPowerKw: summary.gridPowerKw,
          gridFlowDirection: summary.gridFlowDirection,
          storagePowerKw: summary.storagePowerKw,
          storageMode: summary.storagePowerDirection,
        },
    power24h: scaledHourlyTrend(enterprisePowerShape, powerScale),
    load24h: scaledHourlyTrend(enterpriseLoadShape, loadScale),
    forecast24h: scaledHourlyTrend(enterpriseForecastShape, powerScale),
    generation7d: scaledWeekTrend([6820, 7450, 7080, 8210, 7760, 8920, 8460], powerScale),
    revenue7d: scaledWeekTrend([3000, 4300, 5600, 7100, 8600, 10200, 12000], revenueScale),
    revenueComposition: [{ name: '峰谷套利', value: 38 }, { name: '需量优化', value: 27 }, { name: '光伏自用', value: 35 }],
    alarms: [
      { id: 'alarm-01', level: 'critical', device: '储能 PCS', occurredAt: '2026-08-27T07:42:00.000Z', status: 'active', cause: 'PCS通信异常', recommendation: '检查通信网关、交换机链路与 Modbus TCP 心跳。', history: [{ occurredAt: '2026-08-27T07:42:00.000Z', status: 'active', note: '连续三个采集周期未收到 PCS 心跳。' }] },
      { id: 'alarm-02', level: 'critical', device: '储能电池', occurredAt: '2026-08-27T07:15:00.000Z', status: 'acknowledged', cause: '电池温度过高', recommendation: '降低充放电功率并检查液冷回路运行状态。', history: [{ occurredAt: '2026-08-27T07:18:00.000Z', status: 'acknowledged', note: '值班员已确认，液冷系统进入增强模式。' }] },
      { id: 'alarm-03', level: 'warning', device: '逆变器 B', occurredAt: '2026-08-27T06:55:00.000Z', status: 'active', cause: '逆变器效率低', recommendation: '核查组串电流偏差并安排组件热斑巡检。', history: [{ occurredAt: '2026-08-27T06:58:00.000Z', status: 'active', note: '效率连续十分钟低于同组平均值。' }] },
      { id: 'alarm-04', level: 'warning', device: '智能并网点', occurredAt: '2026-08-27T06:20:00.000Z', status: 'acknowledged', cause: '并网电压高', recommendation: '下调无功补偿目标并复核母线电压。', history: [{ occurredAt: '2026-08-27T06:25:00.000Z', status: 'acknowledged', note: '无功控制策略已切换为电压优先。' }] },
      { id: 'alarm-05', level: 'info', device: '园区环境站', occurredAt: '2026-08-27T05:42:00.000Z', status: 'resolved', cause: '环境温度高', recommendation: '关注设备舱通风并提高关键设备巡检频次。', history: [{ occurredAt: '2026-08-27T05:48:00.000Z', status: 'resolved', note: '环境温度回落至预警阈值以下。' }] },
    ],
    todayValues: [
      { id: 'generation', label: '发电收益', value: Math.round(12_560 * revenueScale), unit: '元', changePercent: summary.todayRevenueChangePercent },
      { id: 'electricity-saving', label: '节约电费', value: Math.round(8_230 * revenueScale), unit: '元', changePercent: Number((6.3 * summary.todayRevenueChangePercent / 8.6).toFixed(1)) },
      { id: 'carbon-reduction', label: '减少碳排', value: Math.round(15_620 * powerScale), unit: 'kg', changePercent: Number((7.2 * summary.todayRevenueChangePercent / 8.6).toFixed(1)) },
      { id: 'revenue', label: '综合收益', value: Math.round(20_790 * revenueScale), unit: '元', changePercent: Number((7.8 * summary.todayRevenueChangePercent / 8.6).toFixed(1)) },
    ],
  };
};

export const overviewBySite: Record<SiteId, OverviewData> = {
  'enterprise-park': createOverviewData('enterprise-park'),
  'pro-campus': createOverviewData('pro-campus'),
  'lite-farm': createOverviewData('lite-farm'),
};

export const summaryBySite = summaries;
export const topologyBySite: Record<SiteId, TopologyNode[]> = {
  'enterprise-park': enterpriseTopology,
  'pro-campus': proTopology,
  'lite-farm': liteTopology,
};
