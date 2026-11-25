import { MemoryRouter } from "react-router-dom";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { useDashboardStore } from "./store";

vi.mock("echarts-for-react", () => ({
  default: () => <div data-testid="echarts-surface" />,
}));

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  Object.defineProperty(document, "fullscreenElement", {
    configurable: true,
    value: null,
  });
  Object.defineProperty(document, "exitFullscreen", {
    configurable: true,
    value: undefined,
  });
  Object.defineProperty(document.documentElement, "requestFullscreen", {
    configurable: true,
    value: undefined,
  });
  const requestSequence = useDashboardStore.getState().requestSequence + 1;
  useDashboardStore.setState({
    siteId: "enterprise-park",
    summary: undefined,
    topology: [],
    refreshSeconds: 10,
    drawer: { open: false },
    demoDispatches: [],
    loading: false,
    error: undefined,
    requestSequence,
  });
});

afterEach(() => vi.restoreAllMocks());

async function findApplicationPageHeading(name: string) {
  const pageHeader = await waitFor(() => {
    const element = document.querySelector<HTMLElement>(".app-header");
    expect(element).not.toBeNull();
    return element!;
  });
  return within(pageHeader).findByRole("heading", { name, level: 1 });
}

describe("application routing and global controls", () => {
  it("boots into the enterprise light visual system", async () => {
    render(
      <MemoryRouter initialEntries={["/overview"]}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByText("系统运行概览");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(document.querySelector(".dashboard-panel")).toBeTruthy();
  });

  it("renders the white admin shell and its complete Chinese sidebar on every route", async () => {
    render(
      <MemoryRouter initialEntries={["/edge-nodes/edge-01"]}>
        <App />
      </MemoryRouter>,
    );

    const navigation = await screen.findByRole("navigation", {
      name: "主导航",
    });
    [
      "综合能源总览",
      "运行监控",
      "智能调控",
      "设备管理",
      "数据分析",
      "告警管理",
      "系统设置",
    ].forEach((label) =>
      expect(
        within(navigation).getByRole("link", { name: label }),
      ).toBeVisible(),
    );
    expect(screen.getByRole("button", { name: "收起菜单" })).toBeVisible();
    expect(document.querySelector(".app-layout")).not.toBeNull();
  });

  it("uses a horizontal overview shell only on the overview route", async () => {
    render(
      <MemoryRouter initialEntries={["/overview"]}>
        <App />
      </MemoryRouter>,
    );

    const overviewNavigation = await screen.findByRole("navigation", {
      name: "总览主导航",
    });
    [
      "首页",
      "运行监控",
      "智能调控",
      "设备管理",
      "数据分析",
      "告警管理",
      "系统设置",
    ].forEach((label) =>
      expect(
        within(overviewNavigation).getByRole("link", { name: label }),
      ).toBeVisible(),
    );
    expect(
      within(overviewNavigation).getByRole("link", { name: "首页" }),
    ).toHaveAttribute("aria-current", "page");
    expect(document.querySelector(".app-layout")).toHaveClass(
      "app-layout--overview-wide",
    );
    expect(document.querySelector(".app-sidebar")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "综合能源总览" }),
    ).not.toBeInTheDocument();
    expect(await screen.findByLabelText("场站切换")).toBeVisible();
    expect(screen.getByRole("button", { name: "打开通知" })).toBeVisible();
    expect(screen.getByRole("button", { name: "进入全屏" })).toBeVisible();
    expect(screen.getByRole("button", { name: "用户菜单" })).toBeVisible();
  });

  it("keeps the sidebar shell on non-overview routes", async () => {
    render(
      <MemoryRouter initialEntries={["/operation"]}>
        <App />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole("navigation", { name: "主导航" }),
    ).toBeVisible();
    expect(document.querySelector(".app-sidebar")).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "总览主导航" }),
    ).not.toBeInTheDocument();
  });

  it("collapses and expands the desktop sidebar without changing the route", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/operation"]}>
        <App />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "收起菜单" }));
    expect(document.querySelector(".app-layout")).toHaveClass(
      "is-sidebar-collapsed",
    );
    await user.click(screen.getByRole("button", { name: "展开菜单" }));
    expect(document.querySelector(".app-layout")).not.toHaveClass(
      "is-sidebar-collapsed",
    );
  });

  it("closes the mobile sidebar with Escape and restores focus to its menu trigger", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/operation"]}>
        <App />
      </MemoryRouter>,
    );

    const trigger = await screen.findByRole("button", { name: "打开菜单" });
    expect(trigger).toHaveAttribute("aria-controls", "app-sidebar");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const closeButton = screen.getByRole("button", { name: "关闭菜单" });
    await waitFor(() => expect(closeButton).toHaveFocus());

    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("redirects the root route to the complete overview", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText("系统运行概览")).toBeVisible();
  });

  it("keeps all documented navigation destinations usable", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/overview"]}>
        <App />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("link", { name: "运行监控" }));
    expect(await findApplicationPageHeading("运行监控")).toBeVisible();

    await user.click(screen.getByRole("link", { name: "设备管理" }));
    expect(await findApplicationPageHeading("设备管理")).toBeVisible();

    await user.click(screen.getByRole("link", { name: "系统设置" }));
    expect(await findApplicationPageHeading("系统设置")).toBeVisible();
  });

  it("switches product tiers through the global site control", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/overview"]}>
        <App />
      </MemoryRouter>,
    );

    const switcher = await screen.findByLabelText("场站切换");
    await user.selectOptions(switcher, "lite-farm");
    expect(switcher).toHaveValue("lite-farm");
    expect(await screen.findByText(/Lite/)).toBeVisible();
  });

  it("opens notifications from a real header button", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/overview"]}>
        <App />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "打开通知" }));
    expect(screen.getByRole("dialog", { name: "通知中心" })).toBeVisible();
  });

  it("tracks Fullscreen API state with matching enter and exit actions", async () => {
    const user = userEvent.setup();
    let fullscreenElement: Element | null = null;
    Object.defineProperty(document, "fullscreenElement", {
      configurable: true,
      get: () => fullscreenElement,
    });
    const requestFullscreen = vi.fn().mockImplementation(async () => {
      fullscreenElement = document.documentElement;
      document.dispatchEvent(new Event("fullscreenchange"));
    });
    const exitFullscreen = vi.fn().mockImplementation(async () => {
      fullscreenElement = null;
      document.dispatchEvent(new Event("fullscreenchange"));
    });
    Object.defineProperty(document.documentElement, "requestFullscreen", {
      configurable: true,
      value: requestFullscreen,
    });
    Object.defineProperty(document, "exitFullscreen", {
      configurable: true,
      value: exitFullscreen,
    });
    render(
      <MemoryRouter initialEntries={["/overview"]}>
        <App />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "进入全屏" }));
    expect(requestFullscreen).toHaveBeenCalledTimes(1);
    await user.click(await screen.findByRole("button", { name: "退出全屏" }));
    expect(exitFullscreen).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByRole("button", { name: "进入全屏" }),
    ).toBeVisible();
  });

  it("uses the exact product brand in the shared shell", async () => {
    render(
      <MemoryRouter initialEntries={["/operation"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText("绿电芯枢")).toBeVisible();
    expect(screen.queryByText("绿能协同调度中心")).not.toBeInTheDocument();
  });
});

describe.each([
  ["/operation", "运行监控", "设备运行列表"],
  ["/dispatch", "智能调控", "策略任务列表"],
  ["/devices", "设备管理", "设备状态筛选"],
  ["/analytics", "数据分析", "能源数据分析"],
  ["/alarms", "告警管理", "告警级别筛选"],
  ["/settings", "系统设置", "刷新周期设置"],
] as const)("%s auxiliary route", (path, heading, landmark) => {
  it("renders documented non-empty interactive content", async () => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    );

    expect(await findApplicationPageHeading(heading)).toBeVisible();
    expect(screen.getByText(landmark)).toBeVisible();
    expect(document.querySelector(".app-sidebar")).not.toBeNull();
    expect(document.querySelector(".auxiliary-page")).not.toBeNull();
    expect(screen.getByRole("navigation", { name: "主导航" })).toBeVisible();
  });
});

describe("auxiliary page interactions", () => {
  it("filters devices and opens a real details drawer", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/devices"]}>
        <App />
      </MemoryRouter>,
    );

    await user.selectOptions(
      await screen.findByLabelText("场站切换"),
      "enterprise-park",
    );
    await user.selectOptions(
      await screen.findByLabelText("设备状态筛选"),
      "warning",
    );
    expect(await screen.findByText("智慧负荷中心")).toBeVisible();
    expect(screen.queryByText("光伏阵列 A")).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "查看智慧负荷中心详情" }),
    );
    expect(
      await screen.findByRole("dialog", { name: "设备详情" }),
    ).toBeVisible();
  });

  it("shows the demo disclaimer before a strategy can be simulated", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/dispatch"]}>
        <App />
      </MemoryRouter>,
    );

    await user.click(
      (await screen.findAllByRole("button", { name: "模拟执行" }))[0]!,
    );
    expect(
      screen.getByRole("alertdialog", { name: "确认模拟策略" }),
    ).toHaveTextContent("演示模式：未连接真实设备");
  });

  it("shows a complete strategy confirmation and appends an auditable demo log entry", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/dispatch"]}>
        <App />
      </MemoryRouter>,
    );

    await user.click(
      (await screen.findAllByRole("button", { name: "模拟执行" }))[0]!,
    );
    const confirmation = screen.getByRole("alertdialog", {
      name: "确认模拟策略",
    });
    expect(confirmation).toHaveTextContent("储能电池");
    expect(confirmation).toHaveTextContent("目标 SOC 82%");
    expect(confirmation).toHaveTextContent("按预测负荷执行充放电计划");
    expect(confirmation).toHaveTextContent("30 分钟");
    expect(confirmation).toHaveTextContent("演示模式：未连接真实设备");
    await user.click(
      within(confirmation).getByRole("button", { name: "确认模拟执行" }),
    );

    const log = await screen.findByRole(
      "list",
      { name: "本地模拟操作日志" },
      { timeout: 2_000 },
    );
    expect(log).toHaveTextContent("储能电池");
    expect(log).toHaveTextContent("按预测负荷执行充放电计划");
    expect(log).toHaveTextContent("30 分钟");
    expect(log).toHaveTextContent("DEMO · 未连接真实设备");
    expect(within(log).getByText(/\d{4}\//)).toBeVisible();
  });

  it("shows complete drawer confirmation and exposes its record in the dispatch log", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/overview"]}>
        <App />
      </MemoryRouter>,
    );

    await user.click(
      await screen.findByRole("button", { name: "查看储能电池详情" }),
    );
    const drawer = screen.getByRole("dialog", { name: "储能电池详情" });
    await user.selectOptions(
      within(drawer).getByLabelText("调度策略"),
      "光伏消纳优先",
    );
    await user.selectOptions(within(drawer).getByLabelText("有效时长"), "60");
    await user.click(
      within(drawer).getByRole("button", { name: "模拟下发策略" }),
    );
    const confirmation = screen.getByRole("alertdialog", {
      name: "确认模拟下发",
    });
    expect(confirmation).toHaveTextContent("储能电池");
    expect(confirmation).toHaveTextContent("光伏消纳优先");
    expect(confirmation).toHaveTextContent("60 分钟");
    expect(confirmation).toHaveTextContent("未连接真实设备");
    await user.click(
      within(confirmation).getByRole("button", { name: "确认模拟" }),
    );
    expect(
      await within(drawer).findByRole("status", undefined, { timeout: 2_000 }),
    ).toHaveTextContent("光伏消纳优先 · 60 分钟");

    await user.click(screen.getByRole("link", { name: "智能调控" }));
    const log = await screen.findByRole("list", { name: "本地模拟操作日志" });
    expect(log).toHaveTextContent("储能电池");
    expect(log).toHaveTextContent("光伏消纳优先");
    expect(log).toHaveTextContent("60 分钟");
    expect(log).toHaveTextContent("DEMO · 未连接真实设备");
  });

  it("keeps list semantics on wrappers while device actions remain buttons", async () => {
    render(
      <MemoryRouter initialEntries={["/operation"]}>
        <App />
      </MemoryRouter>,
    );

    const list = await screen.findByRole("list", { name: "设备运行列表" });
    const items = await within(list).findAllByRole("listitem");
    expect(items.length).toBeGreaterThan(0);
    items.forEach((item) =>
      expect(within(item).getByRole("button")).toBeVisible(),
    );
  });

  it("acknowledges an alarm as local demo state without claiming a real operation", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/alarms"]}>
        <App />
      </MemoryRouter>,
    );

    await user.selectOptions(
      await screen.findByLabelText("告警级别筛选"),
      "warning",
    );
    await user.click(
      await screen.findByRole("button", { name: "查看逆变器 B告警详情" }),
    );
    await user.click(screen.getByRole("button", { name: "本地确认告警" }));
    expect(screen.getByRole("status")).toHaveTextContent("已确认（本地演示）");
  });

  it("persists settings locally and labels the result as a demo configuration", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/settings"]}>
        <App />
      </MemoryRouter>,
    );

    await user.selectOptions(
      await screen.findByLabelText("刷新周期设置"),
      "30",
    );
    await user.click(screen.getByRole("button", { name: "保存本地设置" }));
    expect(screen.getByRole("status")).toHaveTextContent("仅保存在此浏览器");
    expect(localStorage.getItem("green-energy-dashboard-settings")).toContain(
      '"refreshSeconds":30',
    );
  });

  it("restores saved preferences into global state, theme and live polling after remount", async () => {
    const user = userEvent.setup();
    const firstView = render(
      <MemoryRouter initialEntries={["/settings"]}>
        <App />
      </MemoryRouter>,
    );
    await user.selectOptions(
      await screen.findByLabelText("默认场站"),
      "pro-campus",
    );
    await user.selectOptions(screen.getByLabelText("刷新周期设置"), "30");
    await user.click(screen.getByRole("radio", { name: "高对比浅色" }));
    await user.click(screen.getByRole("button", { name: "保存本地设置" }));
    await waitFor(() =>
      expect(screen.getByLabelText("场站切换")).toHaveValue("pro-campus"),
    );
    firstView.unmount();

    useDashboardStore.setState({
      siteId: "enterprise-park",
      refreshSeconds: 10,
      topology: [],
      summary: undefined,
    });
    document.documentElement.removeAttribute("data-theme");
    const setIntervalSpy = vi.spyOn(window, "setInterval");
    render(
      <MemoryRouter initialEntries={["/operation"]}>
        <App />
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByLabelText("场站切换")).toHaveValue("pro-campus"),
    );
    expect(document.documentElement).toHaveAttribute("data-theme", "contrast");
    expect(await screen.findByText("每 30 秒更新")).toBeVisible();
    await waitFor(() =>
      expect(
        setIntervalSpy.mock.calls.some(([, delay]) => delay === 30_000),
      ).toBe(true),
    );
  });
});

describe("route compatibility and recovery", () => {
  it.each([
    ["/analytics/generation", "发电分析"],
    ["/analytics/power", "功率与负荷"],
    ["/analytics/revenue", "收益分析"],
  ] as const)(
    "opens %s with the requested analytics tab",
    async (path, selectedTab) => {
      render(
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>,
      );

      expect(
        await screen.findByRole("tab", { name: selectedTab, selected: true }),
      ).toBeVisible();
    },
  );

  it("keeps a clear return path on the dedicated edge node shell", async () => {
    render(
      <MemoryRouter initialEntries={["/edge-nodes/edge-01"]}>
        <App />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole("link", { name: "返回综合能源总览" }),
    ).toHaveAttribute("href", "/overview");
  });

  it("renders a useful recovery action for unknown routes", async () => {
    render(
      <MemoryRouter initialEntries={["/missing-page"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await findApplicationPageHeading("页面未找到")).toBeVisible();
    expect(screen.getByRole("link", { name: "返回首页" })).toHaveAttribute(
      "href",
      "/overview",
    );
  });
});
