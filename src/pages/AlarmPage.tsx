import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Eye } from "lucide-react";
import { DashboardPanel, Drawer, SectionTitle } from "../components/common";
import { getOverviewData } from "../services";
import { useDashboardStore } from "../store";
import type { OverviewAlarm } from "../types";

type AlarmLevel = "all" | OverviewAlarm["level"];

const levelLabels: Record<OverviewAlarm["level"], string> = {
  info: "提示",
  warning: "警告",
  critical: "严重",
};

export function AlarmPage() {
  const siteId = useDashboardStore((state) => state.siteId);
  const [alarms, setAlarms] = useState<OverviewAlarm[]>([]);
  const [level, setLevel] = useState<AlarmLevel>("all");
  const [selected, setSelected] = useState<OverviewAlarm>();
  const [acknowledged, setAcknowledged] = useState<Set<string>>(
    () => new Set(),
  );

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
    () => alarms.filter((alarm) => level === "all" || alarm.level === level),
    [alarms, level],
  );
  const isAcknowledged = selected
    ? selected.status === "acknowledged" || acknowledged.has(selected.id)
    : false;

  const acknowledgeLocally = () => {
    if (!selected) return;
    setAcknowledged((current) => new Set(current).add(selected.id));
  };

  return (
    <main className="auxiliary-page">
      <SectionTitle
        as="h1"
        title="告警管理"
        subtitle="告警筛选、原因追踪与本地确认状态"
      />
      <DashboardPanel
        className="auxiliary-panel auxiliary-card"
        title={<h2>告警事件</h2>}
        action={
          <label className="filter-control auxiliary-toolbar">
            告警级别筛选
            <select
              aria-label="告警级别筛选"
              value={level}
              onChange={(event) => setLevel(event.target.value as AlarmLevel)}
            >
              <option value="all">全部级别</option>
              <option value="critical">严重</option>
              <option value="warning">警告</option>
              <option value="info">提示</option>
            </select>
          </label>
        }
      >
        <div className="alarm-list">
          {visibleAlarms.map((alarm) => {
            const locallyAcknowledged = acknowledged.has(alarm.id);
            return (
              <article
                className={`alarm-row alarm-row--${alarm.level}`}
                key={alarm.id}
              >
                <span className="alarm-row__level">
                  {levelLabels[alarm.level]}
                </span>
                <div>
                  <h3>{alarm.device}</h3>
                  <p>{alarm.cause}</p>
                </div>
                <time>
                  {new Date(alarm.occurredAt).toLocaleString("zh-CN", {
                    hour12: false,
                  })}
                </time>
                <span>
                  {locallyAcknowledged
                    ? "已确认（本地演示）"
                    : alarm.status === "active"
                      ? "待确认"
                      : alarm.status === "acknowledged"
                        ? "已确认"
                        : "已恢复"}
                </span>
                <button
                  type="button"
                  aria-label={`查看${alarm.device}告警详情`}
                  onClick={() => setSelected(alarm)}
                >
                  <Eye size={14} />
                  详情
                </button>
              </article>
            );
          })}
          {visibleAlarms.length === 0 && (
            <p className="empty-cell">当前筛选条件下没有告警</p>
          )}
        </div>
      </DashboardPanel>

      <Drawer
        open={Boolean(selected)}
        title="告警详情"
        onClose={() => setSelected(undefined)}
      >
        {selected && (
          <div className="detail-stack">
            <div className="alarm-detail-heading">
              <span
                className={`alarm-row__level alarm-row__level--${selected.level}`}
              >
                {levelLabels[selected.level]}
              </span>
              <h3>{selected.device}</h3>
            </div>
            <dl className="detail-grid">
              <div>
                <dt>发生时间</dt>
                <dd>
                  {new Date(selected.occurredAt).toLocaleString("zh-CN", {
                    hour12: false,
                  })}
                </dd>
              </div>
              <div>
                <dt>当前状态</dt>
                <dd>{isAcknowledged ? "已确认（本地演示）" : "待确认"}</dd>
              </div>
            </dl>
            <section>
              <h4>可能原因</h4>
              <p>{selected.cause}</p>
            </section>
            <section>
              <h4>建议</h4>
              <p>{selected.recommendation}</p>
            </section>
            <p className="demo-disclaimer">
              确认操作仅更新本浏览器中的演示状态，不会确认或关闭任何真实告警。
            </p>
            {!isAcknowledged && (
              <button
                type="button"
                className="primary-action"
                onClick={acknowledgeLocally}
              >
                <CheckCircle2 size={15} />
                本地确认告警
              </button>
            )}
            {isAcknowledged && (
              <p className="local-result" role="status">
                已确认（本地演示）
              </p>
            )}
          </div>
        )}
      </Drawer>
    </main>
  );
}
