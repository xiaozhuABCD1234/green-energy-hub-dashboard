import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import type { DeviceDetail } from "../../types";
import { DeviceDetailDrawer } from "./DeviceDetailDrawer";

vi.mock("echarts-for-react", () => ({
  default: () => <div data-testid="echarts-surface" />,
}));

const inverterDetail: DeviceDetail = {
  id: "inverter-a",
  name: "逆变器 A",
  type: "inverter",
  kind: "inverter",
  status: "online",
  x: 124,
  y: 382,
  capacityKw: 1800,
  value: 91.37,
  unit: "%",
  edgeNodeId: "edge-01",
  manufacturer: "演示厂商",
  model: "INV-DEMO",
  firmwareVersion: "1.0.0",
  measurements: {
    powerKw: 821,
    voltageV: 690,
    currentA: 1189.8,
    temperatureC: 43.2,
  },
  trend24h: [],
  alarms: [],
  communications: {
    protocol: "Modbus TCP",
    address: "192.0.2.10",
    signalStrength: 96,
    lastHeartbeat: "2026-08-27T08:00:00.000Z",
    connected: true,
  },
};

describe("DeviceDetailDrawer typed device data", () => {
  it("renders typed efficiency and a linked edge-node monitor entry", () => {
    render(
      <MemoryRouter>
        <DeviceDetailDrawer
          open
          deviceId={inverterDetail.id}
          detail={inverterDetail}
          onClose={vi.fn()}
          onRecord={vi.fn()}
        />
      </MemoryRouter>,
    );

    const efficiency = screen.getByText("转换效率").closest("article");
    expect(efficiency).not.toBeNull();
    expect(within(efficiency!).getByText("91.37")).toBeVisible();
    expect(within(efficiency!).getByText("%")).toBeVisible();
    expect(screen.getByRole("link", { name: "进入节点监控" })).toHaveAttribute(
      "href",
      "/edge-nodes/edge-01",
    );
  });
});
