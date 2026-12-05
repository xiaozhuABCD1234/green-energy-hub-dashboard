import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Dialog } from 'radix-ui';
import { alarmLevelLabels, alarmStatusLabels } from '../../config/statusLabels';
import type { OverviewAlarm } from '../../types';
import { cn } from '../../utils/cn';
import { formatDateTime, formatTimeOfDay } from '../../utils/format';

const levelToneClass: Record<OverviewAlarm['level'], string> = {
  info: 'text-info',
  warning: 'text-warning',
  critical: 'text-danger',
};

const statusToneClass: Record<OverviewAlarm['status'], string> = {
  active: 'text-warning',
  acknowledged: 'text-info',
  resolved: 'text-success',
};

export function OverviewAlarmPanel({ alarms }: { alarms: OverviewAlarm[] }) {
  const [selectedId, setSelectedId] = useState<string>();
  useEffect(() => {
    if (selectedId && !alarms.some((alarm) => alarm.id === selectedId)) setSelectedId(undefined);
  }, [alarms, selectedId]);
  const selected = alarms.find((alarm) => alarm.id === selectedId);

  return (
    <div className="overview-alarms flex min-h-0 flex-1 flex-col">
      <div className="overview-alarms__rows grid min-h-0 flex-1" aria-label="实时告警列表">
        {alarms.slice(0, 5).map((alarm) => (
          // 两行式：级别 | 设备名 + 原因/时间 | 状态。左翼栏再窄也只是原因列省略，不会溢出。
          <button
            type="button"
            key={alarm.id}
            className={cn(
              'overview-alarm-row relative grid w-full min-w-0 grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-2 overflow-hidden border-b border-border bg-surface px-2 py-[2px] pl-3.5 text-left text-[16px] leading-tight text-text-secondary',
              'hover:bg-surface-raised focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
            )}
            aria-label={`查看${alarm.cause}详情`}
            onClick={() => setSelectedId(alarm.id)}
          >
            <i
              aria-hidden="true"
              className={cn(
                'absolute bottom-2 left-0 top-2 w-[3px] rounded-sm bg-info',
                alarm.level === 'critical' && 'bg-danger',
                alarm.level === 'warning' && 'bg-warning',
              )}
            />
            <span className={cn('overview-alarm-row__level', levelToneClass[alarm.level])}>
              {alarmLevelLabels[alarm.level]}
            </span>
            <span className="grid min-w-0 gap-0.5">
              <strong className="overflow-hidden text-ellipsis whitespace-nowrap text-text">{alarm.device}</strong>
              <span className="flex min-w-0 items-baseline justify-between gap-2">
                <span className="overflow-hidden text-ellipsis whitespace-nowrap text-text">{alarm.cause}</span>
                <time className="shrink-0 text-text-muted" dateTime={alarm.occurredAt}>
                  {formatTimeOfDay(alarm.occurredAt)}
                </time>
              </span>
            </span>
            <span
              className={cn(
                'overview-alarm-row__status whitespace-nowrap text-center text-text-secondary',
                statusToneClass[alarm.status],
              )}
            >
              {alarmStatusLabels[alarm.status]}
            </span>
          </button>
        ))}
      </div>

      <Dialog.Root open={Boolean(selected)} onOpenChange={(open) => !open && setSelectedId(undefined)}>
        <Dialog.Portal>
          <Dialog.Overlay className="alarm-detail-backdrop fixed inset-0 z-[80] bg-overlay" />
          <Dialog.Content
            aria-label={selected ? `${selected.cause}告警详情` : undefined}
            className="fixed inset-0 z-[80] grid place-items-center p-[18px]"
          >
            {selected && (
              <div
                className="alarm-detail w-[min(460px,calc(100vw-32px))] rounded-md border border-border bg-surface p-[17px] text-text shadow-panel"
                tabIndex={-1}
              >
                <header className="flex items-start justify-between border-b border-border pb-3">
                  <div className="grid gap-1">
                    <strong className="text-[22px] text-text">{selected.cause}</strong>
                  </div>
                  <Dialog.Close
                    aria-label={`关闭${selected.cause}告警详情`}
                    className="grid size-[29px] place-items-center rounded-sm border border-border bg-surface-raised p-0 text-[26px] text-text-secondary"
                  >
                    ×
                  </Dialog.Close>
                </header>
                <dl className="my-3 grid gap-0.5">
                  <div className="grid grid-cols-[74px_1fr] bg-surface-raised px-[9px] py-[7px]">
                    <dt className="text-[16px] text-text-secondary">设备</dt>
                    <dd className="m-0 text-[16px] leading-[1.55] text-text">{selected.device}</dd>
                  </div>
                  <div className="grid grid-cols-[74px_1fr] bg-surface-raised px-[9px] py-[7px]">
                    <dt className="text-[16px] text-text-secondary">发生时间</dt>
                    <dd className="m-0 text-[16px] leading-[1.55] text-text">{formatDateTime(selected.occurredAt)}</dd>
                  </div>
                  <div className="grid grid-cols-[74px_1fr] bg-surface-raised px-[9px] py-[7px]">
                    <dt className="text-[16px] text-text-secondary">原因</dt>
                    <dd className="m-0 text-[16px] leading-[1.55] text-text">{selected.cause}</dd>
                  </div>
                  <div className="grid grid-cols-[74px_1fr] bg-surface-raised px-[9px] py-[7px]">
                    <dt className="text-[16px] text-text-secondary">处置建议</dt>
                    <dd className="m-0 text-[16px] leading-[1.55] text-text">{selected.recommendation}</dd>
                  </div>
                </dl>
                <section aria-label="历史记录" className="border-l-2 border-warning bg-warning-soft p-2.5">
                  <h3 className="m-0 mb-[7px] text-[16px] text-text">
                    历史记录 <span className="text-warning">{selected.history.length}</span>
                  </h3>
                  {selected.history.map((item) => (
                    <p
                      key={`${item.occurredAt}-${item.note}`}
                      className="mt-1 grid grid-cols-[45px_1fr] gap-2 text-[16px] leading-[1.5] text-text-secondary"
                    >
                      <time className="font-mono text-info" dateTime={item.occurredAt}>
                        {formatTimeOfDay(item.occurredAt)}
                      </time>
                      {item.note}
                    </p>
                  ))}
                </section>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Link
        className="panel-more panel-more--footer ml-auto pt-2 text-[16px] text-text-secondary no-underline hover:text-primary"
        to="/alarms"
      >
        进入告警中心 →
      </Link>
    </div>
  );
}
