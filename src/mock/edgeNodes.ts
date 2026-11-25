import type { BusinessTask, EdgeNodeDetail, InferenceTask, ModelDeployment } from '../types';

const updatedAt = '2026-08-27T08:00:00.000Z';

const createTrend = (baseline: number, range: number, offset = 0): number[] =>
  Array.from({ length: 60 }, (_, index) => Number((baseline + (((index * 11 + offset) % range) - range / 2) * 0.35).toFixed(1)));

const createBusinessTasks = (): BusinessTask[] => [
  { id: 'business-pv-power', name: '光伏功率预测', status: 'running', description: '生成光伏短时功率预测。', updatedAt, taskCount: 2, progressPercent: 98 },
  { id: 'business-load', name: '负荷预测', status: 'running', description: '生成园区负荷预测。', updatedAt, taskCount: 1, progressPercent: 96 },
  { id: 'business-inference', name: '边缘推理', status: 'running', description: '执行设备侧 AI 推理任务。', updatedAt, taskCount: 6, progressPercent: 99 },
  { id: 'business-control', name: '协同调控', status: 'idle', description: '等待下一轮协同调度窗口。', updatedAt, taskCount: 0, progressPercent: 0 },
];

const createInferenceTasks = (): InferenceTask[] => [
  { id: 'inspect-pv', name: '光伏缺陷识别', model: 'PV-Inspect-v2.1', status: 'running', priority: 'high', progress: 72.4, successRatePercent: 99.1, elapsed: '08:42', elapsedSeconds: 522, throughputPerMinute: 125.4, latencyMs: 18.6, modelId: 'pv-inspect-v2-1', progressPercent: 72.4, startedAt: updatedAt },
  { id: 'forecast-power', name: '光伏功率预测', model: 'PV-PowerPred-v1.2', status: 'running', priority: 'high', progress: 98, successRatePercent: 98.7, elapsed: '05:18', elapsedSeconds: 318, throughputPerMinute: 48, latencyMs: 19.8, modelId: 'pv-powerpred-v1-2', progressPercent: 98, startedAt: updatedAt },
  { id: 'storage-optimize', name: '储能策略优化', model: 'Inv-Status-v1.4', status: 'queued', priority: 'medium', progress: 18.2, successRatePercent: 94.6, elapsed: '02:15', elapsedSeconds: 135, throughputPerMinute: 18, latencyMs: 22.5, modelId: 'inv-status-v1-4', progressPercent: 18.2, startedAt: updatedAt },
  { id: 'alarm-classify', name: '逆变器状态诊断', model: 'Inv-Status-v1.4', status: 'running', priority: 'high', progress: 88.1, successRatePercent: 97.8, elapsed: '04:06', elapsedSeconds: 246, throughputPerMinute: 74, latencyMs: 16.6, modelId: 'inv-status-v1-4', progressPercent: 88.1, startedAt: updatedAt },
  { id: 'load-predict', name: '园区负荷预测', model: 'LoadPred-v1.1', status: 'completed', priority: 'medium', progress: 100, successRatePercent: 99.6, elapsed: '12:06', elapsedSeconds: 726, throughputPerMinute: 36, latencyMs: 20.4, modelId: 'loadpred-v1-1', progressPercent: 100, startedAt: updatedAt },
  { id: 'camera-quality', name: '图像质量评估', model: 'PV-Inspect-v2.1', status: 'running', priority: 'low', progress: 43.5, successRatePercent: 96.2, elapsed: '01:23', elapsedSeconds: 83, throughputPerMinute: 96, latencyMs: 42.7, modelId: 'pv-inspect-v2-1', progressPercent: 43.5, startedAt: updatedAt },
];

const createModels = (): ModelDeployment[] => [
  { id: 'pv-inspect-v2-1', name: 'PV-Inspect-v2.1', version: 'v2.1.0', status: 'running', accuracyPercent: 97.2, successRatePercent: 99.1, inputFeatures: ['组件图像', '辐照度', '温度'], inferenceIntervalSeconds: 15, framework: 'MindSpore', modelSizeMb: 86.4, latencyMs: 18.6, lastUpdated: updatedAt, deployedAt: updatedAt, description: '光伏组件缺陷视觉识别模型。' },
  { id: 'inv-status-v1-4', name: 'Inv-Status-v1.4', version: 'v1.4.3', status: 'running', accuracyPercent: 95.6, successRatePercent: 98.4, inputFeatures: ['电压', '电流', '温度'], inferenceIntervalSeconds: 60, framework: 'MindSpore', modelSizeMb: 42.8, latencyMs: 12.4, lastUpdated: updatedAt, deployedAt: updatedAt, description: '逆变器运行状态诊断模型。' },
  { id: 'pv-powerpred-v1-2', name: 'PV-PowerPred-v1.2', version: 'v1.2.0', status: 'running', accuracyPercent: 93.8, successRatePercent: 97.5, inputFeatures: ['气象', '历史功率', '辐照度'], inferenceIntervalSeconds: 300, framework: 'ONNX Runtime', modelSizeMb: 18.6, latencyMs: 20.8, lastUpdated: updatedAt, deployedAt: updatedAt, description: '光伏功率预测模型。' },
  { id: 'loadpred-v1-1', name: 'LoadPred-v1.1', version: 'v1.1.2', status: 'updating', accuracyPercent: 91.4, successRatePercent: 96.8, inputFeatures: ['负荷曲线', '天气', '日历'], inferenceIntervalSeconds: 30, framework: 'MindSpore', modelSizeMb: 24.1, latencyMs: 26.3, lastUpdated: updatedAt, deployedAt: updatedAt, description: '园区负荷预测模型。' },
];

interface NodeSeed { id: string; name: string; location: string; healthScore: number; offset: number; platform: string; kernelVersion: string; }

const createResourceUsage = (offset: number, platform: string): EdgeNodeDetail['resources'] => {
  const cpuPercent = 31.5 + offset;
  const memoryPercent = 47.1 + offset;
  const storagePercent = 39.6 + offset;
  return {
    cpuPercent,
    cpuEquivalentCores: Number((cpuPercent * 8 / 100).toFixed(2)),
    cpuTotalCores: 8,
    npuPercent: 68.7 - offset,
    npuModel: platform,
    memoryPercent,
    memoryUsedGb: Number((memoryPercent * 8 / 100).toFixed(2)),
    memoryTotalGb: 8,
    storagePercent,
    storageUsedGb: Number((95.2 + offset * 2.4).toFixed(1)),
    storageTotalGb: 240,
  };
};

const createNode = ({ id, name, location, healthScore, offset, platform, kernelVersion }: NodeSeed): EdgeNodeDetail => ({
  id, name, status: 'healthy', location, lastUpdated: updatedAt, healthScore,
  resources: createResourceUsage(offset, platform),
  inferenceTasks: createInferenceTasks(), models: createModels(), businessTask: '光伏设备巡检与发电预测',
  system: {
    platform,
    systemName: id === 'edge-01' ? 'lv-dian-edge-node-01' : `lv-dian-${id}`,
    distribution: 'Ubuntu Core 24',
    kernelVersion,
    uptimeSeconds: 1_748 + offset * 60,
    processCount: 327 + offset,
    ipAddress: `192.168.1.${10 + offset} · 10.10.8.${22 + offset}`,
    networkQualityPercent: 98 + Math.min(0, offset),
    deviceNumber: id === 'edge-01' ? 'ATLAS200IA2-EDGE-001' : `GEH-${id.toUpperCase()}`,
    softwareVersion: 'GreenHub Edge 2.6.1',
    lastModelUpdatedAt: updatedAt,
  },
  environment: { temperatureC: 31.2 + offset, humidityPercent: 43 + offset, enclosureTemperatureC: 35.6 + offset },
  power: { inputWatts: 38.6 + offset, voltageV: 12.1, currentA: 3.19, todayEnergyKwh: 0.92 + offset / 10 },
  health: { score: healthScore, components: [
    { id: 'temperature', name: '温度', status: 'healthy', score: 98, detail: '芯片与机箱温度正常' },
    { id: 'storage', name: '存储', status: 'healthy', score: 97, detail: '容量与读写状态正常' },
    { id: 'network', name: '网络', status: 'healthy', score: 99, detail: '心跳连接与吞吐正常' },
    { id: 'task-failure-rate', name: '任务失败率', status: 'healthy', score: 100, detail: '当前任务失败率为 0%' },
    { id: 'device-online-rate', name: '设备在线率', status: 'healthy', score: 100, detail: '节点保持在线' },
  ] },
  businessTasks: createBusinessTasks(),
  trends: {
    cpuPercent: createTrend(31.5 + offset, 30, offset),
    npuPercent: createTrend(68.7 - offset, 32, offset),
    memoryPercent: createTrend(47.1 + offset, 24, offset),
    storagePercent: createTrend(39.6 + offset, 14, offset),
    temperatureC: createTrend(48.3 + offset, 10, offset),
    powerWatts: createTrend(32.7 + offset, 12, offset),
    networkMbps: createTrend(254 + offset * 2, 64, offset),
    latencyMs: createTrend(18.6 + offset, 8, offset),
    throughputPerSecond: createTrend(125.4 + offset, 24, offset),
    onlineDevices: Array.from({ length: 60 }, () => 1),
  },
  runtime: { temperatureC: 48.3 + offset, powerWatts: 32.7 + offset, uplinkMbps: 98 + offset, downlinkMbps: 156 + offset },
  taskSummary: { running: 6, queued: 2, completed: 1286, failed: 0, latencyMs: 18.6 + offset, throughputPerSecond: 125.4 + offset },
});

export const edgeNodes: Record<string, EdgeNodeDetail> = {
  'edge-01': createNode({ id: 'edge-01', name: '智慧能源光伏边缘站', location: '光伏电站边缘机房1号柜', healthScore: 98, offset: 0, platform: 'Atlas 200I A2', kernelVersion: '5.10.0-atlas aarch64' }),
  'edge-pro-01': createNode({ id: 'edge-pro-01', name: '校园边缘 AI 节点', location: '江南零碳校园', healthScore: 97, offset: 2, platform: 'Atlas 200I A2', kernelVersion: '5.10.0-atlas aarch64' }),
  'edge-lite-01': createNode({ id: 'edge-lite-01', name: '农场轻量边缘网关', location: '云岭光伏农场', healthScore: 96, offset: -3, platform: 'Lite Edge Gateway', kernelVersion: '6.1.58-arm64' }),
};
