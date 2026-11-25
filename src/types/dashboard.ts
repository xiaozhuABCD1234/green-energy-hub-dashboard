export type ProductTier = "enterprise" | "pro" | "lite";
export type SiteId = "enterprise-park" | "pro-campus" | "lite-farm";
export type RefreshSeconds = 5 | 10 | 30 | 60;
export type DeviceStatus = "online" | "warning" | "offline" | "fault";
export type AlarmLevel = "info" | "warning" | "critical";
export type GridFlowDirection = "import" | "export";
export type StorageMode = "charging" | "discharging";
export type TopologyKind =
  "pv" | "inverter" | "pcs" | "storage" | "grid" | "load" | "edge";
export type TopologyType = Exclude<TopologyKind, "pcs">;

export interface Site {
  id: SiteId;
  name: string;
  productTier: ProductTier;
  location: string;
}

export interface SystemSummary {
  siteId: SiteId;
  siteName: string;
  productTier: ProductTier;
  totalDevices: number;
  onlineDevices: number;
  warningCount: number;
  /** Compatibility field retained for existing notification and route consumers. */
  alarmCount: number;
  systemEfficiency: number;
  forecastAccuracy: number;
  responseLatencyMs: number;
  todayRevenue: number;
  todayRevenueChangePercent: number;
  pvPowerKw: number;
  loadPowerKw: number;
  storagePowerKw: number;
  storagePowerDirection: StorageMode;
  gridPowerKw: number;
  gridFlowDirection: GridFlowDirection;
  updatedAt: string;
}

export interface TopologyNode {
  id: string;
  name: string;
  type: TopologyType;
  /** Compatibility discriminator used by the existing campus renderer. */
  kind: TopologyKind;
  status: DeviceStatus;
  x: number;
  y: number;
  powerKw?: number;
  soc?: number;
  voltage?: number;
  temperature?: number;
  capacityKw?: number;
  value?: number;
  unit?: string;
  edgeNodeId?: string;
}

export interface DeviceMeasurements {
  powerKw: number;
  voltageV: number;
  currentA: number;
  temperatureC: number;
  socPercent?: number;
}

export interface DeviceAlarm {
  id: string;
  level: "info" | "warning" | "critical";
  message: string;
  occurredAt: string;
  acknowledged: boolean;
}

export interface DeviceCommunications {
  protocol: string;
  address: string;
  signalStrength: number;
  lastHeartbeat: string;
  connected: boolean;
}

export interface DeviceDetail extends TopologyNode {
  manufacturer: string;
  model: string;
  firmwareVersion: string;
  measurements: DeviceMeasurements;
  trend24h: TrendPoint[];
  alarms: DeviceAlarm[];
  communications: DeviceCommunications;
}

export interface DispatchRequest {
  deviceId: string;
  deviceName: string;
  strategy: string;
  validMinutes: number;
}

export interface DispatchRecord extends DispatchRequest {
  id: string;
  mode: "demo";
  message: string;
  createdAt: string;
}

export interface DeviceDrawerState {
  open: boolean;
  deviceId?: string;
}

export interface OverviewAlarmHistory {
  occurredAt: string;
  status: "active" | "acknowledged" | "resolved";
  note: string;
}

export interface AlarmItem {
  id: string;
  level: AlarmLevel;
  title: string;
  deviceName: string;
  timestamp: string;
  status: "unhandled" | "processing" | "resolved";
}

export interface OverviewAlarm {
  id: string;
  level: AlarmLevel;
  device: string;
  occurredAt: string;
  status: "active" | "acknowledged" | "resolved";
  cause: string;
  recommendation: string;
  history: OverviewAlarmHistory[];
}

export interface RevenueComposition {
  name: string;
  value: number;
}

export interface TodayValue {
  id: string;
  label: string;
  value: number;
  unit: string;
  changePercent: number;
}

export interface OverviewEnvironment {
  weather: string;
  temperatureRangeC: [number, number];
  humidityPercent: number;
  windSpeedMs: number;
  irradianceWm2: number;
}

export interface OverviewAssets {
  pvCapacityMw: number;
  storagePowerMw: number;
  storageEnergyMwh: number;
  gridVoltageKv: number;
  edgeLatencyMs: number;
  reactivePowerKvar: number;
  powerFactor: number;
  frequencyHz: number;
  gridPowerKw: number;
  gridFlowDirection: GridFlowDirection;
  storagePowerKw: number;
  storageMode: StorageMode;
}

export interface OverviewData {
  environment: OverviewEnvironment;
  assets: OverviewAssets;
  power24h: TrendPoint[];
  load24h: TrendPoint[];
  forecast24h: TrendPoint[];
  generation7d: TrendPoint[];
  revenue7d: TrendPoint[];
  revenueComposition: RevenueComposition[];
  alarms: OverviewAlarm[];
  todayValues: TodayValue[];
}

export interface TrendPoint {
  time: string;
  value: number;
}
