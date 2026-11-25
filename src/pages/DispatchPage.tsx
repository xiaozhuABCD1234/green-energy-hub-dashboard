import { useState } from "react";
import { BatteryCharging, CloudSun, Gauge, Play } from "lucide-react";
import {
  ConfirmDialog,
  DashboardPanel,
  SectionTitle,
} from "../components/common";
import { content } from "../config/content";
import { simulateDispatch } from "../services";
import { useDashboardStore } from "../store";

const strategyTasks = [
  {
    id: "storage-peak",
    name: "储能削峰填谷",
    deviceId: "storage-battery",
    deviceName: "储能电池",
    icon: BatteryCharging,
    window: "10:30–14:00",
    target: "目标 SOC 82%",
    strategy: "按预测负荷执行充放电计划",
  },
  {
    id: "pv-forecast",
    name: "光伏预测跟踪",
    deviceId: "pv-a",
    deviceName: "光伏阵列 A",
    icon: CloudSun,
    window: "全天",
    target: "偏差低于 5%",
    strategy: "根据辐照预测修正出力曲线",
  },
  {
    id: "demand-response",
    name: "柔性负荷响应",
    deviceId: "smart-load",
    deviceName: "智慧负荷中心",
    icon: Gauge,
    window: "18:00–20:00",
    target: "降低需量 320 kW",
    strategy: "执行柔性负荷移峰演示策略",
  },
] as const;

type StrategyTask = (typeof strategyTasks)[number];
const dispatchValidMinutes = 30;

export function DispatchPage() {
  const { appendDemoDispatch, demoDispatches } = useDashboardStore();
  const [selected, setSelected] = useState<StrategyTask>();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string>();

  const confirmSimulation = async () => {
    if (!selected) return;
    setBusy(true);
    const record = await simulateDispatch({
      deviceId: selected.deviceId,
      deviceName: selected.deviceName,
      strategy: selected.strategy,
      validMinutes: dispatchValidMinutes,
    });
    appendDemoDispatch(record);
    setResult(`${record.message} 本地记录编号：${record.id}`);
    setBusy(false);
    setSelected(undefined);
  };

  return (
    <main className="auxiliary-page">
      <SectionTitle
        as="h1"
        title="智能调控"
        subtitle="策略编排、确认与本地演示记录"
      />
      <p className="demo-disclaimer" role="note">
        {content.demoDeviceNotice}
      </p>
      <DashboardPanel
        className="auxiliary-panel auxiliary-card"
        title={<h2>策略任务列表</h2>}
        action={<span className="auxiliary-badge">3 个演示任务</span>}
      >
        <div className="strategy-grid">
          {strategyTasks.map((task) => {
            const Icon = task.icon;
            return (
              <article className="strategy-card" key={task.id}>
                <header>
                  <Icon size={21} />
                  <div>
                    <h3>{task.name}</h3>
                    <span>{task.deviceName}</span>
                  </div>
                </header>
                <dl>
                  <div>
                    <dt>计划窗口</dt>
                    <dd>{task.window}</dd>
                  </div>
                  <div>
                    <dt>策略目标</dt>
                    <dd>{task.target}</dd>
                  </div>
                </dl>
                <p>{task.strategy}</p>
                <small>{content.demoDeviceNotice}</small>
                <button type="button" onClick={() => setSelected(task)}>
                  <Play size={15} />
                  模拟执行
                </button>
              </article>
            );
          })}
        </div>
        {result && (
          <p className="local-result" role="status">
            {result}
          </p>
        )}
      </DashboardPanel>

      <DashboardPanel
        className="auxiliary-panel auxiliary-card dispatch-log-panel"
        title={<h2>本地模拟操作日志</h2>}
        action={
          <span className="auxiliary-badge">
            {demoDispatches.length} 条本地记录
          </span>
        }
      >
        {demoDispatches.length === 0 ? (
          <p className="empty-cell">
            尚无模拟操作记录；所有记录仅保存在本次会话中。
          </p>
        ) : (
          <div className="data-table-wrap">
            <ol className="dispatch-log" aria-label="本地模拟操作日志">
              {[...demoDispatches].reverse().map((record) => (
                <li key={record.id}>
                  <time dateTime={record.createdAt}>
                    {new Date(record.createdAt).toLocaleString("zh-CN", {
                      hour12: false,
                    })}
                  </time>
                  <strong>{record.deviceName}</strong>
                  <span>{record.strategy}</span>
                  <span>{record.validMinutes} 分钟</span>
                  <b>{record.mode.toUpperCase()} · 未连接真实设备</b>
                </li>
              ))}
            </ol>
          </div>
        )}
      </DashboardPanel>

      <ConfirmDialog
        open={Boolean(selected)}
        title="确认模拟策略"
        confirmLabel={busy ? "正在生成记录…" : "确认模拟执行"}
        onCancel={() => !busy && setSelected(undefined)}
        onConfirm={() => {
          if (!busy) void confirmSimulation();
        }}
      >
        <p>确认后仅生成以下本地演示记录：</p>
        <dl className="confirm-summary">
          <div>
            <dt>目标设备</dt>
            <dd>{selected?.deviceName}</dd>
          </div>
          <div>
            <dt>策略任务</dt>
            <dd>{selected?.name}</dd>
          </div>
          <div>
            <dt>策略目标</dt>
            <dd>{selected?.target}</dd>
          </div>
          <div>
            <dt>调度策略</dt>
            <dd>{selected?.strategy}</dd>
          </div>
          <div>
            <dt>有效时长</dt>
            <dd>{dispatchValidMinutes} 分钟</dd>
          </div>
        </dl>
        <p className="demo-disclaimer">{content.demoDeviceNotice}</p>
      </ConfirmDialog>
    </main>
  );
}
