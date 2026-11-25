import { deviceStatusLabels, healthStatusLabels, modelStatusLabels, taskStatusLabels } from '../../config/statusLabels';
import type { DeviceStatus, HealthStatus, ModelStatus, TaskStatus } from '../../types';

type Status = DeviceStatus | HealthStatus | ModelStatus | TaskStatus;

const labels = {
  ...deviceStatusLabels,
  ...healthStatusLabels,
  ...modelStatusLabels,
  ...taskStatusLabels,
} as Record<Status, string>;

export function StatusTag({ status }: { status: Status }) {
  return <span className={`status-tag status-tag--${status}`}>{labels[status]}</span>;
}
