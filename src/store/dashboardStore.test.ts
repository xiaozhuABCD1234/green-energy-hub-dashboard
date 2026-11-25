import { afterEach, describe, expect, it, vi } from "vitest";
import * as services from "../services";
import type { DispatchRecord, SystemSummary, TopologyNode } from "../types";
import { useDashboardStore } from "./dashboardStore";

const demoRecord: DispatchRecord = {
  id: "demo-storage",
  mode: "demo",
  deviceId: "storage-battery",
  deviceName: "储能电池",
  strategy: "削峰填谷",
  validMinutes: 30,
  message: "演示模式：未连接真实设备",
  createdAt: "2026-08-27T08:00:00.000Z",
};

afterEach(() => {
  vi.restoreAllMocks();
  useDashboardStore.setState({
    siteId: "enterprise-park",
    summary: undefined,
    topology: [],
    loading: false,
    error: undefined,
  });
});

describe("dashboard store shared interaction state", () => {
  it("exposes typed drawer controls and appends demo dispatch records", () => {
    const store = useDashboardStore.getState();

    store.openDrawer("storage-battery");
    store.appendDemoDispatch(demoRecord);
    expect(useDashboardStore.getState().drawer).toEqual({
      open: true,
      deviceId: "storage-battery",
    });
    expect(useDashboardStore.getState().demoDispatches).toEqual([demoRecord]);
    useDashboardStore.getState().closeDrawer();
    expect(useDashboardStore.getState().drawer.open).toBe(false);
  });

  it("keeps a later site request when an earlier request resolves last", async () => {
    let resolveEnterpriseSummary: (value: SystemSummary) => void = () =>
      undefined;
    let resolveLiteSummary: (value: SystemSummary) => void = () => undefined;
    let resolveEnterpriseTopology: (value: TopologyNode[]) => void = () =>
      undefined;
    let resolveLiteTopology: (value: TopologyNode[]) => void = () => undefined;
    vi.spyOn(services, "getSystemSummary").mockImplementation(
      (siteId) =>
        new Promise((resolve) => {
          if (siteId === "enterprise-park") resolveEnterpriseSummary = resolve;
          else resolveLiteSummary = resolve;
        }),
    );
    vi.spyOn(services, "getTopology").mockImplementation(
      (siteId) =>
        new Promise((resolve) => {
          if (siteId === "enterprise-park") resolveEnterpriseTopology = resolve;
          else resolveLiteTopology = resolve;
        }),
    );

    const enterprise = useDashboardStore.getState().load("enterprise-park");
    const lite = useDashboardStore.getState().load("lite-farm");
    resolveLiteSummary({
      siteId: "lite-farm",
      siteName: "Lite",
      productTier: "lite",
      totalDevices: 1,
      onlineDevices: 1,
      warningCount: 0,
      alarmCount: 0,
      systemEfficiency: 90,
      forecastAccuracy: 90,
      responseLatencyMs: 20,
      todayRevenue: 1,
      todayRevenueChangePercent: 0,
      pvPowerKw: 1,
      loadPowerKw: 1,
      storagePowerKw: 0,
      storagePowerDirection: "charging",
      gridPowerKw: 1,
      gridFlowDirection: "import",
      updatedAt: "2026-08-27T08:00:00.000Z",
    });
    resolveLiteTopology([]);
    await lite;
    resolveEnterpriseSummary({
      siteId: "enterprise-park",
      siteName: "Enterprise",
      productTier: "enterprise",
      totalDevices: 2,
      onlineDevices: 2,
      warningCount: 0,
      alarmCount: 0,
      systemEfficiency: 90,
      forecastAccuracy: 90,
      responseLatencyMs: 20,
      todayRevenue: 1,
      todayRevenueChangePercent: 0,
      pvPowerKw: 1,
      loadPowerKw: 1,
      storagePowerKw: 0,
      storagePowerDirection: "charging",
      gridPowerKw: 1,
      gridFlowDirection: "import",
      updatedAt: "2026-08-27T08:00:00.000Z",
    });
    resolveEnterpriseTopology([]);
    await enterprise;

    expect(useDashboardStore.getState().siteId).toBe("lite-farm");
    expect(useDashboardStore.getState().summary?.siteName).toBe("Lite");
  });
});
