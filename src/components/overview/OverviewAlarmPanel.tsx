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
          <button
            type="button"
            key={alarm.id}
            className={cn(
              'overview-alarm-row relative grid min-h-[48px] w-full grid-cols-[42px_minmax(64px,0.8fr)_minmax(92px,1.4fr)_auto_36px] items-center gap-2 overflow-hidden border-b border-border bg-surface px-2 py-[9px] pl-3.5 text-left text-[12px] text-text-secondary min-[1600px]:min-h-[39px] min-[1600px]:py-[5px]',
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
            <span className={cn('overview-alarm-row__level text-[12px]', levelToneClass[alarm.level])}>
              {alarmLevelLabels[alarm.level]}
            </span>
            <strong className="overflow-hidden text-[12px] text-text text-ellipsis whitespace-nowrap">
              {alarm.device}
            </strong>
            <span className="overflow-hidden text-[12px] text-text text-ellipsis whitespace-nowrap">{alarm.cause}</span>
            <span
              className={cn(
                'overview-alarm-row__status whitespace-nowrap text-center text-[12px] text-text-secondary',
                statusToneClass[alarm.status],
              )}
            >
              {alarmStatusLabels[alarm.status]}
            </span>
            <time className="text-[12px] text-text-muted" dateTime={alarm.occurredAt}>
              {formatTimeOfDay(alarm.occurredAt)}
            </time>
          </button>
        ))}
      </div>

      <Dialog.Root open={Boolean(selected)} onOpenChange={(open) => !open && setSelectedId(undefined)}>
        <Dialog.Portal>
          <Dialog.Overlay className="alarm-detail-backdrop fixed inset-0 z-[80] bg-[rgba(23,28,25,0.28)]" />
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
                    <strong className="text-[16px] text-text">{selected.cause}</strong>
                  </div>
                  <Dialog.Close
                    aria-label={`关闭${selected.cause}告警详情`}
                    className="grid size-[29px] place-items-center rounded-sm border border-border bg-surface-raised p-0 text-[20px] text-text-secondary"
                  >
                    ×
                  </Dialog.Close>
                </header>
                <dl className="my-3 grid gap-0.5">
                  <div className="grid grid-cols-[74px_1fr] bg-surface-raised px-[9px] py-[7px]">
                    <dt className="text-[12px] text-text-secondary">设备</dt>
                    <dd className="m-0 text-[12px] leading-[1.55] text-text">{selected.device}</dd>
                  </div>
                  <div className="grid grid-cols-[74px_1fr] bg-surface-raised px-[9px] py-[7px]">
                    <dt className="text-[12px] text-text-secondary">发生时间</dt>
                    <dd className="m-0 text-[12px] leading-[1.55] text-text">{formatDateTime(selected.occurredAt)}</dd>
                  </div>
                  <div className="grid grid-cols-[74px_1fr] bg-surface-raised px-[9px] py-[7px]">
                    <dt className="text-[12px] text-text-secondary">原因</dt>
                    <dd className="m-0 text-[12px] leading-[1.55] text-text">{selected.cause}</dd>
                  </div>
                  <div className="grid grid-cols-[74px_1fr] bg-surface-raised px-[9px] py-[7px]">
                    <dt className="text-[12px] text-text-secondary">处置建议</dt>
                    <dd className="m-0 text-[12px] leading-[1.55] text-text">{selected.recommendation}</dd>
                  </div>
                </dl>
                <section aria-label="历史记录" className="border-l-2 border-warning bg-warning-soft p-2.5">
                  <h3 className="m-0 mb-[7px] text-[12px] text-text">
                    历史记录 <span className="text-warning">{selected.history.length}</span>
                  </h3>
                  {selected.history.map((item) => (
                    <p
                      key={`${item.occurredAt}-${item.note}`}
                      className="mt-1 grid grid-cols-[45px_1fr] gap-2 text-[12px] leading-[1.5] text-text-secondary"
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
        className="panel-more panel-more--footer ml-auto pt-2 text-[12px] text-text-secondary no-underline hover:text-primary"
        to="/alarms"
      >
        进入告警中心 →
      </Link>
    </div>
  );
}
