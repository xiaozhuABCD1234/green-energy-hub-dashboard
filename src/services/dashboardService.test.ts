import { describe, expect, it } from "vitest";
import {
  applyOverviewAlarmTick,
  applySummaryTick,
  getSystemSummary,
  getTopology,
  getOverviewData,
  simulateDispatch,
} from "./dashboardService";
import { getDeviceDetail } from "./dashboardService";
import { applyEdgeNodeTick, getEdgeNode } from "./edgeNodeService";

describe("dashboard service contract", () => {
  it("returns tier-specific data instead of leaking Enterprise values into Lite", async () => {
    const enterprise = await getSystemSummary("enterprise-park");
    const lite = await getSystemSummary("lite-farm");

    expect(enterprise.productTier).toBe("enterprise");
    expect(enterprise.totalDevices).toBe(128);
    expect(enterprise.todayRevenueChangePercent).toBe(8.6);
    expect(lite.productTier).toBe("lite");
    expect(lite.totalDevices).toBeLessThan(enterprise.totalDevices);
    expect(lite.todayRevenueChangePercent).toBe(5.2);
  });

  it("keeps live ticks within physically reasonable bounds", async () => {
    const summary = await getSystemSummary("enterprise-park");
    const ticked = applySummaryTick(summary, () => 1);

    expect(ticked.systemEfficiency).toBeLessThanOrEqual(99.5);
    expect(ticked.forecastAccuracy).toBeLessThanOrEqual(98);
    expect(ticked.responseLatencyMs).toBeGreaterThanOrEqual(12);
    expect(ticked.responseLatencyMs).toBe(40);
    expect(ticked.onlineDevices).toBeLessThanOrEqual(ticked.totalDevices);
    expect(ticked.warningCount).toBe(ticked.alarmCount);
  });

  it("publishes the exact Enterprise value cards and typed energy-flow modes", async () => {
    const data = await getOverviewData("enterprise-park");
    const lite = await getOverviewData("lite-farm");

    expect(
      data.todayValues.map(({ label, value, unit, changePercent }) => ({
        label,
        value,
        unit,
        changePercent,
      })),
    ).toEqual([
      { label: "发电收益", value: 12_560, unit: "元", changePercent: 8.6 },
      { label: "节约电费", value: 8_230, unit: "元", changePercent: 6.3 },
      { label: "减少碳排", value: 15_620, unit: "kg", changePercent: 7.2 },
      { label: "综合收益", value: 20_790, unit: "元", changePercent: 7.8 },
    ]);
    expect(data.assets).toMatchObject({
      gridPowerKw: 2_356,
      gridFlowDirection: "import",
      storagePowerKw: -468,
      storageMode: "charging",
    });
    expect(lite.assets).toMatchObject({
      gridFlowDirection: "export",
      storageMode: "discharging",
    });
  });

  it("returns every topology node with the complete typed telemetry and layout contract", async () => {
    const sites = ["enterprise-park", "pro-campus", "lite-farm"] as const;
    const nodes = (
      await Promise.all(sites.map((siteId) => getTopology(siteId)))
    ).flat();

    nodes.forEach((node) => {
      expect(node).toMatchObject({
        type: expect.stringMatching(/^(pv|inverter|storage|load|grid|edge)$/),
        x: expect.any(Number),
        y: expect.any(Number),
        powerKw: expect.any(Number),
        soc: expect.any(Number),
        voltage: expect.any(Number),
        temperature: expect.any(Number),
      });
      expect(node.status).toMatch(/^(online|warning|offline|fault)$/);
    });
  });

  it("changes overview alarms infrequently, never mutates input, and keeps the list bounded", async () => {
    const data = await getOverviewData("enterprise-park");
    const original = structuredClone(data);
    const unchanged = applyOverviewAlarmTick(
      data,
      () => 0.5,
      () => new Date("2026-08-27T08:01:00.000Z"),
    );

    expect(unchanged.alarms).toEqual(data.alarms);
    expect(data).toEqual(original);

    let current = data;
    const rolls = [0.01, 0.6, 0.2];
    for (let index = 0; index < 30; index += 1) {
      let rollIndex = 0;
      current = applyOverviewAlarmTick(
        current,
        () => rolls[rollIndex++ % rolls.length]!,
        () =>
          new Date(`2026-08-27T08:${String(index).padStart(2, "0")}:00.000Z`),
      );
    }
    expect(current.alarms.length).toBeLessThanOrEqual(12);
    expect(current.alarms[0]).toMatchObject({
      level: "warning",
      status: "active",
    });
    expect(current.alarms.every(({ level }) => level === "warning")).toBe(true);
  });

  it("keeps response latency at one decimal place", async () => {
    const summary = await getSystemSummary("enterprise-park");
    const ticked = applySummaryTick(summary, () => 0.6);

    expect(ticked.responseLatencyMs).toBe(36.8);
  });

  it("exposes each topology item as an independently addressable node", async () => {
    const topology = await getTopology("enterprise-park");
    const expectedIds = [
      "pv-a",
      "pv-b",
      "pv-c",
      "inverter-a",
      "inverter-b",
      "inverter-c",
      "storage-pcs",
      "storage-battery",
      "smart-load",
      "grid-point",
      "edge-01",
    ];

    expect(topology.map((node) => node.id)).toEqual(expectedIds);
    expect(new Set(topology.map((node) => node.id)).size).toBe(topology.length);
    const details = await Promise.all(
      expectedIds.map((id) => getDeviceDetail(id)),
    );
    expect(details.map((detail) => detail?.id)).toEqual(expectedIds);
    expect(topology.filter((node) => node.kind === "inverter")).toHaveLength(3);
    expect(topology.filter((node) => node.kind === "pcs")).toHaveLength(1);
  });

  it("connects the Pro topology to its own campus edge node", async () => {
    const topology = await getTopology("pro-campus");
    const proEdge = topology.find((node) => node.id === "edge-pro-01");

    expect(proEdge?.edgeNodeId).toBe("edge-pro-01");
    expect(await getEdgeNode(proEdge?.edgeNodeId ?? "")).toMatchObject({
      location: "江南零碳校园",
    });
  });

  it("provides a complete device-detail contract for drawers", async () => {
    const device = await getDeviceDetail("storage-battery");

    expect(device).toMatchObject({
      id: "storage-battery",
      firmwareVersion: expect.any(String),
    });
    expect(device?.measurements.socPercent).toBeTypeOf("number");
    expect(device?.trend24h).toHaveLength(24);
    expect(device?.alarms[0]).toMatchObject({
      message: expect.any(String),
      occurredAt: expect.any(String),
    });
    expect(device?.communications).toMatchObject({
      protocol: expect.any(String),
      signalStrength: expect.any(Number),
    });
  });

  it("provides a complete device detail for every topology node in every tier", async () => {
    const sites = ["enterprise-park", "pro-campus", "lite-farm"] as const;
    const topologies = await Promise.all(
      sites.map((siteId) => getTopology(siteId)),
    );
    const nodes = topologies.flat();
    const details = await Promise.all(
      nodes.map((node) => getDeviceDetail(node.id)),
    );

    expect(details).toHaveLength(nodes.length);
    details.forEach((detail, index) => {
      expect(detail).toMatchObject({
        id: nodes[index]?.id,
        firmwareVersion: expect.any(String),
      });
      expect(detail?.measurements).toMatchObject({
        powerKw: expect.any(Number),
        voltageV: expect.any(Number),
      });
      expect(detail?.trend24h).toHaveLength(24);
      expect(Array.isArray(detail?.alarms)).toBe(true);
      expect(detail?.communications.protocol).toEqual(expect.any(String));
    });
  });

  it("returns the specified Enterprise decision summary and power fields", async () => {
    const summary = await getSystemSummary("enterprise-park");

    expect(summary).toMatchObject({
      totalDevices: 128,
      onlineDevices: 121,
      alarmCount: 2,
      systemEfficiency: 96.4,
      forecastAccuracy: 92.7,
      responseLatencyMs: 36,
      pvPowerKw: 5230,
      loadPowerKw: 3560,
      gridPowerKw: 2356,
    });
    expect(Math.abs(summary.storagePowerKw)).toBeGreaterThan(0);
  });

  it("returns all right and bottom overview data through one typed service contract", async () => {
    const data = await getOverviewData("enterprise-park");

    expect(data.power24h).toHaveLength(24);
    expect(data.load24h).toHaveLength(24);
    expect(data.forecast24h).toHaveLength(24);
    expect(data.generation7d).toHaveLength(7);
    expect(data.revenue7d).toHaveLength(7);
    expect(data.revenueComposition).toHaveLength(3);
    expect(data.alarms).toHaveLength(5);
    expect(data.alarms[0]).toMatchObject({
      level: expect.any(String),
      device: expect.any(String),
      occurredAt: expect.any(String),
      status: expect.any(String),
      cause: expect.any(String),
      recommendation: expect.any(String),
      history: expect.any(Array),
    });
    expect(data.todayValues).toHaveLength(4);
    expect(data.environment).toEqual({
      weather: "晴",
      temperatureRangeC: [12, 18],
      humidityPercent: 45,
      windSpeedMs: 2.6,
      irradianceWm2: 826,
    });
    expect(data.assets).toEqual({
      pvCapacityMw: 5.23,
      storagePowerMw: 2,
      storageEnergyMwh: 4,
      gridVoltageKv: 10.23,
      edgeLatencyMs: 18.6,
      reactivePowerKvar: 312,
      powerFactor: 0.98,
      frequencyHz: 50.02,
      gridPowerKw: 2356,
      gridFlowDirection: "import",
      storagePowerKw: -468,
      storageMode: "charging",
    });
  });

  it("provides reference-shaped overview trends instead of linear placeholder data", async () => {
    const data = await getOverviewData("enterprise-park");
    const power = data.power24h.map(({ value }) => value);
    const load = data.load24h.map(({ value }) => value);
    const generation = data.generation7d.map(({ value }) => value);
    const revenue = data.revenue7d.map(({ value }) => value);

    expect(power[0]).toBe(0);
    expect(power[5]).toBe(0);
    expect(power[12]).toBeGreaterThan(5_000);
    expect(power[23]).toBe(0);
    expect(load.every((value) => value >= 2_600 && value <= 4_200)).toBe(true);
    expect(data.forecast24h.map(({ value }) => value)).not.toEqual(power);
    expect(generation.every((value) => value >= 6_000 && value <= 9_000)).toBe(
      true,
    );
    expect(new Set(generation).size).toBe(7);
    expect(revenue[0]).toBe(3_000);
    expect(revenue[6]).toBe(12_000);
    expect(
      revenue.every(
        (value, index) => index === 0 || value > revenue[index - 1]!,
      ),
    ).toBe(true);
  });

  it("provides the five operations-focused overview alarms in display order", async () => {
    const data = await getOverviewData("enterprise-park");

    expect(data.alarms.map(({ cause }) => cause)).toEqual([
      "PCS通信异常",
      "电池温度过高",
      "逆变器效率低",
      "并网电压高",
      "环境温度高",
    ]);
    data.alarms.forEach((alarm) => {
      expect(alarm.recommendation.length).toBeGreaterThan(4);
      expect(alarm.history.length).toBeGreaterThan(0);
    });
  });

  it("returns full Atlas edge data as an independent clone", async () => {
    const node = await getEdgeNode("edge-01");
    const secondRead = await getEdgeNode("edge-01");

    expect(node).toMatchObject({
      system: { platform: "Atlas 200I A2" },
      environment: { temperatureC: expect.any(Number) },
      power: { inputWatts: expect.any(Number) },
      health: { score: expect.any(Number), components: expect.any(Array) },
    });
    expect(node?.businessTasks).toHaveLength(4);
    expect(node?.inferenceTasks).toHaveLength(6);
    expect(node?.models).toHaveLength(4);
    expect(node?.trends.cpuPercent.length).toBeGreaterThanOrEqual(60);
    if (node && secondRead) {
      node.system.platform = "mutated";
      expect(secondRead.system.platform).toBe("Atlas 200I A2");
    }
  });

  it("exposes the exact edge-01 cards, metrics, task summary, models, and trend series", async () => {
    const node = await getEdgeNode("edge-01");

    expect(node).toMatchObject({
      name: "智慧能源光伏边缘站",
      location: "光伏电站边缘机房1号柜",
    });

    expect(node?.resources).toEqual({
      cpuPercent: 31.5,
      cpuEquivalentCores: 2.52,
      cpuTotalCores: 8,
      npuPercent: 68.7,
      npuModel: "Atlas 200I A2",
      memoryPercent: 47.1,
      memoryUsedGb: 3.77,
      memoryTotalGb: 8,
      storagePercent: 39.6,
      storageUsedGb: 95.2,
      storageTotalGb: 240,
    });
    expect(node?.runtime).toEqual({
      temperatureC: 48.3,
      powerWatts: 32.7,
      uplinkMbps: 98,
      downlinkMbps: 156,
    });
    expect(node?.system).toEqual({
      platform: "Atlas 200I A2",
      systemName: "lv-dian-edge-node-01",
      distribution: "Ubuntu Core 24",
      kernelVersion: "5.10.0-atlas aarch64",
      uptimeSeconds: 1_748,
      processCount: 327,
      ipAddress: "192.168.1.10 · 10.10.8.22",
      networkQualityPercent: 98,
      deviceNumber: "ATLAS200IA2-EDGE-001",
      softwareVersion: "GreenHub Edge 2.6.1",
      lastModelUpdatedAt: "2026-08-27T08:00:00.000Z",
    });
    expect(node?.taskSummary).toEqual({
      running: 6,
      queued: 2,
      completed: 1286,
      failed: 0,
      latencyMs: 18.6,
      throughputPerSecond: 125.4,
    });
    expect(
      node?.businessTasks.map(
        ({ name, status, taskCount, progressPercent }) => ({
          name,
          status,
          taskCount,
          progressPercent,
        }),
      ),
    ).toEqual([
      {
        name: "光伏功率预测",
        status: "running",
        taskCount: 2,
        progressPercent: 98,
      },
      {
        name: "负荷预测",
        status: "running",
        taskCount: 1,
        progressPercent: 96,
      },
      {
        name: "边缘推理",
        status: "running",
        taskCount: 6,
        progressPercent: 99,
      },
      { name: "协同调控", status: "idle", taskCount: 0, progressPercent: 0 },
    ]);
    expect(
      node?.inferenceTasks.map(({ name, priority, elapsedSeconds }) => ({
        name,
        priority,
        elapsedSeconds,
      })),
    ).toEqual([
      { name: "光伏缺陷识别", priority: "high", elapsedSeconds: 522 },
      { name: "光伏功率预测", priority: "high", elapsedSeconds: 318 },
      { name: "储能策略优化", priority: "medium", elapsedSeconds: 135 },
      { name: "逆变器状态诊断", priority: "high", elapsedSeconds: 246 },
      { name: "园区负荷预测", priority: "medium", elapsedSeconds: 726 },
      { name: "图像质量评估", priority: "low", elapsedSeconds: 83 },
    ]);
    expect(
      node?.models.map((model) => `${model.name} ${model.version}`),
    ).toEqual([
      "PV-Inspect-v2.1 v2.1.0",
      "Inv-Status-v1.4 v1.4.3",
      "PV-PowerPred-v1.2 v1.2.0",
      "LoadPred-v1.1 v1.1.2",
    ]);
    expect(
      node?.models.filter((model) => model.status === "running"),
    ).toHaveLength(3);
    expect(
      node?.models.filter((model) => model.status === "updating"),
    ).toHaveLength(1);
    expect(
      node?.models.filter((model) => model.status === "stopped"),
    ).toHaveLength(0);
    expect(node?.health.components.map(({ name }) => name)).toEqual([
      "温度",
      "存储",
      "网络",
      "任务失败率",
      "设备在线率",
    ]);
    expect(node?.trends).toMatchObject({
      storagePercent: expect.any(Array),
      powerWatts: expect.any(Array),
      networkMbps: expect.any(Array),
      latencyMs: expect.any(Array),
      throughputPerSecond: expect.any(Array),
      onlineDevices: expect.any(Array),
    });
    Object.values(node?.trends ?? {}).forEach((trend) =>
      expect(trend).toHaveLength(60),
    );
    expect(
      node?.trends.onlineDevices.every((value) => value === 0 || value === 1),
    ).toBe(true);
    expect(new Set(node?.trends.onlineDevices)).toEqual(new Set([1]));
  });

  it("advances every edge trend through the service without mutating its input", async () => {
    const node = await getEdgeNode("edge-01");
    if (!node) throw new Error("edge-01 fixture missing");
    const original = structuredClone(node);

    const ticked = applyEdgeNodeTick(
      node,
      () => 1,
      () => new Date("2026-08-27T08:00:05.000Z"),
    );

    expect(ticked).not.toBe(node);
    expect(node).toEqual(original);
    expect(ticked.lastUpdated).toBe("2026-08-27T08:00:05.000Z");
    const trendKeys = [
      "cpuPercent",
      "npuPercent",
      "memoryPercent",
      "storagePercent",
      "temperatureC",
      "powerWatts",
      "networkMbps",
      "latencyMs",
      "throughputPerSecond",
      "onlineDevices",
    ] as const;
    trendKeys.forEach((key) => {
      expect(ticked.trends[key]).toHaveLength(node.trends[key].length + 1);
    });
    expect(ticked.trends.cpuPercent.at(-1)).toBeLessThanOrEqual(100);
    expect(ticked.trends.storagePercent.at(-1)).toBeLessThanOrEqual(100);
    expect(ticked.trends.onlineDevices.at(-1)).toBe(1);
  });

  it("labels dispatch responses as simulation records", async () => {
    const record = await simulateDispatch({
      deviceId: "storage-battery",
      deviceName: "储能电池",
      strategy: "削峰填谷",
      validMinutes: 30,
    });

    expect(record.mode).toBe("demo");
    expect(record.message).toContain("未连接真实设备");
    expect(record.deviceId).toBe("storage-battery");
  });
});
