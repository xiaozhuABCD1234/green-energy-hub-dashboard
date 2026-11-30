import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye } from 'lucide-react';
import { DashboardPanel, Drawer, SectionTitle } from '../components/common';
import { alarmLevelLabels } from '../config/statusLabels';
import { getOverviewData } from '../services';
import { useDashboardStore } from '../store';
import type { OverviewAlarm } from '../types';
import { formatDateTime } from '../utils/format';
import { cn } from '../utils/cn';

type AlarmLevel = 'all' | OverviewAlarm['level'];

const levelToneClass: Record<OverviewAlarm['level'], string> = {
  info: 'text-info',
  warning: 'text-warning',
  critical: 'text-danger',
};

const rowBorderClass: Record<OverviewAlarm['level'], string> = {
  info: 'border-l-info',
  warning: 'border-l-warning',
  critical: 'border-l-danger',
};

export function AlarmPage() {
  const siteId = useDashboardStore((state) => state.siteId);
  const [alarms, setAlarms] = useState<OverviewAlarm[]>([]);
  const [level, setLevel] = useState<AlarmLevel>('all');
  const [selected, setSelected] = useState<OverviewAlarm>();
  const [acknowledged, setAcknowledged] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let active = true;
    void getOverviewData(siteId).then((data) => {
      if (active) setAlarms(data.alarms);
    });
    return () => {
      active = false;
    };
  }, [siteId]);

  const visibleAlarms = useMemo(
    () => alarms.filter((alarm) => level === 'all' || alarm.level === level),
    [alarms, level],
  );
  const isAcknowledged = selected ? selected.status === 'acknowledged' || acknowledged.has(selected.id) : false;

  const acknowledgeLocally = () => {
    if (!selected) return;
    setAcknowledged((current) => new Set(current).add(selected.id));
  };

  return (
    <main className="auxiliary-page min-h-full px-6 pb-7 pt-5 text-text max-lg:px-4">
      <div className="mb-4">
        <SectionTitle title="告警管理" subtitle="告警筛选、原因追踪与本地确认状态" />
      </div>
      <DashboardPanel
        className="auxiliary-panel rounded-md bg-surface"
        headerClassName="min-h-[40px] mb-4 pb-3 border-b border-border"
        title={<h2 className="m-0 text-[18px] font-[650] text-text">告警事件</h2>}
        action={
          <label className="inline-flex items-center gap-2 text-[13px] text-text-secondary">
            告警级别筛选
            <select
              aria-label="告警级别筛选"
              value={level}
              onChange={(event) => setLevel(event.target.value as AlarmLevel)}
              className="min-h-[36px] rounded-sm border border-border bg-surface py-1.5 pl-2.5 pr-[30px] text-text"
            >
              <option value="all">全部级别</option>
              <option value="critical">严重</option>
              <option value="warning">告警</option>
              <option value="info">提示</option>
            </select>
          </label>
        }
      >
        <div className="grid">
          {visibleAlarms.map((alarm) => {
            const locallyAcknowledged = acknowledged.has(alarm.id);
            return (
              <article
                className={cn(
                  'alarm-row grid items-center gap-3 border-b border-border border-l-[3px] p-3',
                  'grid-cols-[minmax(44px,0.4fr)_minmax(0,2fr)_minmax(110px,0.9fr)_minmax(80px,0.6fr)_minmax(48px,0.4fr)]',
                  'max-lg:grid-cols-[54px_minmax(0,1fr)_auto]',
                  rowBorderClass[alarm.level],
                )}
                key={alarm.id}
              >
                <span className={cn('alarm-row__level text-[12px]', levelToneClass[alarm.level])}>
                  {alarmLevelLabels[alarm.level]}
                </span>
                <div>
                  <h3 className="m-0 mb-[3px] text-[13px]">{alarm.device}</h3>
                  <p className="m-0 text-[12px] text-text-secondary">{alarm.cause}</p>
                </div>
                <time className="text-[12px] text-text-secondary max-lg:hidden">
                  {formatDateTime(alarm.occurredAt)}
                </time>
                <span className="text-[12px] text-text-secondary max-lg:hidden">
                  {locallyAcknowledged
                    ? '已确认（本地演示）'
                    : alarm.status === 'active'
                      ? '待确认'
                      : alarm.status === 'acknowledged'
                        ? '已确认'
                        : '已恢复'}
                </span>
                <button
                  type="button"
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-sm border border-border bg-surface px-[9px] py-[5px] text-primary"
                  aria-label={`查看${alarm.device}告警详情`}
                  onClick={() => setSelected(alarm)}
                >
                  <Eye size={14} />
                  详情
                </button>
              </article>
            );
          })}
          {visibleAlarms.length === 0 && <p className="p-7 text-center text-text-secondary">当前筛选条件下没有告警</p>}
        </div>
      </DashboardPanel>

      <Drawer open={Boolean(selected)} title="告警详情" onClose={() => setSelected(undefined)}>
        {selected && (
          <div className="grid gap-4 text-[13px] text-text">
            <div className="flex items-center gap-2.5">
              <span className={cn('alarm-row__level text-[12px]', levelToneClass[selected.level])}>
                {alarmLevelLabels[selected.level]}
              </span>
              <h3 className="m-0 text-[18px]">{selected.device}</h3>
            </div>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border max-[680px]:grid-cols-1">
              <div className="bg-surface-raised p-2.5">
                <dt className="text-[12px] text-text-secondary">发生时间</dt>
                <dd className="m-0 mt-[5px] text-[13px]">{formatDateTime(selected.occurredAt)}</dd>
              </div>
              <div className="bg-surface-raised p-2.5">
                <dt className="text-[12px] text-text-secondary">当前状态</dt>
                <dd className="m-0 mt-[5px] text-[13px]">{isAcknowledged ? '已确认（本地演示）' : '待确认'}</dd>
              </div>
            </dl>
            <section>
              <h4 className="m-0 mb-[5px] text-[14px]">可能原因</h4>
              <p className="m-0 text-[13px] leading-[1.7] text-text-secondary">{selected.cause}</p>
            </section>
            <section>
              <h4 className="m-0 mb-[5px] text-[14px]">建议</h4>
              <p className="m-0 text-[13px] leading-[1.7] text-text-secondary">{selected.recommendation}</p>
            </section>
            <p className="demo-disclaimer rounded-sm border border-warning/40 bg-warning-soft px-3 py-2.5 text-[12px] leading-[1.6] text-warning">
              确认操作仅更新本浏览器中的演示状态，不会确认或关闭任何真实告警。
            </p>
            {!isAcknowledged && (
              <button
                type="button"
                className="primary-action inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-sm border border-primary-strong bg-primary-strong px-[13px] py-[7px] font-semibold text-white"
                onClick={acknowledgeLocally}
              >
                <CheckCircle2 size={15} />
                本地确认告警
              </button>
            )}
            {isAcknowledged && (
              <p
                className="border-l-[3px] border-success bg-success-soft px-3 py-2.5 text-[12px] text-success"
                role="status"
              >
                已确认（本地演示）
              </p>
            )}
          </div>
        )}
      </Drawer>
    </main>
  );
}
