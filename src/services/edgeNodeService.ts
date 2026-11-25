import { edgeNodes } from "../mock";
import type { EdgeNodeDetail, EdgeTrends, ModelDeployment } from "../types";
import { boundedNudge } from "../utils/liveUpdate";

const clone = <T>(value: T): T => structuredClone(value);
const TREND_LIMIT = 120;
const roundOne = (value: number): number => Number(value.toFixed(1));

const nudgeMetric = (
  value: number,
  minimum: number,
  maximum: number,
  delta: number,
  random: () => number,
): number => roundOne(boundedNudge(value, minimum, maximum, delta, random));

const appendTrend = (
  values: number[],
  minimum: number,
  maximum: number,
  delta: number,
  random: () => number,
): number[] => {
  const last = values.at(-1);
  if (last === undefined) return values;
  const next = Number(
    boundedNudge(last, minimum, maximum, delta, random).toFixed(1),
  );
  return [...values.slice(-(TREND_LIMIT - 1)), next];
};

export function applyEdgeNodeTick(
  node: EdgeNodeDetail,
  random: () => number = Math.random,
  now: () => Date = () => new Date(),
): EdgeNodeDetail {
  const trends: EdgeTrends = {
    cpuPercent: appendTrend(node.trends.cpuPercent, 0, 100, 4, random),
    npuPercent: appendTrend(node.trends.npuPercent, 0, 100, 5, random),
    memoryPercent: appendTrend(node.trends.memoryPercent, 0, 100, 2.5, random),
    storagePercent: appendTrend(
      node.trends.storagePercent,
      0,
      100,
      0.8,
      random,
    ),
    temperatureC: appendTrend(node.trends.temperatureC, 10, 90, 1.6, random),
    powerWatts: appendTrend(node.trends.powerWatts, 0, 120, 3, random),
    networkMbps: appendTrend(node.trends.networkMbps, 0, 1_000, 12, random),
    latencyMs: appendTrend(node.trends.latencyMs, 1, 250, 2, random),
    throughputPerSecond: appendTrend(
      node.trends.throughputPerSecond,
      0,
      300,
      6,
      random,
    ),
    onlineDevices: [...node.trends.onlineDevices.slice(-(TREND_LIMIT - 1)), 1],
  };

  return { ...node, lastUpdated: now().toISOString(), trends };
}

export function applyEdgeMetricTick(
  node: EdgeNodeDetail,
  random: () => number = Math.random,
): EdgeNodeDetail {
  const cpuPercent = nudgeMetric(node.resources.cpuPercent, 0, 100, 2, random);
  const npuPercent = nudgeMetric(
    node.resources.npuPercent,
    0,
    100,
    2.4,
    random,
  );
  const memoryPercent = nudgeMetric(
    node.resources.memoryPercent,
    0,
    100,
    1.2,
    random,
  );
  const storagePercent = nudgeMetric(
    node.resources.storagePercent,
    0,
    100,
    0.3,
    random,
  );

  return {
    ...node,
    resources: {
      ...node.resources,
      cpuPercent,
      cpuEquivalentCores: roundOne(
        (cpuPercent * node.resources.cpuTotalCores) / 100,
      ),
      npuPercent,
      memoryPercent,
      memoryUsedGb: roundOne(
        (memoryPercent * node.resources.memoryTotalGb) / 100,
      ),
      storagePercent,
      storageUsedGb: roundOne(
        (storagePercent * node.resources.storageTotalGb) / 100,
      ),
    },
    runtime: {
      temperatureC: nudgeMetric(node.runtime.temperatureC, 20, 85, 0.8, random),
      powerWatts: nudgeMetric(node.runtime.powerWatts, 0, 120, 1.5, random),
      uplinkMbps: nudgeMetric(node.runtime.uplinkMbps, 0, 1_000, 4, random),
      downlinkMbps: nudgeMetric(node.runtime.downlinkMbps, 0, 1_000, 5, random),
    },
    taskSummary: {
      ...node.taskSummary,
      latencyMs: nudgeMetric(node.taskSummary.latencyMs, 1, 250, 1.2, random),
      throughputPerSecond: nudgeMetric(
        node.taskSummary.throughputPerSecond,
        0,
        300,
        3,
        random,
      ),
    },
  };
}

export async function getEdgeNode(
  nodeId: string,
): Promise<EdgeNodeDetail | undefined> {
  const node = edgeNodes[nodeId];
  return node ? clone(node) : undefined;
}

export async function listEdgeNodes(): Promise<EdgeNodeDetail[]> {
  return Object.values(edgeNodes).map(clone);
}

export async function getModelDeployment(
  nodeId: string,
  modelId: string,
): Promise<ModelDeployment | undefined> {
  const node = edgeNodes[nodeId];
  const model = node?.models.find((item) => item.id === modelId);
  return model ? clone(model) : undefined;
}
