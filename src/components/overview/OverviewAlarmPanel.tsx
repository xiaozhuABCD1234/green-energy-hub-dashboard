import { formatDateTime, formatTimeOfDay } from '../../utils/format';

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { alarmLevelLabels, alarmStatusLabels } from '../../config/statusLabels';
import type { OverviewAlarm } from '../../types';
import { useOverlayFocusTrap } from '../common/useOverlayFocusTrap';

export function OverviewAlarmPanel({ alarms }: { alarms: OverviewAlarm[] }) {
  const [selectedId, setSelectedId] = useState<string>();
  const detailRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (selectedId && !alarms.some((alarm) => alarm.id === selectedId)) setSelectedId(undefined);
  }, [alarms, selectedId]);
  const selected = alarms.find((alarm) => alarm.id === selectedId);
  useOverlayFocusTrap(Boolean(selected), detailRef, () => setSelectedId(undefined));

  return (
    <div className="overview-alarms">
      <div className="overview-alarms__rows" aria-label="实时告警列表">
        {alarms.slice(0, 5).map((alarm) => (
          <button
            type="button"
            key={alarm.id}
            className={`overview-alarm-row overview-alarm-row--${alarm.level}`}
            aria-label={`查看${alarm.cause}详情`}
            onClick={() => setSelectedId(alarm.id)}
          >
            <span className="overview-alarm-row__level">{alarmLevelLabels[alarm.level]}</span>
            <strong>{alarm.device}</strong>
            <span>{alarm.cause}</span>
            <span className={`overview-alarm-row__status overview-alarm-row__status--${alarm.status}`}>
              {alarmStatusLabels[alarm.status]}
            </span>
            <time dateTime={alarm.occurredAt}>{formatTimeOfDay(alarm.occurredAt)}</time>
          </button>
        ))}
      </div>
      {selected && (
        <div
          className="alarm-detail-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedId(undefined);
          }}
        >
          <article
            ref={detailRef}
            className="alarm-detail"
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.cause}告警详情`}
            tabIndex={-1}
          >
            <header>
              <div>
                <strong>{selected.cause}</strong>
              </div>
              <button
                type="button"
                aria-label={`关闭${selected.cause}告警详情`}
                onClick={() => setSelectedId(undefined)}
              >
                ×
              </button>
            </header>
            <dl>
              <div>
                <dt>设备</dt>
                <dd>{selected.device}</dd>
              </div>
              <div>
                <dt>发生时间</dt>
                <dd>{formatDateTime(selected.occurredAt)}</dd>
              </div>
              <div>
                <dt>原因</dt>
                <dd>{selected.cause}</dd>
              </div>
              <div>
                <dt>处置建议</dt>
                <dd>{selected.recommendation}</dd>
              </div>
            </dl>
            <section aria-label="历史记录">
              <h3>
                历史记录 <span>{selected.history.length}</span>
              </h3>
              {selected.history.map((item) => (
                <p key={`${item.occurredAt}-${item.note}`}>
                  <time dateTime={item.occurredAt}>{formatTimeOfDay(item.occurredAt)}</time>
                  {item.note}
                </p>
              ))}
            </section>
          </article>
        </div>
      )}
      <Link className="panel-more panel-more--footer" to="/alarms">
        进入告警中心 →
      </Link>
    </div>
  );
}
