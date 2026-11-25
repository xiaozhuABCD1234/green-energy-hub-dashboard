import { useState } from 'react';
import { BatteryCharging, CloudSun, Gauge, Play } from 'lucide-react';
import { ConfirmDialog, DashboardPanel, SectionTitle } from '../components/common';
import { content } from '../config/content';
import { simulateDispatch } from '../services';
import { useDashboardStore } from '../store';
import { formatDateTime } from '../utils/format';

const strategyTasks = [
  {
    id: 'storage-peak',
    name: '储能削峰填谷',
    deviceId: 'storage-battery',
    deviceName: '储能电池',
    icon: BatteryCharging,
    window: '10:30–14:00',
    target: '目标 SOC 82%',
    strategy: '按预测负荷执行充放电计划',
  },
  {
    id: 'pv-forecast',
    name: '光伏预测跟踪',
    deviceId: 'pv-a',
    deviceName: '光伏阵列 A',
    icon: CloudSun,
    window: '全天',
    target: '偏差低于 5%',
    strategy: '根据辐照预测修正出力曲线',
  },
  {
    id: 'demand-response',
    name: '柔性负荷响应',
    deviceId: 'smart-load',
    deviceName: '智慧负荷中心',
    icon: Gauge,
    window: '18:00–20:00',
    target: '降低需量 320 kW',
    strategy: '执行柔性负荷移峰演示策略',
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
    <main className="auxiliary-page min-h-full px-6 pb-7 pt-5 text-text max-lg:px-4">
      <div className="mb-4">
        <SectionTitle title="智能调控" subtitle="策略编排、确认与本地演示记录" />
      </div>
      <p
        className="demo-disclaimer mb-4 rounded-sm border border-[#f5dfb8] bg-warning-soft px-3 py-2.5 text-[12px] leading-[1.6] text-[#8a5910]"
        role="note"
      >
        {content.demoDeviceNotice}
      </p>
      <DashboardPanel
        className="auxiliary-panel rounded-md bg-surface"
        headerClassName="min-h-[40px] mb-4 pb-3 border-b border-border"
        title={<h2 className="m-0 text-[18px] font-[650] text-text">策略任务列表</h2>}
        action={<span className="text-[12px] text-text-secondary">3 个演示任务</span>}
      >
        <div className="grid grid-cols-3 gap-4 max-[1439px]:grid-cols-2 max-lg:grid-cols-1">
          {strategyTasks.map((task) => {
            const Icon = task.icon;
            return (
              <article className="rounded-sm border border-border bg-surface-raised p-4" key={task.id}>
                <header className="flex items-center gap-2.5">
                  <Icon size={21} className="text-primary" />
                  <div>
                    <h3 className="m-0 mb-[3px] text-[14px]">{task.name}</h3>
                    <span className="text-[12px] text-text-secondary">{task.deviceName}</span>
                  </div>
                </header>
                <dl className="mb-2.5 mt-4 grid gap-[7px]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[12px] text-text-secondary">计划窗口</dt>
                    <dd className="m-0 text-[13px]">{task.window}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[12px] text-text-secondary">策略目标</dt>
                    <dd className="m-0 text-[13px]">{task.target}</dd>
                  </div>
                </dl>
                <p className="m-0 min-h-[40px] text-[13px] leading-[1.6] text-text-secondary">{task.strategy}</p>
                <small className="mb-0 mt-1 block min-h-[38px] text-[12px] text-[#8a5910]">
                  {content.demoDeviceNotice}
                </small>
                <button
                  type="button"
                  className="mt-3 inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-sm border border-primary bg-primary px-[13px] py-[7px] font-semibold text-white"
                  onClick={() => setSelected(task)}
                >
                  <Play size={15} />
                  模拟执行
                </button>
              </article>
            );
          })}
        </div>
        {result && (
          <p
            className="mt-4 border-l-[3px] border-success bg-success-soft px-3 py-2.5 text-[12px] text-success"
            role="status"
          >
            {result}
          </p>
        )}
      </DashboardPanel>

      <DashboardPanel
        className="auxiliary-panel dispatch-log-panel mt-4 rounded-md bg-surface"
        headerClassName="min-h-[40px] mb-4 pb-3 border-b border-border"
        title={<h2 className="m-0 text-[18px] font-[650] text-text">本地模拟操作日志</h2>}
        action={<span className="text-[12px] text-text-secondary">{demoDispatches.length} 条本地记录</span>}
      >
        {demoDispatches.length === 0 ? (
          <p className="p-7 text-center text-text-secondary">尚无模拟操作记录；所有记录仅保存在本次会话中。</p>
        ) : (
          <div className="w-full overflow-x-auto">
            <ol className="m-0 grid min-w-[780px] list-none p-0" aria-label="本地模拟操作日志">
              {[...demoDispatches].reverse().map((record) => (
                <li
                  key={record.id}
                  className="grid grid-cols-[180px_minmax(130px,0.7fr)_minmax(220px,1.4fr)_80px_180px] items-center gap-2.5 border-b border-border p-3 text-[13px]"
                >
                  <time className="text-text-secondary [font-variant-numeric:tabular-nums]">
                    {formatDateTime(record.createdAt)}
                  </time>
                  <strong>{record.deviceName}</strong>
                  <span className="text-text-secondary">{record.strategy}</span>
                  <span className="text-text-secondary">{record.validMinutes} 分钟</span>
                  <b className="text-[12px] font-semibold text-[#8a5910]">
                    {record.mode.toUpperCase()} · 未连接真实设备
                  </b>
                </li>
              ))}
            </ol>
          </div>
        )}
      </DashboardPanel>

      <ConfirmDialog
        open={Boolean(selected)}
        title="确认模拟策略"
        confirmLabel={busy ? '正在生成记录…' : '确认模拟执行'}
        onCancel={() => !busy && setSelected(undefined)}
        onConfirm={() => {
          if (!busy) void confirmSimulation();
        }}
      >
        <p>确认后仅生成以下本地演示记录：</p>
        <dl className="my-3 grid gap-px overflow-hidden rounded-sm border border-border">
          {(
            [
              ['目标设备', selected?.deviceName],
              ['策略任务', selected?.name],
              ['策略目标', selected?.target],
              ['调度策略', selected?.strategy],
              ['有效时长', `${dispatchValidMinutes} 分钟`],
            ] as const
          ).map(([label, content]) => (
            <div key={label} className="grid grid-cols-[82px_1fr] gap-2 bg-surface-raised p-[9px]">
              <dt className="text-[12px] text-text-secondary">{label}</dt>
              <dd className="m-0 text-[13px] text-text">{content}</dd>
            </div>
          ))}
        </dl>
        <p className="demo-disclaimer rounded-sm border border-[#f5dfb8] bg-warning-soft px-3 py-2.5 text-[12px] leading-[1.6] text-[#8a5910]">
          {content.demoDeviceNotice}
        </p>
      </ConfirmDialog>
    </main>
  );
}
