import { deviceStatusLabels, healthStatusLabels, modelStatusLabels, taskStatusLabels } from '../../config/statusLabels';
import type { DeviceStatus, HealthStatus, ModelStatus, TaskStatus } from '../../types';
import { cn } from '../../utils/cn';

type Status = DeviceStatus | HealthStatus | ModelStatus | TaskStatus;

const labels = {
  ...deviceStatusLabels,
  ...healthStatusLabels,
  ...modelStatusLabels,
  ...taskStatusLabels,
} as Record<Status, string>;

/** 状态色板：与旧 status-tag--* 色板一一对应（success/warning/muted/danger）。 */
const toneClass: Record<Status, string> = {
  online: 'text-success bg-success-soft',
  healthy: 'text-success bg-success-soft',
  running: 'text-success bg-success-soft',
  completed: 'text-success bg-success-soft',
  warning: 'text-warning bg-warning-soft',
  queued: 'text-warning bg-warning-soft',
  updating: 'text-warning bg-warning-soft',
  waiting: 'text-warning bg-warning-soft',
  idle: 'text-text-secondary bg-surface-raised',
  stopped: 'text-text-secondary bg-surface-raised',
  fault: 'text-danger bg-danger-soft',
  critical: 'text-danger bg-danger-soft',
  offline: 'text-danger bg-danger-soft',
  failed: 'text-danger bg-danger-soft',
};

export function StatusTag({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        `status-tag status-tag--${status}`,
        'inline-flex rounded-full px-2 py-[2px] text-[13px]',
        toneClass[status],
      )}
    >
      {labels[status]}
    </span>
  );
}
