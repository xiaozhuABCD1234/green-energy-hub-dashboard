import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter, useSearchParams } from "react-router-dom";
import { useDashboardStore } from "../store";
import { DevicePage } from "./DevicePage";

function SearchProbe() {
  const [searchParams] = useSearchParams();
  return (
    <>
      <output aria-label="route status">
        {searchParams.get("status") ?? "none"}
      </output>
      <output aria-label="route view">
        {searchParams.get("view") ?? "none"}
      </output>
    </>
  );
}

function renderDevicePage(entry: string) {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <DevicePage />
      <SearchProbe />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  const requestSequence = useDashboardStore.getState().requestSequence + 1;
  useDashboardStore.setState({
    siteId: "enterprise-park",
    summary: undefined,
    topology: [],
    drawer: { open: false },
    loading: false,
    error: undefined,
    requestSequence,
  });
});

describe("DevicePage URL-backed status filter", () => {
  it("initializes the visible devices from a valid status query", async () => {
    renderDevicePage("/devices?status=warning");

    expect(screen.getByLabelText("设备状态筛选")).toHaveValue("warning");
    expect(await screen.findByText("智慧负荷中心")).toBeVisible();
    await waitFor(() =>
      expect(screen.queryByText("光伏阵列 A")).not.toBeInTheDocument(),
    );
  });

  it("treats an unsupported status query as all devices", async () => {
    renderDevicePage("/devices?status=alarm");

    expect(screen.getByLabelText("设备状态筛选")).toHaveValue("all");
    expect(await screen.findByText("光伏阵列 A")).toBeVisible();
    expect(screen.getByText("智慧负荷中心")).toBeVisible();
  });

  it("writes filter changes to the query while preserving unrelated parameters", async () => {
    const user = userEvent.setup();
    renderDevicePage("/devices?view=compact&status=warning");

    await user.selectOptions(screen.getByLabelText("设备状态筛选"), "fault");

    expect(screen.getByLabelText("设备状态筛选")).toHaveValue("fault");
    expect(screen.getByLabelText("route status")).toHaveTextContent("fault");
    expect(screen.getByLabelText("route view")).toHaveTextContent("compact");
  });

  it("contains its wide device ledger inside the auxiliary table scroll region", async () => {
    renderDevicePage("/devices");

    expect(
      await screen.findByRole("table", { name: "设备台账" }),
    ).toBeVisible();
    expect(document.querySelector(".data-table-wrap")).not.toBeNull();
  });
});
