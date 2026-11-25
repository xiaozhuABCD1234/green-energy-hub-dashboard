import { expect, test, type Locator, type Page } from "@playwright/test";

const corePages = [
  {
    name: "overview",
    path: "/overview",
    landmark: "系统运行概览",
    gridSelector: ".overview-layout",
    cardSelector: ".overview-panel, .overview-dispatch-row",
    widgetTitleSelector: ".overview-widget-title",
  },
  {
    name: "edge-node",
    path: "/edge-nodes/edge-01",
    landmark: "核心算力状态",
    gridSelector: ".edge-content-grid",
    cardSelector:
      ".edge-resource-panel, .edge-inference-panel, .edge-sidebar > .edge-panel, .edge-business-band, .edge-trend-region",
    widgetTitleSelector:
      ".edge-panel__header h2, .edge-business-band h2, .edge-trend-region h2, .edge-task-section h3, .edge-model-section h3",
  },
] as const;

const auxiliaryPages = [
  { path: "/operation", landmark: "设备运行列表" },
  { path: "/dispatch", landmark: "策略任务列表" },
  { path: "/devices", landmark: "设备台账" },
  { path: "/analytics", landmark: "能源数据分析" },
  { path: "/alarms", landmark: "告警事件" },
  { path: "/settings", landmark: "工作台偏好" },
] as const;

async function openDashboard(page: Page, path: string, landmark: string) {
  await page.goto(path, { waitUntil: "networkidle" });
  await expect(page.getByText(landmark, { exact: true }).first()).toBeVisible();
  await page.evaluate(async () => document.fonts.ready);
}

async function expectNoDocumentHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  expect(dimensions.documentWidth).toBeLessThanOrEqual(
    dimensions.viewportWidth + 1,
  );
}

async function expectNoMaterialIntersections(page: Page, selector: string) {
  const intersections = await page.locator(selector).evaluateAll((elements) => {
    const boxes = elements
      .map((element) => {
        const box = element.getBoundingClientRect();
        return {
          name: element.className,
          left: box.left,
          right: box.right,
          top: box.top,
          bottom: box.bottom,
        };
      })
      .filter((box) => box.right - box.left > 1 && box.bottom - box.top > 1);

    return boxes.flatMap((first, firstIndex) =>
      boxes.slice(firstIndex + 1).flatMap((second) => {
        const overlapWidth =
          Math.min(first.right, second.right) -
          Math.max(first.left, second.left);
        const overlapHeight =
          Math.min(first.bottom, second.bottom) -
          Math.max(first.top, second.top);
        return overlapWidth > 1 && overlapHeight > 1
          ? [`${first.name} intersects ${second.name}`]
          : [];
      }),
    );
  });
  expect(intersections).toEqual([]);
}

async function expectWithinViewport(
  locator: Locator,
  viewportWidth: number,
  viewportHeight: number,
) {
  const bounds = await locator.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds?.x ?? -Infinity).toBeGreaterThanOrEqual(-1);
  expect(bounds?.y ?? -Infinity).toBeGreaterThanOrEqual(-1);
  expect(
    (bounds?.x ?? Infinity) + (bounds?.width ?? Infinity),
  ).toBeLessThanOrEqual(viewportWidth + 1);
  expect(
    (bounds?.y ?? Infinity) + (bounds?.height ?? Infinity),
  ).toBeLessThanOrEqual(viewportHeight + 1);
}

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 1600, height: 900 },
  { width: 1366, height: 768 },
] as const) {
  for (const dashboard of corePages) {
    test(`${dashboard.name} uses the scrollable white dashboard contract at ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await openDashboard(page, dashboard.path, dashboard.landmark);

      const theme = await page.evaluate(() => ({
        bodyBackground: getComputedStyle(document.body).backgroundColor,
        panelBackground: getComputedStyle(
          document.querySelector(".dashboard-panel, .edge-panel")!,
        ).backgroundColor,
        minBodyFont: Number.parseFloat(
          getComputedStyle(document.body).fontSize,
        ),
        brand: getComputedStyle(
          document.querySelector(
            ".app-sidebar__brand-mark, .overview-top-header__brand-mark",
          )!,
        ).backgroundColor,
        activeNav: document.querySelector(
          ".app-sidebar__navigation a.is-active, .overview-top-header__navigation a.is-active",
        )
          ? getComputedStyle(
              document.querySelector(
                ".app-sidebar__navigation a.is-active, .overview-top-header__navigation a.is-active",
              )!,
            ).color
          : null,
        activeSurface: document.querySelector(
          ".app-sidebar__navigation a.is-active, .overview-top-header__navigation a.is-active",
        )
          ? getComputedStyle(
              document.querySelector(
                ".app-sidebar__navigation a.is-active, .overview-top-header__navigation a.is-active",
              )!,
            ).backgroundColor
          : null,
        font: getComputedStyle(document.body).fontFamily,
        panelRadius: Number.parseFloat(
          getComputedStyle(
            document.querySelector(".dashboard-panel, .edge-panel")!,
          ).borderRadius,
        ),
      }));
      expect(theme.bodyBackground).toBe("rgb(243, 245, 242)");
      expect(theme.panelBackground).toBe("rgb(255, 255, 255)");
      expect(theme.minBodyFont).toBeGreaterThanOrEqual(13);
      expect(theme.brand).toBe("rgb(22, 122, 82)");
      if (dashboard.name === "overview") {
        expect(theme.activeNav).toBe("rgb(19, 108, 75)");
        expect(theme.activeSurface).toBe("rgba(0, 0, 0, 0)");
      }
      expect(theme.font).toBe(
        'Inter, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
      );
      expect(theme.panelRadius).toBeGreaterThanOrEqual(14);
      expect(theme.panelRadius).toBeLessThanOrEqual(16);
      if (dashboard.name === "overview") {
        const supportSelectors = [
          ".app-header__notification-count",
          ".app-header__user",
          ".energy-topology__environment span",
          ".campus-device__copy strong",
          ".campus-device__status",
          ".topology-campus__flow-status span",
          ".energy-topology__grid-live",
          ".energy-topology__edge-link",
          ".overview-alarm-row__status",
          ".overview-alarm-row time",
          ".dispatch-step p",
          ".dispatch-overview__values p",
          ".dispatch-overview__flow li.is-current i span",
        ];
        const support = await page.evaluate(
          (selectors) =>
            selectors.map((selector) => {
              const nodes = [
                ...document.querySelectorAll<HTMLElement>(selector),
              ].filter((node) => node.getClientRects().length > 0);
              return {
                selector,
                count: nodes.length,
                sizes: nodes.map((node) =>
                  Number.parseFloat(getComputedStyle(node).fontSize),
                ),
              };
            }),
          supportSelectors,
        );
        for (const result of support) {
          expect(result.count, result.selector).toBeGreaterThan(0);
          expect(
            Math.min(...result.sizes),
            result.selector,
          ).toBeGreaterThanOrEqual(12);
        }
      }
      await expect(page.locator(".app-sidebar")).toHaveCount(
        dashboard.name === "overview" ? 0 : 1,
      );
      await expect(page.locator(".overview-top-header")).toHaveCount(
        dashboard.name === "overview" ? 1 : 0,
      );
      await expect(
        page.locator('[class*="glow"], [class*="hud"], .tech-corner'),
      ).toHaveCount(0);
      await expectNoDocumentHorizontalOverflow(page);

      if (viewport.width === 1366) {
        const typography = await page.evaluate(
          ({ widgetTitleSelector }) => {
            const fontSizes = (selector: string) =>
              [...document.querySelectorAll<HTMLElement>(selector)]
                .filter((element) => element.getClientRects().length > 0)
                .map((element) =>
                  Number.parseFloat(getComputedStyle(element).fontSize),
                );
            return {
              pageTitle: fontSizes(".page-header__title-line h1")[0] ?? 0,
              widgetTitles: fontSizes(widgetTitleSelector),
              tableCells: fontSizes("main table th, main table td"),
            };
          },
          { widgetTitleSelector: dashboard.widgetTitleSelector },
        );
        expect(typography.pageTitle).toBe(
          dashboard.name === "overview" ? 0 : 28,
        );
        expect(typography.widgetTitles.length).toBeGreaterThan(0);
        expect(Math.min(...typography.widgetTitles)).toBeGreaterThanOrEqual(14);
        if (typography.tableCells.length > 0) {
          expect(Math.min(...typography.tableCells)).toBeGreaterThanOrEqual(12);
        }
        await expectNoMaterialIntersections(page, dashboard.cardSelector);

        if (dashboard.name === "overview") {
          const clippedTopologyNodes = await page
            .locator(".topology-campus")
            .evaluate((viewport) => {
              const viewportBounds = viewport.getBoundingClientRect();
              const visibleLeft = viewportBounds.left;
              const visibleRight = visibleLeft + viewport.clientWidth;
              return [
                ...viewport.querySelectorAll<HTMLElement>(".campus-device"),
              ].flatMap((node) => {
                const bounds = node.getBoundingClientRect();
                return bounds.left < visibleLeft - 1 ||
                  bounds.right > visibleRight + 1
                  ? [
                      {
                        className: node.className,
                        left: bounds.left,
                        right: bounds.right,
                        visibleLeft,
                        visibleRight,
                      },
                    ]
                  : [];
              });
            });
          expect(clippedTopologyNodes).toEqual([]);
        }

        if (dashboard.name === "edge-node") {
          const supportPanelGaps = await page.evaluate(() => {
            const panels = [
              ...document.querySelectorAll<HTMLElement>(
                ".edge-sidebar > .edge-panel",
              ),
            ].map((panel) => ({
              className: panel.className,
              bounds: panel.getBoundingClientRect(),
            }));
            const businessTop = document
              .querySelector<HTMLElement>(".edge-business-band")!
              .getBoundingClientRect().top;
            return panels.map((panel) => {
              const nextPanelTops = panels
                .filter(
                  (candidate) =>
                    candidate.bounds.top >= panel.bounds.bottom - 1,
                )
                .map((candidate) => candidate.bounds.top);
              const nextContentTop = Math.min(businessTop, ...nextPanelTops);
              return {
                className: panel.className,
                gapToNextContent: nextContentTop - panel.bounds.bottom,
              };
            });
          });
          expect(
            Math.max(
              ...supportPanelGaps.map(
                ({ gapToNextContent }) => gapToNextContent,
              ),
            ),
          ).toBeLessThanOrEqual(80);
        }
      }

      if (dashboard.name === "overview" && viewport.width >= 1600) {
        const columns = await page
          .locator(".overview-layout")
          .evaluate((layout) => {
            const container = layout.getBoundingClientRect();
            const read = (selector: string) =>
              layout
                .querySelector<HTMLElement>(selector)!
                .getBoundingClientRect().width / container.width;
            return {
              left: read(".overview-left-column"),
              center: read(".overview-center-column"),
              right: read(".overview-right-column"),
            };
          });
        expect(columns.left).toBeGreaterThan(0.2);
        expect(columns.left).toBeLessThan(0.25);
        expect(columns.center).toBeGreaterThan(0.49);
        expect(columns.center).toBeLessThan(0.56);
        expect(columns.right).toBeGreaterThan(0.2);
        expect(columns.right).toBeLessThan(0.25);
        if (viewport.width === 1920) {
          await expectWithinViewport(
            page.locator(".overview-dispatch-row"),
            viewport.width,
            viewport.height,
          );
          const columnBottoms = await page
            .locator(".overview-layout")
            .evaluate((layout) => {
              const bottom = (selector: string) =>
                layout
                  .querySelector<HTMLElement>(selector)!
                  .getBoundingClientRect().bottom;
              return {
                left: bottom(".overview-left-column"),
                center: bottom(".overview-center-column"),
              };
            });
          expect(
            Math.abs(columnBottoms.left - columnBottoms.center),
          ).toBeLessThanOrEqual(2);
        }
      }
    });
  }
}

for (const dashboard of corePages.filter(({ name }) => name !== "overview")) {
  test(`${dashboard.name} mobile menu closes without leaving offscreen controls focusable`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 900, height: 900 });
    await openDashboard(page, dashboard.path, dashboard.landmark);

    const menuButton = page.getByRole("button", { name: "打开菜单" });
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    const mobileBackdrop = page.getByRole("button", { name: "菜单遮罩" });
    await expect(mobileBackdrop).toBeVisible();

    const sidebar = page.locator(".app-sidebar");
    await expect
      .poll(async () => (await sidebar.boundingBox())?.x ?? -Infinity)
      .toBeGreaterThanOrEqual(0);
    const openBounds = await sidebar.boundingBox();
    expect(openBounds).not.toBeNull();
    expect(openBounds?.x ?? -1).toBeGreaterThanOrEqual(0);
    await page.getByRole("button", { name: "关闭菜单" }).click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await expect
      .poll(async () => {
        const bounds = await sidebar.boundingBox();
        return (bounds?.x ?? 0) + (bounds?.width ?? 0);
      })
      .toBeLessThanOrEqual(1);
    const closedBounds = await sidebar.boundingBox();
    expect(closedBounds).not.toBeNull();
    expect(
      (closedBounds?.x ?? 0) + (closedBounds?.width ?? 0),
    ).toBeLessThanOrEqual(1);
    const closedControlsRejectFocus = await sidebar
      .locator("a, button")
      .evaluateAll((controls) =>
        controls.every((control) => {
          (control as HTMLElement).focus();
          return document.activeElement !== control;
        }),
      );
    expect(closedControlsRejectFocus).toBe(true);

    await menuButton.click();
    await mobileBackdrop.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(menuButton).toBeFocused();

    const columnCount = await page
      .locator(dashboard.gridSelector)
      .evaluate(
        (element) =>
          getComputedStyle(element)
            .gridTemplateColumns.trim()
            .split(/\s+/)
            .filter(Boolean).length,
      );
    expect(columnCount).toBe(1);
    await expectNoDocumentHorizontalOverflow(page);
  });
}

test("overview uses a single-column local-scroll layout on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 366, height: 768 });
  await openDashboard(page, "/overview", "系统运行概览");
  await expect(page.locator(".app-sidebar")).toHaveCount(0);
  await expect(
    page.getByRole("navigation", { name: "总览主导航" }),
  ).toBeVisible();
  const columnCount = await page
    .locator(".overview-layout")
    .evaluate(
      (element) =>
        getComputedStyle(element)
          .gridTemplateColumns.trim()
          .split(/\s+/)
          .filter(Boolean).length,
    );
  expect(columnCount).toBe(1);
  const topologyOverflow = await page
    .locator(".energy-topology")
    .evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
  expect(topologyOverflow.scrollWidth).toBeGreaterThan(
    topologyOverflow.clientWidth,
  );
  await expectNoDocumentHorizontalOverflow(page);
});

test("auxiliary routes keep overflow local and header popovers usable at 366x768", async ({
  page,
}) => {
  await page.setViewportSize({ width: 366, height: 768 });

  for (const auxiliary of auxiliaryPages) {
    await page.goto(auxiliary.path);
    await expect(
      page.getByRole("heading", { name: auxiliary.landmark, exact: true }),
    ).toBeVisible();
    await expectNoDocumentHorizontalOverflow(page);
  }

  await page.goto("/devices");
  const table = page.getByRole("table", { name: "设备台账" });
  await expect(table).toBeVisible();
  const localTableOverflow = await page
    .locator(".data-table-wrap")
    .evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
  expect(localTableOverflow.scrollWidth).toBeGreaterThan(
    localTableOverflow.clientWidth,
  );

  await page.goto("/operation");
  const bellButton = page.getByRole("button", { name: "打开通知" });
  const notificationBadge = bellButton.locator(
    ".app-header__notification-count",
  );
  const [bellBounds, badgeBounds] = await Promise.all([
    bellButton.boundingBox(),
    notificationBadge.boundingBox(),
  ]);
  expect(bellBounds).not.toBeNull();
  expect(badgeBounds).not.toBeNull();
  expect((badgeBounds?.x ?? 0) + (badgeBounds?.width ?? 0) / 2).toBeGreaterThan(
    (bellBounds?.x ?? 0) + (bellBounds?.width ?? 0) / 2,
  );
  expect(
    (badgeBounds?.x ?? Infinity) + (badgeBounds?.width ?? Infinity) / 2,
  ).toBeLessThanOrEqual((bellBounds?.x ?? 0) + (bellBounds?.width ?? 0) + 4);
  expect(
    (badgeBounds?.y ?? 0) + (badgeBounds?.height ?? 0) / 2,
  ).toBeLessThanOrEqual((bellBounds?.y ?? 0) + (bellBounds?.height ?? 0) / 2);

  await bellButton.click();
  const notificationPanel = page.getByRole("dialog", { name: "通知中心" });
  await expect(notificationPanel).toBeVisible();
  await expectWithinViewport(notificationPanel, 366, 768);
  await page.getByRole("button", { name: "关闭通知" }).click();
  await expect(notificationPanel).toBeHidden();

  const userMenuButton = page.getByRole("button", { name: "用户菜单" });
  await userMenuButton.click();
  const userMenu = page.getByRole("menu");
  await expect(userMenu).toBeVisible();
  await expectWithinViewport(userMenu, 366, 768);
  await userMenuButton.click();
  await expect(userMenu).toBeHidden();
});

test("shell overlays retain focus lifecycle and backdrop priority at 366px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 366, height: 768 });
  await page.goto("/operation", { waitUntil: "networkidle" });
  const trigger = page.getByRole("button", { name: "用户菜单" });
  await trigger.click();
  const backdrop = page.getByRole("button", { name: "账户遮罩" });
  const menu = page.getByRole("menu");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect(
    Number(await trigger.evaluate((node) => getComputedStyle(node).zIndex)),
  ).toBeGreaterThan(
    Number(await backdrop.evaluate((node) => getComputedStyle(node).zIndex)),
  );
  await expect(page.getByRole("menuitem")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("menuitem")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await trigger.click();
  await expect(menu).toBeHidden();
  await trigger.click();
  await backdrop.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
});

test("notification overlay cycles focus and backdrop does not activate underlying controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 366, height: 768 });
  await page.goto("/operation", { waitUntil: "networkidle" });
  const bell = page.getByRole("button", { name: "打开通知" });
  await bell.click();
  const backdrop = page.getByRole("button", { name: "通知遮罩" });
  await expect(bell).toHaveAttribute("aria-expanded", "true");
  expect(
    Number(await bell.evaluate((node) => getComputedStyle(node).zIndex)),
  ).toBeGreaterThan(
    Number(await backdrop.evaluate((node) => getComputedStyle(node).zIndex)),
  );
  await expect(page.getByRole("button", { name: "关闭通知" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "关闭通知" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(bell).toHaveAttribute("aria-expanded", "false");
  await expect(bell).toBeFocused();
  await bell.click();
  const beforeDismiss = page.url();
  await backdrop.click({ position: { x: 2, y: 2 } });
  await expect(bell).toHaveAttribute("aria-expanded", "false");
  await expect(bell).toBeFocused();
  expect(page.url()).toBe(beforeDismiss);
});

test("overview topology keeps the solar campus visually connected to its summary cards", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto("/overview", { waitUntil: "networkidle" });
  await page.locator(".campus-solar-panel").first().waitFor();

  const summaryBottom = await page
    .locator(".topology-campus__summary")
    .evaluate((node) => node.getBoundingClientRect().bottom);
  const solarTop = await page
    .locator(".campus-solar-panel")
    .first()
    .evaluate((node) => node.getBoundingClientRect().top);

  expect(solarTop - summaryBottom).toBeGreaterThanOrEqual(24);
  expect(solarTop - summaryBottom).toBeLessThanOrEqual(110);

  const truncatedDeviceLabels = await page
    .locator(".campus-device__copy strong")
    .evaluateAll((nodes) =>
      nodes
        .filter((node) => node.scrollWidth > node.clientWidth + 1)
        .map((node) => node.textContent),
    );
  expect(truncatedDeviceLabels).toEqual([]);
});
