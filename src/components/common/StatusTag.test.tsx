import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusTag } from "./StatusTag";

type StatusValue = Parameters<typeof StatusTag>[0]["status"];

describe("StatusTag domain labels", () => {
  it.each([
    ["fault", "故障"],
    ["waiting", "待更新"],
    ["idle", "待机中"],
    ["stopped", "已停止"],
  ] as const)(
    "renders %s with its supported label and modifier",
    (status, label) => {
      render(<StatusTag status={status as StatusValue} />);

      expect(screen.getByText(label)).toHaveClass(`status-tag--${status}`);
    },
  );
});
