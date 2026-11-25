import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { ConfirmDialog } from "./ConfirmDialog";
import { Drawer } from "./Drawer";
import { LiveClock } from "./LiveClock";

function ConfirmHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        打开确认
      </button>
      <ConfirmDialog
        open={open}
        title="演示模式"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        未连接真实设备
      </ConfirmDialog>
    </>
  );
}

function DrawerHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        打开抽屉
      </button>
      <Drawer open={open} title="设备详情" onClose={() => setOpen(false)}>
        <button type="button">抽屉操作</button>
      </Drawer>
    </>
  );
}

function NestedOverlayHarness() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setDrawerOpen(true)}>
        打开设备抽屉
      </button>
      <Drawer
        open={drawerOpen}
        title="设备控制"
        onClose={() => setDrawerOpen(false)}
      >
        <button type="button" onClick={() => setConfirmOpen(true)}>
          打开二次确认
        </button>
        <ConfirmDialog
          open={confirmOpen}
          title="确认策略"
          onConfirm={() => setConfirmOpen(false)}
          onCancel={() => setConfirmOpen(false)}
        >
          未连接真实设备
        </ConfirmDialog>
      </Drawer>
    </>
  );
}

describe("overlay keyboard access", () => {
  it("focuses, traps, closes, and restores focus for ConfirmDialog", async () => {
    const user = userEvent.setup();
    render(<ConfirmHarness />);
    const trigger = screen.getByRole("button", { name: "打开确认" });
    await user.click(trigger);
    expect(screen.getByRole("button", { name: "取消" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "确认" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(trigger).toHaveFocus();
  });

  it("focuses, traps, closes, and restores focus for Drawer", async () => {
    const user = userEvent.setup();
    render(<DrawerHarness />);
    const trigger = screen.getByRole("button", { name: "打开抽屉" });
    await user.click(trigger);
    const close = screen.getByRole("button", { name: "关闭设备详情" });
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "抽屉操作" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(trigger).toHaveFocus();
  });

  it("closes only the top nested overlay on each Escape and restores focus in stack order", async () => {
    const user = userEvent.setup();
    render(<NestedOverlayHarness />);
    const drawerTrigger = screen.getByRole("button", { name: "打开设备抽屉" });
    await user.click(drawerTrigger);
    const confirmTrigger = screen.getByRole("button", { name: "打开二次确认" });
    await user.click(confirmTrigger);
    expect(screen.getByRole("alertdialog", { name: "确认策略" })).toBeVisible();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("alertdialog", { name: "确认策略" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "设备控制" })).toBeVisible();
    expect(confirmTrigger).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "设备控制" }),
    ).not.toBeInTheDocument();
    expect(drawerTrigger).toHaveFocus();
  });

  it("formats the live clock as YYYY-MM-DD HH:mm:ss", () => {
    const date = new Date(2026, 7, 27, 9, 5, 3);
    render(<LiveClock now={date} />);

    expect(screen.getByRole("time")).toHaveTextContent("2026-08-27 09:05:03");
  });
});
