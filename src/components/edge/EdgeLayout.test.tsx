import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { getEdgeNode } from "../../services";
import type { EdgeTrends } from "../../types";
import { EdgeTrendGrid } from "./EdgeTrendGrid";
import { EdgeDrawers } from "./EdgeDrawers";
import { InferenceModelPanel } from "./InferenceModelPanel";
import { NodeSidebar } from "./NodeSidebar";
import { ResourcePanel } from "./ResourcePanel";
import "../../styles/edge.scss";

interface CapturedChartOption {
  legend?: { show?: boolean; textStyle?: { fontSize?: number } };
  xAxis?: { data?: string[]; axisLabel?: { fontSize?: number } };
  yAxis?: { axisLabel?: { fontSize?: number } };
  series?: Array<{ data?: number[]; areaStyle?: unknown }>;
}

const chartCapture = vi.hoisted(() => ({
  styles: [] as Array<Record<string, string | number>>,
  options: [] as CapturedChartOption[],
}));

vi.mock("echarts-for-react", () => ({
  default: ({
    option,
    style,
  }: {
    option: CapturedChartOption;
    style: Record<string, string | number>;
  }) => {
    chartCapture.styles.push(style);
    chartCapture.options.push(option);
    return <div aria-hidden="true" />;
  },
}));

describe("edge responsive layout contract", () => {
  it("uses the white resource-center layout without fixed viewport compression", () => {
    render(
      <main className="edge-node-page" data-testid="edge-page">
        <div className="edge-page-shell" data-testid="edge-shell">
          <section className="edge-resource-section" />
          <div className="edge-content-grid" data-testid="edge-content" />
          <div className="edge-trend-grid" data-testid="edge-trends" />
        </div>
      </main>,
    );

    const page = getComputedStyle(screen.getByTestId("edge-page"));
    const shell = getComputedStyle(screen.getByTestId("edge-shell"));
    const content = getComputedStyle(screen.getByTestId("edge-content"));
    const trends = getComputedStyle(screen.getByTestId("edge-trends"));
    expect(page.height).not.toBe("100dvh");
    expect(page.overflow).not.toBe("hidden");
    expect([
      shell.paddingTop,
      shell.paddingRight,
      shell.paddingBottom,
      shell.paddingLeft,
    ]).toEqual(["20px", "24px", "24px", "24px"]);
    expect(content.gridTemplateColumns).toBe(
      "minmax(0, 2fr) minmax(280px, 0.85fr)",
    );
    expect(trends.gridTemplateColumns).toBe("repeat(4, minmax(0, 1fr))");
  });

  it("contains the wide seven-column table in a local horizontal scroller", () => {
    render(
      <div className="edge-task-table-wrap" data-testid="table-wrap">
        <table className="edge-task-queue" data-testid="task-table" />
      </div>,
    );
    expect(getComputedStyle(screen.getByTestId("table-wrap")).overflowX).toBe(
      "auto",
    );
    expect(
      Number.parseFloat(
        getComputedStyle(screen.getByTestId("task-table")).minWidth,
      ),
    ).toBeGreaterThanOrEqual(760);
  });

  it("uses a single scroll region and readable hierarchy for edge drawer details", async () => {
    const node = await getEdgeNode("edge-01");
    if (!node) throw new Error("edge-01 fixture missing");
    const selectedModel = node.models[0];
    if (!selectedModel) throw new Error("model fixture missing");

    render(
      <main className="edge-node-page">
        <EdgeDrawers
          node={node}
          selectedModel={selectedModel}
          healthOpen={false}
          settingsOpen={false}
          onCloseModel={() => undefined}
          onCloseBusinessTask={() => undefined}
          onCloseHealth={() => undefined}
          onCloseSettings={() => undefined}
        />
      </main>,
    );

    const drawer = screen.getByRole("dialog", {
      name: `${selectedModel.name} 模型详情`,
    });
    const body = drawer.querySelector<HTMLElement>(".edge-drawer-body");
    const heading = within(drawer).getByRole("heading", { level: 2 });
    const value = within(drawer).getByText(`${selectedModel.accuracyPercent}%`);
    expect(
      Number.parseFloat(getComputedStyle(heading).fontSize),
    ).toBeGreaterThanOrEqual(18);
    expect(getComputedStyle(body!).overflowY).not.toBe("auto");
    expect(getComputedStyle(body!).height).toBe("auto");
    expect(
      Number.parseFloat(getComputedStyle(value).fontSize),
    ).toBeGreaterThanOrEqual(13);
  });

  it("reserves complete default and compact rows for all three sidebar cards", async () => {
    const node = await getEdgeNode("edge-01");
    if (!node) throw new Error("edge-01 fixture missing");

    render(
      <MemoryRouter>
        <NodeSidebar
          node={node}
          alarmCount={0}
          onOpenHealth={() => undefined}
        />
      </MemoryRouter>,
    );

    const sidebar = screen.getByLabelText("节点系统状态");
    const systemRows = sidebar.querySelectorAll(".edge-system-panel dl > div");
    expect(systemRows).toHaveLength(10);
    expect(
      Number.parseFloat(
        getComputedStyle(systemRows[0] as HTMLElement).fontSize,
      ),
    ).toBeGreaterThanOrEqual(12);
    expect(within(sidebar).getByText("系统信息")).toBeVisible();
    expect(within(sidebar).getByText("设备健康状态")).toBeVisible();
    expect(within(sidebar).getByText("节点告警")).toBeVisible();
    expect(
      within(sidebar).getByRole("link", { name: "进入节点告警中心" }),
    ).toBeVisible();
  });

  it("renders four readable model rows and the full task table contract", async () => {
    const node = await getEdgeNode("edge-01");
    if (!node) throw new Error("edge-01 fixture missing");

    const { container } = render(
      <InferenceModelPanel node={node} onSelectModel={() => undefined} />,
    );
    const panel = container.querySelector<HTMLElement>(".edge-inference-panel");
    if (!panel) throw new Error("inference panel missing");
    const modelButtons = within(panel).getAllByRole("button", {
      name: /查看 .* 详情/,
    });

    expect(modelButtons).toHaveLength(4);
    const queue = within(panel).getByRole("table", { name: "推理任务队列" });
    expect(
      within(queue)
        .getAllByRole("columnheader")
        .map((heading) => heading.textContent),
    ).toEqual([
      "任务名称",
      "模型名称",
      "优先级",
      "状态",
      "运行时长",
      "运行成功率",
      "操作",
    ]);
    expect(within(queue).getAllByRole("row")).toHaveLength(6);
    expect(
      Number.parseFloat(
        getComputedStyle(
          within(queue).getByRole("columnheader", { name: "任务名称" }),
        ).fontSize,
      ),
    ).toBeGreaterThanOrEqual(12);
  });

  it("renders inference model, progress, and elapsed aliases supplied by the service", async () => {
    const node = await getEdgeNode("edge-01");
    if (!node) throw new Error("edge-01 fixture missing");
    const aliasedNode = structuredClone(node);
    const firstTask = aliasedNode.inferenceTasks[0];
    if (!firstTask) throw new Error("inference fixture missing");
    aliasedNode.inferenceTasks[0] = {
      ...firstTask,
      model: "Section11-Alias-Model",
      progress: 64.2,
      successRatePercent: 99.1,
      elapsed: "99:59",
    };

    render(
      <InferenceModelPanel
        node={aliasedNode}
        onSelectModel={() => undefined}
      />,
    );

    const firstTaskRow = screen.getByRole("row", { name: /光伏缺陷识别/ });
    expect(firstTaskRow).toHaveTextContent("Section11-Alias-Model");
    expect(firstTaskRow).toHaveTextContent("运行 99:59");
    const progress = firstTaskRow.querySelector(".edge-task-progress");
    expect(progress).toHaveAttribute("aria-label", "任务成功率 99.1%");
    expect(progress).toHaveTextContent("99.1%");
    expect(progress?.querySelector("em")).toHaveStyle({ width: "99.1%" });
  });

  it("lets every edge trend chart fill its responsive surface instead of fixing a pixel height", () => {
    const values = [31, 32, 33];
    const trends: EdgeTrends = {
      cpuPercent: values,
      npuPercent: values,
      memoryPercent: values,
      storagePercent: values,
      temperatureC: values,
      powerWatts: values,
      networkMbps: values,
      latencyMs: values,
      throughputPerSecond: values,
      onlineDevices: values,
    };
    chartCapture.styles.length = 0;
    chartCapture.options.length = 0;

    render(<EdgeTrendGrid trends={trends} />);

    expect(chartCapture.styles).toHaveLength(4);
    expect(chartCapture.styles.map((style) => style.height)).toEqual([
      "100%",
      "100%",
      "100%",
      "100%",
    ]);
    expect(chartCapture.options).toHaveLength(4);
    expect(
      chartCapture.options.every((option) => option.legend?.show === true),
    ).toBe(true);
    expect(
      chartCapture.options.every(
        (option) => (option.legend?.textStyle?.fontSize ?? 0) >= 12,
      ),
    ).toBe(true);
    expect(
      chartCapture.options.every(
        (option) => (option.xAxis?.axisLabel?.fontSize ?? 0) >= 12,
      ),
    ).toBe(true);
    expect(
      chartCapture.options.every(
        (option) => (option.yAxis?.axisLabel?.fontSize ?? 0) >= 12,
      ),
    ).toBe(true);
    const labels = chartCapture.options[0]?.xAxis?.data ?? [];
    expect(labels).toHaveLength(3);
    expect(labels.every((label) => /^\d{2}:\d{2}$/.test(label))).toBe(true);
    expect(chartCapture.options[3]?.series?.[0]?.data).toEqual([1, 1, 1]);
    expect(chartCapture.options[1]?.series?.[0]?.areaStyle).toBeDefined();
    expect(chartCapture.options[2]?.series?.[0]?.areaStyle).toBeDefined();
    expect(
      screen.getByRole("img", { name: /0\/1 归一化.*恒久在线/ }),
    ).toBeVisible();
  });

  it("feeds storage, power, and network sparklines directly from their typed series", async () => {
    const node = await getEdgeNode("edge-01");
    if (!node) throw new Error("edge-01 fixture missing");
    const directTrendNode = {
      ...node,
      trends: {
        ...node.trends,
        storagePercent: [11, 17, 23],
        powerWatts: [21, 27, 33],
        networkMbps: [210, 232, 254],
      },
    };

    render(<ResourcePanel node={directTrendNode} />);

    expect(
      screen.getByRole("img", {
        name: /存储占用细线趋势，3 个数据点，最新 23/,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("img", {
        name: /实时功耗运行细线趋势，3 个数据点，最新 33/,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("img", {
        name: /网络吞吐运行细线趋势，3 个数据点，最新 254/,
      }),
    ).toBeVisible();
  });
});
