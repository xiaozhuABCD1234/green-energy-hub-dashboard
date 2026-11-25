import { MemoryRouter, Route, Routes } from "react-router-dom";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EdgeNodePage } from "./EdgeNodePage";

vi.mock("echarts-for-react", () => ({
  default: () => <div data-testid="echarts-surface" />,
}));

function renderEdgeNode(nodeId = "edge-01") {
  return render(
    <MemoryRouter initialEntries={[`/edge-nodes/${nodeId}`]}>
      <Routes>
        <Route path="/edge-nodes/:nodeId" element={<EdgeNodePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function renderLoadedEdgeNode() {
  const view = renderEdgeNode();
  await act(async () => {
    await Promise.resolve();
  });
  return view;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("EdgeNodePage", () => {
  it("uses a white node page header with breadcrumb, title and online state", async () => {
    renderEdgeNode();

    expect(
      await screen.findByRole("link", { name: "返回综合能源总览" }),
    ).toHaveAttribute("href", "/overview");
    expect(screen.getByText("边缘节点")).toBeVisible();
    expect(screen.getByText("EDGE-01")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 1, name: "边缘AI算力节点监控" }),
    ).toBeVisible();
    expect(screen.getByText("在线")).toBeVisible();
    expect(document.querySelector(".edge-header__brand")).toBeNull();
  });

  it("derives the header identity from the loaded route node", async () => {
    renderEdgeNode("edge-pro-01");

    expect(await screen.findByText("EDGE-PRO-01")).toBeVisible();
    expect(screen.queryByText("EDGE-01")).not.toBeInTheDocument();
    expect(
      screen.getByText(/Atlas 200I A2 异构计算节点 · 校园边缘 AI 节点/),
    ).toBeVisible();
  });

  it("shows compute, inference, model, health and business proof on one screen", async () => {
    renderEdgeNode();

    expect(await screen.findByText("核心算力状态")).toBeVisible();
    expect(screen.getByText("CPU利用率")).toBeVisible();
    expect(screen.getByText("NPU利用率")).toBeVisible();
    expect(screen.getByText("内存占用")).toBeVisible();
    expect(screen.getByText("存储占用")).toBeVisible();
    expect(screen.getByText("推理任务状态")).toBeVisible();
    expect(screen.getByText("模型部署状态")).toBeVisible();
    expect(screen.getByText("设备健康状态")).toBeVisible();
    expect(screen.getByText("当前业务任务")).toBeVisible();
    expect(screen.getByText("趋势监控")).toBeVisible();
    expect(screen.getByText("31.5%")).toBeVisible();
    expect(screen.getByText("68.7%")).toBeVisible();
    expect(screen.getByText("47.1%")).toBeVisible();
    expect(screen.getByText("39.6%")).toBeVisible();
    expect(
      screen.getByRole("article", { name: "平均时延 18.6 ms" }),
    ).toBeVisible();
    expect(
      screen.getByRole("article", { name: "推理吞吐 125.4 次/s" }),
    ).toBeVisible();
  });

  it("uses Chinese Edge headings without decorative English eyebrows", async () => {
    renderEdgeNode();

    for (const heading of [
      "\u6838\u5fc3\u7b97\u529b\u72b6\u6001",
      "\u63a8\u7406\u4efb\u52a1\u72b6\u6001",
      "\u7cfb\u7edf\u4fe1\u606f",
      "\u8bbe\u5907\u5065\u5eb7\u72b6\u6001",
      "\u8282\u70b9\u544a\u8b66",
      "\u5f53\u524d\u4e1a\u52a1\u4efb\u52a1",
      "\u8d8b\u52bf\u76d1\u63a7",
    ]) {
      expect(
        await screen.findByRole("heading", { name: heading }),
      ).toBeVisible();
    }
    [
      "CORE COMPUTING",
      "AI INFERENCE ENGINE",
      "SYSTEM INFORMATION",
      "DEVICE HEALTH",
      "ACTIVE ALARMS",
      "BUSINESS WORKLOAD",
      "TREND MONITORING · LAST 1 HOUR",
    ].forEach((eyebrow) =>
      expect(screen.queryByText(eyebrow)).not.toBeInTheDocument(),
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "\u67e5\u770b\u5149\u4f0f\u529f\u7387\u9884\u6d4b\u8be6\u60c5",
      }),
    );
    const drawer = screen.getByRole("dialog", {
      name: "\u5149\u4f0f\u529f\u7387\u9884\u6d4b\u4e1a\u52a1\u8be6\u60c5",
    });
    expect(
      within(drawer).getByText("\u5149\u4f0f\u529f\u7387\u9884\u6d4b"),
    ).toBeVisible();
    expect(
      within(drawer).queryByText("BUSINESS WORKLOAD"),
    ).not.toBeInTheDocument();
  });

  it("changes the refresh cadence through the status-bar control", async () => {
    renderEdgeNode();

    const refresh = await screen.findByLabelText("自动刷新周期");
    expect(refresh).toHaveValue("5");
    fireEvent.change(refresh, { target: { value: "30" } });
    expect(refresh).toHaveValue("30");
  });

  it("changes rendered trend semantics for the selected time range without replacing refresh control", async () => {
    await renderLoadedEdgeNode();
    const range = screen.getByRole("combobox", { name: "趋势时间范围" });
    const refresh = screen.getByRole("combobox", { name: "自动刷新周期" });
    expect(refresh).toHaveValue("5");
    fireEvent.change(range, { target: { value: "6h" } });
    expect(
      screen.getByRole("heading", { name: "资源利用率趋势（近6小时）" }),
    ).toBeVisible();
    expect(
      screen.getByRole("img", { name: /资源利用率趋势，近6小时 60 个数据点/ }),
    ).toBeVisible();
    fireEvent.change(range, { target: { value: "24h" } });
    expect(
      screen.getByRole("heading", { name: "资源利用率趋势（近24小时）" }),
    ).toBeVisible();
    expect(
      screen.getByRole("img", { name: /资源利用率趋势，近24小时 60 个数据点/ }),
    ).toBeVisible();
    expect(refresh).toHaveValue("5");
  });

  it("opens model details from a real model-row action", async () => {
    renderEdgeNode();

    fireEvent.click(
      await screen.findByRole("button", { name: /查看 PV-Inspect-v2.1 详情/ }),
    );
    const drawer = screen.getByRole("dialog", {
      name: /PV-Inspect-v2.1 模型详情/,
    });
    expect(drawer).toBeVisible();
    expect(within(drawer).getByText("输入特征")).toBeVisible();
    expect(within(drawer).getByText("推理周期")).toBeVisible();
    expect(within(drawer).getByText("推理时延")).toBeVisible();
    expect(within(drawer).getByText("18.6 ms")).toBeVisible();
    expect(within(drawer).getByText("模型更新时间")).toBeVisible();
    expect(within(drawer).getByText("2026-08-27 08:00")).toBeVisible();
  });

  it("renders the documented model versions and business task progress from services", async () => {
    renderEdgeNode();

    const modelSection = (await screen.findByText("模型部署状态")).closest(
      "section",
    );
    expect(modelSection).not.toBeNull();
    expect(
      within(modelSection as HTMLElement).getByText("PV-Inspect-v2.1"),
    ).toBeVisible();
    expect(
      within(modelSection as HTMLElement).getByText("Inv-Status-v1.4"),
    ).toBeVisible();
    expect(
      within(modelSection as HTMLElement).getByText("PV-PowerPred-v1.2"),
    ).toBeVisible();
    expect(
      within(modelSection as HTMLElement).getByText("LoadPred-v1.1"),
    ).toBeVisible();
    const modelSummary = within(modelSection as HTMLElement).getByLabelText(
      "模型状态汇总",
    );
    expect(within(modelSummary).getByText("已部署 4")).toBeVisible();
    expect(within(modelSummary).getByText("运行中 3")).toBeVisible();
    expect(within(modelSummary).getByText("待更新 1")).toBeVisible();
    expect(within(modelSummary).getByText("已停止 0")).toBeVisible();
    expect(within(modelSummary).getByText("正常运行")).toBeVisible();
    const modelList = modelSection?.querySelector(".edge-model-list");
    expect(modelList).not.toBeNull();
    expect(
      within(modelList as HTMLElement).getAllByText("运行中"),
    ).toHaveLength(3);
    expect(within(modelList as HTMLElement).getByText("待更新")).toBeVisible();
    const businessBand = screen.getByText("当前业务任务").closest("section");
    expect(businessBand).not.toBeNull();
    expect(
      within(businessBand as HTMLElement).getByText("光伏功率预测"),
    ).toBeVisible();
    expect(
      within(businessBand as HTMLElement).getByText("负荷预测"),
    ).toBeVisible();
    expect(
      within(businessBand as HTMLElement).getByText("边缘推理"),
    ).toBeVisible();
    expect(
      within(businessBand as HTMLElement).getByText("协同调控"),
    ).toBeVisible();
    expect(within(businessBand as HTMLElement).getByText("98%")).toBeVisible();
    expect(within(businessBand as HTMLElement).getByText("96%")).toBeVisible();
    expect(within(businessBand as HTMLElement).getByText("99%")).toBeVisible();
  });

  it("renders all ten typed system rows with their exact service values", async () => {
    renderEdgeNode();

    const sidebar = await screen.findByLabelText("节点系统状态");
    expect(
      sidebar.querySelectorAll(".edge-system-panel dl > div"),
    ).toHaveLength(10);
    const expectedRows = [
      ["系统名称", "lv-dian-edge-node-01"],
      ["发行版本", "Ubuntu Core 24"],
      ["内核版本", "5.10.0-atlas aarch64"],
      ["运行时长", "0天 00:29:08"],
      ["进程数量", "327"],
      ["IP地址", "192.168.1.10 · 10.10.8.22"],
      ["网络质量", "优 98%"],
      ["设备编号", "ATLAS200IA2-EDGE-001"],
      ["软件版本", "GreenHub Edge 2.6.1"],
      ["模型更新时间", "2026-08-27 08:00"],
    ] as const;
    expectedRows.forEach(([label, value]) => {
      expect(within(sidebar).getByText(label)).toBeVisible();
      expect(within(sidebar).getByText(value)).toBeVisible();
    });
  });

  it("shows the four typed business cards with task count, completion and status fields", async () => {
    renderEdgeNode();

    const expectedCards = [
      ["光伏功率预测", 2, 98, "运行中"],
      ["负荷预测", 1, 96, "运行中"],
      ["边缘推理", 6, 99, "运行中"],
      ["协同调控", 0, 0, "待机中"],
    ] as const;

    await screen.findByText("当前业务任务");
    expectedCards.forEach(([name, count, completion, status]) => {
      const card = screen.getByRole("article", { name: `${name}业务任务` });
      expect(within(card).getByText(`任务数 ${count}`)).toBeVisible();
      expect(within(card).getByText("完成率")).toBeVisible();
      expect(within(card).getByText(`${completion}%`)).toBeVisible();
      expect(within(card).getByText(status)).toBeVisible();
      const detailsButton = within(card).getByRole("button", {
        name: `查看${name}详情`,
      });
      expect(detailsButton).toBeVisible();
      expect(within(detailsButton).getByText("详情 ›")).toBeVisible();
    });

    fireEvent.click(screen.getByRole("button", { name: "查看协同调控详情" }));
    const drawer = screen.getByRole("dialog", { name: "协同调控业务详情" });
    expect(within(drawer).getByText("待机中")).toBeVisible();
    expect(within(drawer).getByText("等待下一轮协同调度窗口。")).toBeVisible();
    expect(within(drawer).getByText("任务数")).toBeVisible();
    expect(within(drawer).getByText("0 项")).toBeVisible();
    expect(within(drawer).getByText("完成进度")).toBeVisible();
    expect(within(drawer).getByText("0%")).toBeVisible();
    expect(within(drawer).getByText("更新时间")).toBeVisible();
    expect(within(drawer).getByText("2026-08-27 08:00")).toBeVisible();
  });

  it("renders the complete inference table columns in the primary content area", async () => {
    renderEdgeNode();

    const queue = await screen.findByRole("table", { name: "推理任务队列" });
    expect(
      within(queue)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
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
      within(queue).getByRole("row", {
        name: /光伏缺陷识别.*高.*运行中.*08:42.*99.1%.*查看详情/,
      }),
    ).toBeVisible();
    expect(
      within(queue).getByRole("row", {
        name: /储能策略优化.*中.*排队中.*02:15.*94.6%.*查看详情/,
      }),
    ).toBeVisible();
  });

  it("shows the exact five typed health dimensions in the health drawer", async () => {
    renderEdgeNode();

    fireEvent.click(
      await screen.findByRole("button", { name: /查看设备健康明细/ }),
    );
    const drawer = screen.getByRole("dialog", { name: "设备健康详情" });
    ["温度", "存储", "网络", "任务失败率", "设备在线率"].forEach(
      (dimension) => {
        expect(within(drawer).getByText(dimension)).toBeVisible();
      },
    );
  });

  it("displays Mbps runtime semantics from the shared edge service", async () => {
    renderEdgeNode();

    expect(
      await screen.findByText("上行 98 Mbps / 下行 156 Mbps"),
    ).toBeVisible();
  });

  it("provides accessible summaries for all four trend surfaces", async () => {
    renderEdgeNode();

    expect(
      await screen.findByRole("img", { name: /资源利用率趋势/ }),
    ).toBeVisible();
    expect(screen.getByRole("img", { name: /推理时延趋势/ })).toBeVisible();
    expect(screen.getByRole("img", { name: /推理吞吐量趋势/ })).toBeVisible();
    expect(screen.getByRole("img", { name: /节点在线状态/ })).toBeVisible();
  });

  it("samples top metrics every two seconds and appends trends only after five seconds", async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(1);
    await renderLoadedEdgeNode();

    const cpuGauge = screen.getByRole("article", { name: /CPU利用率 31\.5%/ });
    expect(within(cpuGauge).getByText("31.5%")).toBeVisible();
    expect(
      screen.getByRole("img", { name: /资源利用率趋势，近1小时 60 个数据点/ }),
    ).toBeVisible();

    act(() => vi.advanceTimersByTime(2_000));

    expect(within(cpuGauge).getByText("33.5%")).toBeVisible();
    expect(
      screen.getByRole("img", { name: /资源利用率趋势，近1小时 60 个数据点/ }),
    ).toBeVisible();

    act(() => vi.advanceTimersByTime(2_999));
    expect(
      screen.getByRole("img", { name: /资源利用率趋势，近1小时 60 个数据点/ }),
    ).toBeVisible();

    act(() => vi.advanceTimersByTime(1));
    expect(
      screen.getByRole("img", { name: /资源利用率趋势，近1小时 61 个数据点/ }),
    ).toBeVisible();
  });

  it("registers and cleans up independent metric and trend intervals", async () => {
    vi.useFakeTimers();
    const setIntervalSpy = vi.spyOn(window, "setInterval");
    const clearIntervalSpy = vi.spyOn(window, "clearInterval");
    const view = await renderLoadedEdgeNode();

    const metricCall = setIntervalSpy.mock.calls.findIndex(
      ([, milliseconds]) => milliseconds === 2_000,
    );
    const trendCall = setIntervalSpy.mock.calls.findIndex(
      ([, milliseconds]) => milliseconds === 5_000,
    );
    expect(metricCall).toBeGreaterThanOrEqual(0);
    expect(trendCall).toBeGreaterThanOrEqual(0);
    const metricTimer = setIntervalSpy.mock.results[metricCall]?.value;
    const trendTimer = setIntervalSpy.mock.results[trendCall]?.value;

    view.unmount();

    expect(clearIntervalSpy).toHaveBeenCalledWith(metricTimer);
    expect(clearIntervalSpy).toHaveBeenCalledWith(trendTimer);
  });
});
