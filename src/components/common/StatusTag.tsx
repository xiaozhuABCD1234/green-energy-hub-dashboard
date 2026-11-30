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
  online: 'border-success/40 text-success bg-success-soft',
  healthy: 'border-success/40 text-success bg-success-soft',
  running: 'border-success/40 text-success bg-success-soft',
  completed: 'border-success/40 text-success bg-success-soft',
  warning: 'border-warning/40 text-warning bg-warning-soft',
  queued: 'border-warning/40 text-warning bg-warning-soft',
  updating: 'border-warning/40 text-warning bg-warning-soft',
  waiting: 'border-warning/40 text-warning bg-warning-soft',
  idle: 'border-border text-text-secondary bg-surface-raised',
  stopped: 'border-border text-text-secondary bg-surface-raised',
  fault: 'border-danger/40 text-danger bg-danger-soft',
  critical: 'border-danger/40 text-danger bg-danger-soft',
  offline: 'border-danger/40 text-danger bg-danger-soft',
  failed: 'border-danger/40 text-danger bg-danger-soft',
};

export function StatusTag({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        `status-tag status-tag--${status}`,
        'inline-flex items-center rounded-[4px] border px-[7px] py-[1px] text-[12px] tracking-[0.02em]',
        toneClass[status],
      )}
    >
      {labels[status]}
    </span>
  );
}
