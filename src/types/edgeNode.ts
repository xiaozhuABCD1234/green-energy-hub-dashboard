export type HealthStatus = 'healthy' | 'warning' | 'critical';
export type TaskStatus = 'running' | 'queued' | 'completed' | 'failed' | 'idle';
export type ModelStatus = 'running' | 'waiting' | 'updating' | 'stopped';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface ComputeMetric {
  name: 'CPU' | 'NPU' | 'Memory' | 'Storage';
  value: number;
  used?: number;
  total?: number;
  unit?: string;
}

export interface ResourceUsage {
  cpuPercent: number;
  cpuEquivalentCores: number;
  cpuTotalCores: number;
  npuPercent: number;
  npuModel: string;
  memoryPercent: number;
  memoryUsedGb: number;
  memoryTotalGb: number;
  storagePercent: number;
  storageUsedGb: number;
  storageTotalGb: number;
}

export interface InferenceTask {
  id: string;
  name: string;
  model: string;
  status: TaskStatus;
  priority: TaskPriority;
  progress: number;
  successRatePercent: number;
  elapsed: string;
  elapsedSeconds: number;
  throughputPerMinute: number;
  latencyMs: number;
  modelId: string;
  progressPercent: number;
  startedAt: string;
}

export interface ModelDeployment {
  id: string;
  name: string;
  version: string;
  status: ModelStatus;
  accuracyPercent: number;
  successRatePercent: number;
  inputFeatures: string[];
  inferenceIntervalSeconds: number;
  framework: string;
  modelSizeMb: number;
  latencyMs: number;
  lastUpdated: string;
  deployedAt: string;
  description: string;
}

export interface EdgeSystemInfo {
  platform: string;
  systemName: string;
  distribution: string;
  kernelVersion: string;
  uptimeSeconds: number;
  processCount: number;
  ipAddress: string;
  networkQualityPercent: number;
  deviceNumber: string;
  softwareVersion: string;
  lastModelUpdatedAt: string;
}

export interface EdgeEnvironment {
  temperatureC: number;
  humidityPercent: number;
  enclosureTemperatureC: number;
}

export interface EdgePower {
  inputWatts: number;
  voltageV: number;
  currentA: number;
  todayEnergyKwh: number;
}

export interface HealthComponent {
  id: string;
  name: string;
  status: HealthStatus;
  score: number;
  detail: string;
}

export interface EdgeHealth {
  score: number;
  components: HealthComponent[];
}

export interface BusinessTask {
  id: string;
  name: string;
  status: TaskStatus;
  description: string;
  updatedAt: string;
  taskCount: number;
  progressPercent: number;
}

export interface EdgeRuntime {
  temperatureC: number;
  powerWatts: number;
  uplinkMbps: number;
  downlinkMbps: number;
}

export interface TaskSummary {
  running: number;
  queued: number;
  completed: number;
  failed: number;
  latencyMs: number;
  throughputPerSecond: number;
}

export interface EdgeTrends {
  cpuPercent: number[];
  npuPercent: number[];
  memoryPercent: number[];
  storagePercent: number[];
  temperatureC: number[];
  powerWatts: number[];
  networkMbps: number[];
  latencyMs: number[];
  throughputPerSecond: number[];
  onlineDevices: number[];
}

export interface EdgeNodeDetail {
  id: string;
  name: string;
  status: HealthStatus;
  location: string;
  lastUpdated: string;
  resources: ResourceUsage;
  inferenceTasks: InferenceTask[];
  models: ModelDeployment[];
  businessTask: string;
  healthScore: number;
  system: EdgeSystemInfo;
  environment: EdgeEnvironment;
  power: EdgePower;
  health: EdgeHealth;
  businessTasks: BusinessTask[];
  trends: EdgeTrends;
  runtime: EdgeRuntime;
  taskSummary: TaskSummary;
}
