import type {
  DeviceStatus,
  HealthStatus,
  ModelStatus,
  TaskStatus,
} from "../../types";

type Status = DeviceStatus | HealthStatus | ModelStatus | TaskStatus;
const labels = {
  online: "在线",
  offline: "离线",
  warning: "告警",
  fault: "故障",
  healthy: "健康",
  critical: "严重",
  updating: "待更新",
  waiting: "待更新",
  running: "运行中",
  stopped: "已停止",
  queued: "排队中",
  completed: "已完成",
  failed: "失败",
  idle: "待机中",
} satisfies Record<Status, string>;

export function StatusTag({ status }: { status: Status }) {
  return (
    <span className={`status-tag status-tag--${status}`}>{labels[status]}</span>
  );
}
