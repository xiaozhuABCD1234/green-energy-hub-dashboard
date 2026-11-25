import { describe, expect, it } from "vitest";
import type { ComputeMetric, EdgeNodeDetail, ModelStatus } from "../types";
import * as edgeNodeService from "./edgeNodeService";

type ApplyMetricTick = (
  node: EdgeNodeDetail,
  random?: () => number,
) => EdgeNodeDetail;

const getMetricTick = (): ApplyMetricTick | undefined =>
  (
    edgeNodeService as typeof edgeNodeService & {
      applyEdgeMetricTick?: ApplyMetricTick;
    }
  ).applyEdgeMetricTick;

const readNode = async (nodeId = "edge-01"): Promise<EdgeNodeDetail> => {
  const node = await edgeNodeService.getEdgeNode(nodeId);
  if (!node) throw new Error(`${nodeId} fixture missing`);
  return node;
};

describe("edgeNodeService strict contracts", () => {
  it("exports the Section 11 compute metric shape", () => {
    const metrics: ComputeMetric[] = [
      { name: "CPU", value: 31.5, used: 2.52, total: 8, unit: "核" },
      { name: "NPU", value: 68.7 },
      { name: "Memory", value: 47.1, used: 3.77, total: 8, unit: "GB" },
      { name: "Storage", value: 39.6, used: 95.2, total: 240, unit: "GB" },
    ];
    const modelStatuses: ModelStatus[] = [
      "running",
      "waiting",
      "stopped",
      "updating",
    ];

    expect(metrics.map(({ name, value }) => [name, value])).toEqual([
      ["CPU", 31.5],
      ["NPU", 68.7],
      ["Memory", 47.1],
      ["Storage", 39.6],
    ]);
    expect(modelStatuses).toContain("waiting");
  });

  it("uses Atlas-compatible kernels for Pro nodes and an ARM gateway kernel for Lite", async () => {
    const [enterpriseEdge, proEdge, liteEdge] = await Promise.all([
      readNode("edge-01"),
      readNode("edge-pro-01"),
      readNode("edge-lite-01"),
    ]);

    expect(enterpriseEdge.system.kernelVersion).toBe("5.10.0-atlas aarch64");
    expect(proEdge.system.kernelVersion).toBe("5.10.0-atlas aarch64");
    expect(liteEdge.system.kernelVersion).toBe("6.1.58-arm64");
    [enterpriseEdge, proEdge, liteEdge].forEach((node) => {
      expect(node.system.kernelVersion.toLowerCase()).not.toContain("tegra");
      expect(node.system.kernelVersion.toLowerCase()).not.toContain("jetson");
    });
  });

  it("mirrors the Section 11 inference aliases in every typed task fixture", async () => {
    const node = await readNode();

    expect(
      node.inferenceTasks.map(({ model, progress, elapsed }) => ({
        model,
        progress,
        elapsed,
      })),
    ).toEqual([
      { model: "PV-Inspect-v2.1", progress: 72.4, elapsed: "08:42" },
      { model: "PV-PowerPred-v1.2", progress: 98, elapsed: "05:18" },
      { model: "Inv-Status-v1.4", progress: 18.2, elapsed: "02:15" },
      { model: "Inv-Status-v1.4", progress: 88.1, elapsed: "04:06" },
      { model: "LoadPred-v1.1", progress: 100, elapsed: "12:06" },
      { model: "PV-Inspect-v2.1", progress: 43.5, elapsed: "01:23" },
    ]);
  });

  it("provides latency and update aliases for every typed model fixture", async () => {
    const node = await readNode();

    expect(
      node.models.map(({ latencyMs, lastUpdated, deployedAt }) => ({
        latencyMs,
        lastUpdated,
        deployedAt,
      })),
    ).toEqual([
      {
        latencyMs: 18.6,
        lastUpdated: "2026-08-27T08:00:00.000Z",
        deployedAt: "2026-08-27T08:00:00.000Z",
      },
      {
        latencyMs: 12.4,
        lastUpdated: "2026-08-27T08:00:00.000Z",
        deployedAt: "2026-08-27T08:00:00.000Z",
      },
      {
        latencyMs: 20.8,
        lastUpdated: "2026-08-27T08:00:00.000Z",
        deployedAt: "2026-08-27T08:00:00.000Z",
      },
      {
        latencyMs: 26.3,
        lastUpdated: "2026-08-27T08:00:00.000Z",
        deployedAt: "2026-08-27T08:00:00.000Z",
      },
    ]);
  });

  it("nudges every top metric without mutating or appending trend data", async () => {
    const node = await readNode();
    const original = structuredClone(node);
    const applyMetricTick = getMetricTick();

    expect(applyMetricTick).toBeTypeOf("function");
    if (!applyMetricTick) return;
    const ticked = applyMetricTick(node, () => 1);

    expect(ticked).not.toBe(node);
    expect(node).toEqual(original);
    expect(ticked.resources).toMatchObject({
      cpuPercent: 33.5,
      cpuEquivalentCores: 2.7,
      npuPercent: 71.1,
      memoryPercent: 48.3,
      memoryUsedGb: 3.9,
      storagePercent: 39.9,
      storageUsedGb: 95.8,
    });
    expect(ticked.runtime).toEqual({
      temperatureC: 49.1,
      powerWatts: 34.2,
      uplinkMbps: 102,
      downlinkMbps: 161,
    });
    expect(ticked.taskSummary).toMatchObject({
      latencyMs: 19.8,
      throughputPerSecond: 128.4,
    });
    expect(ticked.trends).toEqual(node.trends);
  });

  it("clamps metric nudges at the documented lower and upper operating bounds", async () => {
    const node = await readNode();
    const applyMetricTick = getMetricTick();

    expect(applyMetricTick).toBeTypeOf("function");
    if (!applyMetricTick) return;
    const upperSource: EdgeNodeDetail = {
      ...node,
      resources: {
        ...node.resources,
        cpuPercent: 100,
        npuPercent: 100,
        memoryPercent: 100,
        storagePercent: 100,
      },
      runtime: {
        temperatureC: 85,
        powerWatts: 120,
        uplinkMbps: 1_000,
        downlinkMbps: 1_000,
      },
      taskSummary: {
        ...node.taskSummary,
        latencyMs: 250,
        throughputPerSecond: 300,
      },
    };
    const lowerSource: EdgeNodeDetail = {
      ...node,
      resources: {
        ...node.resources,
        cpuPercent: 0,
        npuPercent: 0,
        memoryPercent: 0,
        storagePercent: 0,
      },
      runtime: {
        temperatureC: 20,
        powerWatts: 0,
        uplinkMbps: 0,
        downlinkMbps: 0,
      },
      taskSummary: {
        ...node.taskSummary,
        latencyMs: 1,
        throughputPerSecond: 0,
      },
    };

    const upper = applyMetricTick(upperSource, () => 1);
    const lower = applyMetricTick(lowerSource, () => 0);

    expect([
      upper.resources.cpuPercent,
      upper.resources.npuPercent,
      upper.resources.memoryPercent,
      upper.resources.storagePercent,
      upper.runtime.temperatureC,
      upper.runtime.powerWatts,
      upper.runtime.uplinkMbps,
      upper.runtime.downlinkMbps,
      upper.taskSummary.latencyMs,
      upper.taskSummary.throughputPerSecond,
    ]).toEqual([100, 100, 100, 100, 85, 120, 1_000, 1_000, 250, 300]);
    expect([
      lower.resources.cpuPercent,
      lower.resources.npuPercent,
      lower.resources.memoryPercent,
      lower.resources.storagePercent,
      lower.runtime.temperatureC,
      lower.runtime.powerWatts,
      lower.runtime.uplinkMbps,
      lower.runtime.downlinkMbps,
      lower.taskSummary.latencyMs,
      lower.taskSummary.throughputPerSecond,
    ]).toEqual([0, 0, 0, 0, 20, 0, 0, 0, 1, 0]);
  });

  it("keeps metric values at one-decimal precision after repeated updates", async () => {
    const node = await readNode();
    const applyMetricTick = getMetricTick();

    expect(applyMetricTick).toBeTypeOf("function");
    if (!applyMetricTick) return;
    const ticked = Array.from({ length: 25 }).reduce<EdgeNodeDetail>(
      (current) => applyMetricTick(current, () => 0.617),
      node,
    );
    const values = [
      ticked.resources.cpuPercent,
      ticked.resources.npuPercent,
      ticked.resources.memoryPercent,
      ticked.resources.storagePercent,
      ticked.resources.cpuEquivalentCores,
      ticked.resources.memoryUsedGb,
      ticked.resources.storageUsedGb,
      ticked.runtime.temperatureC,
      ticked.runtime.powerWatts,
      ticked.runtime.uplinkMbps,
      ticked.runtime.downlinkMbps,
      ticked.taskSummary.latencyMs,
      ticked.taskSummary.throughputPerSecond,
    ];

    values.forEach((value) => expect(Number.isInteger(value * 10)).toBe(true));
  });

  it("appends trends without changing the separately sampled top metrics", async () => {
    const node = await readNode();
    const ticked = edgeNodeService.applyEdgeNodeTick(
      node,
      () => 1,
      () => new Date("2026-08-27T08:00:05.000Z"),
    );

    expect(ticked.resources).toEqual(node.resources);
    expect(ticked.runtime).toEqual(node.runtime);
    expect(ticked.taskSummary).toEqual(node.taskSummary);
    Object.keys(node.trends).forEach((key) => {
      const trendKey = key as keyof EdgeNodeDetail["trends"];
      expect(ticked.trends[trendKey]).toHaveLength(
        node.trends[trendKey].length + 1,
      );
    });
  });
});
