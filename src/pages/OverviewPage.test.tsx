import { MemoryRouter, Route, Routes } from "react-router-dom";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EnergyTopology } from "../components/overview";
import { getOverviewData, getTopology } from "../services";
import auxiliaryStyles from "../styles/auxiliary.scss?raw";
import overviewStyles from "../styles/overview.scss?raw";
import { OverviewPage } from "./OverviewPage";

vi.mock("echarts-for-react", () => ({
  default: ({
    option,
  }: {
    option?: {
      tooltip?: {
        formatter?: (
          params: Array<{
            axisValue: string;
            seriesName: string;
            value: number;
          }>,
        ) => string;
      };
      series?: Array<{
        name?: string;
        type?: string;
        data?: Array<
          number | { value: number; itemStyle?: { color?: unknown } }
        >;
        lineStyle?: { type?: string };
        markLine?: { data?: Array<{ name?: string; xAxis?: string }> };
      }>;
    };
  }) => {
    const data = option?.series?.[0]?.data ?? [];
    const lastValue = data.at(-1);
    const lastItem = typeof lastValue === "object" ? lastValue : undefined;
    const tooltipOutput = option?.tooltip?.formatter?.([
      { axisValue: "周7", seriesName: "运行收益", value: 12_000 },
    ]);
    return (
      <div
        data-testid="echarts-surface"
        data-point-count={data.length}
        data-last-value={String(
          typeof lastValue === "object" ? lastValue.value : (lastValue ?? ""),
        )}
        data-last-highlight={lastItem?.itemStyle?.color ? "true" : "false"}
        data-mark-line={option?.series?.[0]?.markLine?.data?.[0]?.name ?? ""}
        data-mark-x={option?.series?.[0]?.markLine?.data?.[0]?.xAxis ?? ""}
        data-tooltip-output={tooltipOutput ?? ""}
        data-series={option?.series
          ?.map(
            ({ name, type, lineStyle }) =>
              `${name ?? ""}:${type ?? ""}:${lineStyle?.type ?? "solid"}`,
          )
          .join("|")}
      />
    );
  },
}));

afterEach(() => vi.restoreAllMocks());

function renderOverview() {
  return render(
    <MemoryRouter initialEntries={["/overview"]}>
      <Routes>
        <Route path="/overview" element={<OverviewPage />} />
        <Route path="/edge-nodes/:nodeId" element={<h1>边缘节点测试目标</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("OverviewPage", () => {
  it("keeps overview metric labels at 12px or above in height-responsive rules", () => {
    expect(overviewStyles).toMatch(
      /\.overview-metric__label\s*\{[^}]*font-size:\s*12px;/,
    );
    const heightMedia =
      overviewStyles
        .match(/@media\s*\(max-height:[\s\S]*?(?=@media|$)/g)
        ?.join("\n") ?? "";
    expect(heightMedia).not.toMatch(
      /\.overview-metric(?:__label|\s+span)[^{]*\{[^}]*font-size:\s*(?:[0-9](?:\.\d+)?|1[01](?:\.\d+)?)px/,
    );
  });

  it("keeps dispatch-stage context visible through the 1500px responsive range", () => {
    const mediumWidthMedia =
      overviewStyles.match(
        /@media\s*\(max-width:\s*1500px\)[\s\S]*?(?=@media|$)/,
      )?.[0] ?? "";
    expect(mediumWidthMedia).not.toMatch(
      /\.dispatch-overview__flow li div span\s*\{[^}]*display:\s*none/,
    );
    expect(overviewStyles).toMatch(
      /\.dispatch-step p\s*\{[^}]*color:\s*var\(--color-text-muted\)/,
    );
    expect(overviewStyles).not.toMatch(
      /\.dispatch-step p\s*\{[^}]*display:\s*none/,
    );
  });

  it("uses a shared semantic token for the alarm-history count", () => {
    expect(overviewStyles).toMatch(
      /\.alarm-detail h3 span\s*\{[^}]*color:\s*var\(--color-warning\)/,
    );
    expect(overviewStyles).not.toMatch(
      /\.alarm-detail h3 span\s*\{[^}]*#[0-9a-f]{3,8}/i,
    );
  });

  it("animates grid import and export in opposite directions", () => {
    const gridImportRule =
      overviewStyles.match(/\.energy-flow--grid-import\s*\{[^}]*\}/)?.[0] ?? "";
    const gridExportRule =
      overviewStyles.match(/\.energy-flow--grid-export\s*\{[^}]*\}/)?.[0] ?? "";

    expect(gridImportRule).toMatch(/animation-name:\s*energy-flow;/);
    expect(gridExportRule).toMatch(/animation-name:\s*energy-flow-reverse;/);
  });

  it("does not retain the overridden neon topology legend declarations", () => {
    const legendRules =
      overviewStyles.match(
        /\.topology-legend(?:__\w+|\s+(?:span|i))?\s*\{[^}]*\}/g,
      ) ?? [];
    expect(legendRules.join("\n")).not.toMatch(
      /#20d3ed|#42de9c|#5d91f1|box-shadow:\s*0\s+0/i,
    );
  });

  it("does not retain overridden dark-gradient demo control declarations", () => {
    const legacyDemoRules =
      overviewStyles.match(
        /\.(?:device-identity|demo-controls__submit)\s*\{[^}]*\}/g,
      ) ?? [];
    expect(legacyDemoRules.join("\n")).not.toMatch(/linear-gradient/i);
  });

  it("keeps the overview drawer layout and reset contract in the shared white styles", () => {
    expect(auxiliaryStyles).toMatch(
      /\.measurement-grid span\s*\{[^}]*display:\s*block;/,
    );
    expect(auxiliaryStyles).toMatch(
      /\.measurement-grid strong\s*\{[^}]*margin-right:\s*3px;/,
    );
    expect(auxiliaryStyles).toMatch(
      /\.device-drawer__empty\s*\{[^}]*margin:\s*0;[^}]*padding:\s*8px;/,
    );
    expect(auxiliaryStyles).toMatch(/\.device-comms dd\s*\{[^}]*margin:\s*0;/);
    expect(auxiliaryStyles).toMatch(
      /\.demo-controls header i\s*\{[^}]*padding:\s*2px\s+6px;[^}]*font-style:\s*normal;[^}]*border:\s*1px\s+solid/,
    );
    expect(auxiliaryStyles).toMatch(
      /\.demo-controls select\s*\{[^}]*width:\s*100%;[^}]*padding:\s*6px;/,
    );
    expect(auxiliaryStyles).toMatch(
      /\.demo-controls__result\s*\{[^}]*margin:\s*8px\s+0\s+0;/,
    );
  });

  it("uses a Chinese white-dashboard hierarchy without decorative English eyebrows", async () => {
    renderOverview();
    expect(
      await screen.findByRole("heading", { name: "系统运行概览" }),
    ).toBeVisible();
    expect(screen.getByRole("heading", { name: "源网荷储协同" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "功率与负荷" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "设备状态" })).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "近 7 日发电量" }),
    ).toBeVisible();
    expect(screen.getByRole("heading", { name: "运行收益" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "实时告警" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "智能协同调度" })).toBeVisible();
    [
      "SYSTEM OVERVIEW",
      "ENERGY TOPOLOGY",
      "POWER & LOAD",
      "DEVICE STATUS",
      "GENERATION",
      "REVENUE",
      "ACTIVE ALERTS",
    ].forEach((eyebrow) =>
      expect(screen.queryByText(eyebrow)).not.toBeInTheDocument(),
    );
  });

  it("places overview widgets in the documented left, center, right and bottom regions", async () => {
    renderOverview();
    await screen.findByRole("heading", { name: "系统运行概览" });

    const left = document.querySelector<HTMLElement>(".overview-left-column");
    const center = document.querySelector<HTMLElement>(
      ".overview-center-column",
    );
    const right = document.querySelector<HTMLElement>(".overview-right-column");
    const bottom = document.querySelector<HTMLElement>(
      ".overview-dispatch-row",
    );
    expect(left).not.toBeNull();
    expect(center).not.toBeNull();
    expect(right).not.toBeNull();
    expect(bottom).not.toBeNull();

    expect(
      within(left!)
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(["系统运行概览", "功率与负荷", "设备状态"]);
    expect(
      within(center!)
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(["源网荷储协同"]);
    expect(
      within(right!)
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(["近 7 日发电量", "运行收益", "实时告警"]);
    expect(bottom!.querySelector(".dispatch-overview__flow")).not.toBeNull();
    expect(bottom!.querySelector(".dispatch-overview__values")).not.toBeNull();
  });

  it("keeps the seven decision metrics visible without opening any secondary UI", async () => {
    renderOverview();

    expect(
      await screen.findByRole("heading", { name: "系统运行概览" }),
    ).toBeVisible();
    expect(screen.getByText("设备总数")).toBeVisible();
    expect(screen.getByText("在线设备")).toBeVisible();
    expect(screen.getByText("告警数量")).toBeVisible();
    expect(screen.getByText("系统效率")).toBeVisible();
    expect(screen.getByText("预测准确率")).toBeVisible();
    expect(screen.getByText("响应延时")).toBeVisible();
    expect(screen.getByText("今日运行收益")).toBeVisible();
    expect(screen.getByText("较昨日 +8.6%")).toBeVisible();
    expect(screen.getByText("设备总数").closest("[aria-live]")).toBeNull();
  });

  it("keeps all seven overview metrics in one quiet grid without sparklines", async () => {
    renderOverview();

    const summaryHeading = await screen.findByRole("heading", {
      name: "系统运行概览",
    });
    const summaryPanel = summaryHeading.closest("section");
    expect(summaryPanel).not.toBeNull();
    expect(
      within(summaryPanel as HTMLElement).getAllByRole("article"),
    ).toHaveLength(7);
    expect(
      within(summaryPanel as HTMLElement).queryAllByTestId("metric-sparkline"),
    ).toHaveLength(0);
  });

  it("ticks metrics every 2 seconds, trends every 5 seconds, caps points, and cleans up both timers", async () => {
    const setIntervalSpy = vi.spyOn(window, "setInterval");
    const clearIntervalSpy = vi.spyOn(window, "clearInterval");
    vi.spyOn(Math, "random").mockReturnValue(1);
    const view = renderOverview();

    expect(await screen.findByLabelText("系统效率 96.4%")).toBeVisible();
    const powerChart = screen.getByRole("img", { name: /日功率与负荷趋势图/ });
    const initialSurface = within(powerChart).getByTestId("echarts-surface");
    const initialLastValue = Number(
      initialSurface.getAttribute("data-last-value"),
    );
    expect(initialSurface).toHaveAttribute("data-point-count", "24");

    const metricTimerIndex = setIntervalSpy.mock.calls.findIndex(
      ([, delay]) => delay === 2_000,
    );
    const trendTimerIndex = setIntervalSpy.mock.calls.findIndex(
      ([, delay]) => delay === 5_000,
    );
    const alarmTimerIndex = setIntervalSpy.mock.calls.findIndex(
      ([, delay]) => delay === 45_000,
    );
    expect(metricTimerIndex).toBeGreaterThanOrEqual(0);
    expect(trendTimerIndex).toBeGreaterThanOrEqual(0);
    expect(alarmTimerIndex).toBeGreaterThanOrEqual(0);
    const metricTick = setIntervalSpy.mock.calls[metricTimerIndex]?.[0];
    const trendTick = setIntervalSpy.mock.calls[trendTimerIndex]?.[0];
    expect(metricTick).toBeTypeOf("function");
    expect(trendTick).toBeTypeOf("function");

    act(() => {
      if (typeof metricTick === "function") metricTick();
    });
    expect(screen.getByLabelText("系统效率 96.7%")).toBeVisible();

    act(() => {
      if (typeof trendTick === "function") trendTick();
    });
    const updatedSurface = within(powerChart).getByTestId("echarts-surface");
    expect(updatedSurface).toHaveAttribute("data-point-count", "24");
    expect(
      Number(updatedSurface.getAttribute("data-last-value")),
    ).toBeGreaterThan(initialLastValue);
    act(() => {
      if (typeof trendTick === "function") {
        for (let tick = 0; tick < 100; tick += 1) trendTick();
      }
    });
    expect(
      Number(
        within(powerChart)
          .getByTestId("echarts-surface")
          .getAttribute("data-last-value"),
      ),
    ).toBeLessThanOrEqual(6_276);

    const metricHandle = setIntervalSpy.mock.results[metricTimerIndex]?.value;
    const trendHandle = setIntervalSpy.mock.results[trendTimerIndex]?.value;
    const alarmHandle = setIntervalSpy.mock.results[alarmTimerIndex]?.value;
    view.unmount();
    expect(clearIntervalSpy).toHaveBeenCalledWith(metricHandle);
    expect(clearIntervalSpy).toHaveBeenCalledWith(trendHandle);
    expect(clearIntervalSpy).toHaveBeenCalledWith(alarmHandle);
  });

  it("switches the power chart period and keeps a vertical current-time mark line", async () => {
    renderOverview();

    const chart = await screen.findByRole("img", {
      name: /日功率与负荷趋势图/,
    });
    expect(within(chart).getByTestId("echarts-surface")).toHaveAttribute(
      "data-mark-line",
      "当前时间",
    );
    expect(
      within(chart).getByTestId("echarts-surface").getAttribute("data-mark-x"),
    ).not.toBe("");

    const periodGroup = screen.getByRole("group", { name: "功率负荷统计周期" });
    fireEvent.click(within(periodGroup).getByRole("button", { name: "周" }));
    expect(
      screen.getByRole("img", { name: /周功率与负荷趋势图/ }),
    ).toBeVisible();
    expect(
      within(periodGroup).getByRole("button", { name: "周" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("renders the campus source-grid-load-storage topology from typed overview data", async () => {
    renderOverview();

    const topology = await screen.findByRole("group", {
      name: "园区源网荷储能源拓扑",
    });
    [
      "光伏发电",
      "储能系统",
      "电网",
      "储能 PCS",
      "储能电池",
      "智能配电柜",
      "并网点",
    ].forEach((name) => expect(within(topology).getByText(name)).toBeVisible());
    expect(document.querySelector(".topology-campus")).not.toBeNull();
    expect(document.querySelector(".campus-solar-field")).not.toBeNull();
    expect(topology.querySelector(".energy-flow--grid-import")).not.toBeNull();
    expect(
      topology.querySelector(".energy-flow--storage-charging"),
    ).not.toBeNull();
    expect(screen.getByLabelText("园区环境数据")).toHaveTextContent(
      "晴 · 辐照 826 W/m²",
    );
    expect(screen.getByLabelText("园区环境数据")).toHaveTextContent(
      "12–18℃ · 湿度 45%",
    );
    expect(screen.getByLabelText("园区环境数据")).toHaveTextContent(
      "风速 2.6 m/s",
    );
    expect(topology).toHaveTextContent("5.23 MW");
    expect(topology).toHaveTextContent("2 MW / 4 MWh");
    expect(topology).toHaveTextContent("10.23 kV");
    expect(topology).toHaveTextContent("3,560 kW");
    expect(screen.getByLabelText("实时并网数据")).toHaveTextContent("312 kvar");
    expect(screen.getByLabelText("实时并网数据")).toHaveTextContent("0.98");
    expect(screen.getByLabelText("实时并网数据")).toHaveTextContent("50.02 Hz");
  });

  it("renders an interactive isometric campus without bitmap or canvas shortcuts", async () => {
    const [nodes, data] = await Promise.all([
      getTopology("enterprise-park"),
      getOverviewData("enterprise-park"),
    ]);
    const onSelect = vi.fn();
    const { container } = render(
      <MemoryRouter>
        <EnergyTopology
          nodes={nodes}
          environment={data.environment}
          assets={data.assets}
          onSelect={onSelect}
        />
      </MemoryRouter>,
    );

    const campus = screen.getByRole("group", { name: "园区源网荷储能源拓扑" });
    [
      "光伏阵列 A",
      "光伏阵列 B",
      "光伏阵列 C",
      "逆变器 A",
      "逆变器 B",
      "逆变器 C",
      "边缘 AI 节点",
      "储能 PCS",
      "储能电池",
      "智能配电柜",
      "并网点",
      "电网塔",
    ].forEach((name) => expect(within(campus).getByText(name)).toBeVisible());
    expect(campus.querySelector(".campus-flow--dc")).not.toBeNull();
    expect(campus.querySelector(".campus-flow--ac")).not.toBeNull();
    expect(campus.querySelector(".campus-flow--communication")).not.toBeNull();
    expect(campus.querySelectorAll(".campus-plot-tile")).toHaveLength(3);
    expect(campus.querySelectorAll(".campus-solar-rack")).toHaveLength(3);
    expect(
      campus.querySelectorAll(".campus-equipment-cabinet").length,
    ).toBeGreaterThanOrEqual(6);
    expect(campus.querySelector(".campus-grid-tower-art")).not.toBeNull();
    expect(campus.querySelector(".campus-road-network")).not.toBeNull();
    expect(campus).toHaveTextContent("SOC 68%");

    fireEvent.click(
      within(campus).getByRole("button", { name: "查看光伏阵列 A详情" }),
    );
    expect(onSelect).toHaveBeenCalledWith("pv-a", "光伏阵列 A");
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("renders a typed fault topology node as explicit fault rather than offline", async () => {
    const [nodes, data] = await Promise.all([
      getTopology("enterprise-park"),
      getOverviewData("enterprise-park"),
    ]);
    const faultNodes = nodes.map((node) =>
      node.kind === "storage" ? { ...node, status: "fault" as const } : node,
    );
    render(
      <MemoryRouter>
        <EnergyTopology
          nodes={faultNodes}
          environment={data.environment}
          assets={data.assets}
          onSelect={() => undefined}
        />
      </MemoryRouter>,
    );

    const storage = screen.getByRole("button", { name: "查看储能电池详情" });
    expect(within(storage).getByText("故障")).toBeVisible();
    expect(within(storage).queryByText("离线")).not.toBeInTheDocument();
  });

  it("renders the reference chart series contract including a dashed prediction", async () => {
    renderOverview();

    const powerChart = await screen.findByRole("img", {
      name: /日功率与负荷趋势图/,
    });
    expect(within(powerChart).getByTestId("echarts-surface")).toHaveAttribute(
      "data-series",
      "光伏出力:line:solid|园区负荷:line:solid|预测功率:line:dashed",
    );
  });

  it("shows five compact alarms and opens the selected alarm in an accessible dialog", async () => {
    renderOverview();

    const alarmList = await screen.findByLabelText("实时告警列表");
    expect(within(alarmList).getAllByRole("button")).toHaveLength(5);
    expect(
      screen.queryByRole("dialog", { name: /告警详情/ }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      within(alarmList).getByRole("button", { name: "查看PCS通信异常详情" }),
    );
    const dialog = screen.getByRole("dialog", { name: "PCS通信异常告警详情" });
    expect(dialog).toHaveTextContent("原因");
    expect(dialog).toHaveTextContent("处置建议");
    expect(dialog).toHaveTextContent("历史记录");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "关闭PCS通信异常告警详情" }),
    );
    expect(
      screen.queryByRole("dialog", { name: /告警详情/ }),
    ).not.toBeInTheDocument();
  });

  it("keeps all five dispatch stages as direct navigation targets", async () => {
    renderOverview();

    await screen.findByText("智能协同调度");
    expect(
      screen.getByRole("link", { name: "进入数据感知调度阶段" }),
    ).toHaveAttribute("href", "/dispatch?stage=sensing");
    expect(
      screen.getByRole("link", { name: "进入功率预测调度阶段" }),
    ).toHaveAttribute("href", "/dispatch?stage=forecast");
    expect(
      screen.getByRole("link", { name: "进入策略优化调度阶段" }),
    ).toHaveAttribute("href", "/dispatch?stage=optimize");
    expect(
      screen.getByRole("link", { name: "进入协同下发调度阶段" }),
    ).toHaveAttribute("href", "/dispatch?stage=dispatch");
    expect(
      screen.getByRole("link", { name: "进入执行校核调度阶段" }),
    ).toHaveAttribute("href", "/dispatch?stage=verify");
    expect(
      within(
        screen.getByRole("link", { name: "进入策略优化调度阶段" }),
      ).getByText("当前策略"),
    ).toBeVisible();
    expect(screen.getByText("发电收益").closest("article")).toHaveTextContent(
      "较昨日 +8.6%",
    );
    expect(screen.getByText("节约电费").closest("article")).toHaveTextContent(
      "较昨日 +6.3%",
    );
    expect(screen.getByText("减少碳排").closest("article")).toHaveTextContent(
      "较昨日 +7.2%",
    );
    expect(screen.getByText("综合收益").closest("article")).toHaveTextContent(
      "较昨日 +7.8%",
    );
  });

  it("shows status counts and percentages, generation highlight, and revenue composition", async () => {
    renderOverview();

    const legend = await screen.findByRole("navigation", {
      name: "按状态查看设备",
    });
    expect(
      within(legend).getByRole("link", { name: /在线/ }),
    ).toHaveTextContent("121");
    expect(
      within(legend).getByRole("link", { name: /在线/ }),
    ).toHaveTextContent("94.5%");
    expect(
      within(legend).getByRole("link", { name: /告警/ }),
    ).toHaveTextContent("1.6%");
    expect(
      within(legend).getByRole("link", { name: /离线/ }),
    ).toHaveTextContent("3.9%");
    const generationChart = screen.getByRole("img", {
      name: "近7日发电量柱状图",
    });
    expect(
      within(generationChart).getByTestId("echarts-surface"),
    ).toHaveAttribute("data-last-highlight", "true");
    const revenueChart = screen.getByRole("img", { name: /收益趋势折线图/ });
    expect(within(revenueChart).getByTestId("echarts-surface")).toHaveAttribute(
      "data-tooltip-output",
      expect.stringContaining("峰谷套利"),
    );
    expect(within(revenueChart).getByTestId("echarts-surface")).toHaveAttribute(
      "data-tooltip-output",
      expect.stringContaining("需量优化"),
    );
    expect(within(revenueChart).getByTestId("echarts-surface")).toHaveAttribute(
      "data-tooltip-output",
      expect.stringContaining("光伏自用"),
    );

    const alarmList = screen.getByLabelText("实时告警列表");
    expect(
      within(alarmList).getByRole("button", { name: "查看PCS通信异常详情" }),
    ).toHaveTextContent("待处理");
  });

  it("renders mock-driven opposite grid and storage flow classes after a site switch", async () => {
    const enterpriseView = renderOverview();
    const enterpriseTopology = await screen.findByRole("group", {
      name: "园区源网荷储能源拓扑",
    });
    expect(
      enterpriseTopology.querySelector(".energy-flow--grid-import"),
    ).not.toBeNull();
    expect(
      enterpriseTopology.querySelector(".energy-flow--storage-charging"),
    ).not.toBeNull();
    enterpriseView.unmount();

    const [nodes, data] = await Promise.all([
      getTopology("lite-farm"),
      getOverviewData("lite-farm"),
    ]);
    render(
      <MemoryRouter>
        <EnergyTopology
          nodes={nodes}
          environment={data.environment}
          assets={data.assets}
          onSelect={() => undefined}
        />
      </MemoryRouter>,
    );
    const liteTopology = screen.getByRole("group", {
      name: "园区源网荷储能源拓扑",
    });
    expect(
      liteTopology.querySelector(".energy-flow--grid-export"),
    ).not.toBeNull();
    expect(
      liteTopology.querySelector(".energy-flow--storage-discharging"),
    ).not.toBeNull();
  });

  it("opens selectable topology devices with their own service identities", async () => {
    renderOverview();
    await screen.findByRole("group", { name: "园区源网荷储能源拓扑" });
    const devices = [
      { name: "光伏阵列 A", id: "pv-a" },
      { name: "储能 PCS", id: "storage-pcs" },
      { name: "储能电池", id: "storage-battery" },
      { name: "智慧负荷中心", id: "smart-load" },
      { name: "智能并网点", id: "grid-point" },
    ];

    devices.forEach(({ name, id }) => {
      fireEvent.click(screen.getByRole("button", { name: `查看${name}详情` }));
      const drawer = screen.getByRole("dialog", { name: `${name}详情` });
      expect(drawer).toHaveTextContent(id);
      fireEvent.click(
        within(drawer).getByRole("button", { name: `关闭${name}详情` }),
      );
    });
  });

  it("opens an interactive device drawer and clearly gates simulated control", async () => {
    renderOverview();

    fireEvent.click(
      await screen.findByRole("button", { name: /查看储能电池详情/ }),
    );
    expect(screen.getByRole("dialog", { name: /储能电池详情/ })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "模拟下发策略" }));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("演示模式");
    expect(screen.getByRole("alertdialog")).toHaveTextContent("未连接真实设备");
  });

  it("uses the topology edge node as the narrative link to node monitoring", async () => {
    renderOverview();

    fireEvent.click(
      await screen.findByRole("button", { name: /进入边缘AI节点监控/ }),
    );
    expect(
      await screen.findByRole("heading", { name: "边缘节点测试目标" }),
    ).toBeVisible();
  });
});
