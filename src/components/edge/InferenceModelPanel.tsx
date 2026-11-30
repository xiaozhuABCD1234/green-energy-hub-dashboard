import { formatDateTime } from '../../utils/format';

import { Cpu, Layers3 } from 'lucide-react';
import { StatusTag } from '../common/StatusTag';
import { taskPriorityLabels } from '../../config/statusLabels';
import type { EdgeNodeDetail, ModelDeployment } from '../../types';
import { DashboardPanel } from '../common';

function SummaryMetric({ label, value, unit = '' }: { label: string; value: number; unit?: string }) {
  return (
    <article
      aria-label={`${label} ${value}${unit ? ` ${unit}` : ''}`}
      className="min-w-0 rounded-lg border border-border bg-surface-raised px-[9px] py-[11px]"
    >
      <span className="text-[12px] text-text-secondary">{label}</span>
      <strong className="mr-[3px] text-[18px] text-text">{value}</strong>
      <small className="text-[12px] text-text-secondary">{unit}</small>
    </article>
  );
}

interface InferenceModelPanelProps {
  node: EdgeNodeDetail;
  onSelectModel: (model: ModelDeployment) => void;
}

export function InferenceModelPanel({ node, onSelectModel }: InferenceModelPanelProps) {
  const summary = node.taskSummary;
  const deployedCount = node.models.length;
  const runningCount = node.models.filter((model) => model.status === 'running').length;
  const updatingCount = node.models.filter((model) => model.status === 'updating').length;
  const stoppedCount = node.models.filter((model) => model.status === 'stopped').length;

  return (
    <DashboardPanel
      className="edge-panel edge-inference-panel rounded-lg border border-border bg-surface p-[18px] shadow-panel"
      headerClassName="min-h-[42px] mb-4 pb-3 border-b border-border"
      title={<h2 className="m-0 whitespace-nowrap text-[18px] font-[650] text-text">推理任务状态</h2>}
      action={
        <span className="edge-chip-label inline-flex items-center gap-[5px] text-[12px] text-viz-purple">
          <Cpu size={15} />
          {node.system.platform}
        </span>
      }
    >
      <div className="edge-inference-metrics grid grid-cols-6 gap-2 max-[639px]:grid-cols-2">
        <SummaryMetric label="运行中" value={summary.running} />
        <SummaryMetric label="排队中" value={summary.queued} />
        <SummaryMetric label="已完成" value={summary.completed} />
        <SummaryMetric label="失败" value={summary.failed} />
        <SummaryMetric label="平均时延" value={summary.latencyMs} unit="ms" />
        <SummaryMetric label="推理吞吐" value={summary.throughputPerSecond} unit="次/s" />
      </div>

      <section className="edge-task-section mt-[18px]" aria-labelledby="edge-task-title">
        <header className="mb-[9px] flex items-center justify-between">
          <div className="flex items-center gap-[7px]">
            <h3 id="edge-task-title" className="m-0 text-[15px] text-text">
              任务队列
            </h3>
            <span className="text-[12px] text-text-muted">最近 5 项</span>
          </div>
        </header>
        <div className="max-w-full overflow-x-auto rounded-lg border border-border">
          <table
            className="edge-task-queue w-full min-w-[760px] border-collapse text-[12px] text-text-secondary"
            aria-label="推理任务队列"
          >
            <thead>
              <tr>
                <th className="h-[40px] whitespace-nowrap bg-surface-raised px-2.5 text-left text-[12px] font-semibold text-text-secondary">
                  任务名称
                </th>
                <th className="h-[40px] whitespace-nowrap bg-surface-raised px-2.5 text-left text-[12px] font-semibold text-text-secondary">
                  模型名称
                </th>
                <th className="h-[40px] whitespace-nowrap bg-surface-raised px-2.5 text-left text-[12px] font-semibold text-text-secondary">
                  优先级
                </th>
                <th className="h-[40px] whitespace-nowrap bg-surface-raised px-2.5 text-left text-[12px] font-semibold text-text-secondary">
                  状态
                </th>
                <th className="h-[40px] whitespace-nowrap bg-surface-raised px-2.5 text-left text-[12px] font-semibold text-text-secondary">
                  运行时长
                </th>
                <th className="h-[40px] whitespace-nowrap bg-surface-raised px-2.5 text-left text-[12px] font-semibold text-text-secondary">
                  运行成功率
                </th>
                <th className="h-[40px] whitespace-nowrap bg-surface-raised px-2.5 text-left text-[12px] font-semibold text-text-secondary">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {node.inferenceTasks.slice(0, 5).map((task) => {
                const model = node.models.find((candidate) => candidate.name === task.model);
                const priorityTone =
                  task.priority === 'high'
                    ? 'text-danger bg-danger-soft'
                    : task.priority === 'medium'
                      ? 'text-warning bg-warning-soft'
                      : 'text-text-secondary bg-surface-raised';
                const dotTone =
                  task.status === 'queued'
                    ? 'bg-warning'
                    : task.status === 'completed'
                      ? 'bg-info'
                      : task.status === 'failed'
                        ? 'bg-danger'
                        : 'bg-success';
                return (
                  <tr key={task.id}>
                    <td className="h-[46px] whitespace-nowrap border-t border-border px-2.5 py-1.5 align-middle font-semibold text-text">
                      <i
                        className={`edge-task-dot edge-task-dot--${task.status} mr-1.5 inline-block size-[7px] rounded-full ${dotTone}`}
                      />
                      {task.name}
                    </td>
                    <td className="h-[46px] whitespace-nowrap border-t border-border px-2.5 py-1.5 align-middle">
                      {task.model}
                    </td>
                    <td className="h-[46px] whitespace-nowrap border-t border-border px-2.5 py-1.5 align-middle">
                      <span
                        className={`edge-task-priority edge-task-priority--${task.priority} inline-grid h-6 min-w-6 place-items-center rounded-[5px] text-[12px] ${priorityTone}`}
                      >
                        {taskPriorityLabels[task.priority]}
                      </span>
                    </td>
                    <td className="h-[46px] whitespace-nowrap border-t border-border px-2.5 py-1.5 align-middle">
                      <StatusTag status={task.status} />
                    </td>
                    <td className="h-[46px] whitespace-nowrap border-t border-border px-2.5 py-1.5 align-middle">
                      {task.status === 'queued' ? '等待' : '运行'} {task.elapsed}
                    </td>
                    <td className="h-[46px] whitespace-nowrap border-t border-border px-2.5 py-1.5 align-middle">
                      <span
                        className="edge-task-success edge-task-progress grid grid-cols-[42px_70px] items-center gap-[7px]"
                        aria-label={`任务成功率 ${task.successRatePercent}%`}
                      >
                        <b className="text-[12px] text-text">{task.successRatePercent}%</b>
                        <i className="block h-1 overflow-hidden rounded-full bg-border">
                          <em
                            className="block h-full rounded-full bg-success"
                            style={{ width: `${task.successRatePercent}%` }}
                          />
                        </i>
                      </span>
                    </td>
                    <td className="h-[46px] whitespace-nowrap border-t border-border px-2.5 py-1.5 align-middle">
                      <button
                        type="button"
                        disabled={!model}
                        aria-label={`查看详情：${task.name}`}
                        onClick={() => model && onSelectModel(model)}
                        className="min-h-[28px] rounded-md border border-info/40 bg-info-soft px-2 text-[12px] text-info disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        查看详情
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="edge-model-section mt-[18px]">
        <header className="mb-[9px] flex items-center justify-between">
          <div className="flex items-center gap-[7px]">
            <Layers3 size={15} className="text-viz-purple" />
            <h3 className="m-0 text-[15px] text-text">模型部署状态</h3>
          </div>
          <span className="text-[12px] text-text-muted">{node.models.length} 个模型</span>
        </header>
        <div
          className="edge-model-summary mb-2 flex flex-wrap items-center gap-2 text-[12px] text-text-secondary"
          aria-label="模型状态汇总"
        >
          <strong className="text-success">正常运行</strong>
          <span className="rounded-[5px] bg-surface-raised px-[7px] py-[3px]">已部署 {deployedCount}</span>
          <span className="rounded-[5px] bg-surface-raised px-[7px] py-[3px]">运行中 {runningCount}</span>
          <span className="rounded-[5px] bg-surface-raised px-[7px] py-[3px]">待更新 {updatingCount}</span>
          <span className="rounded-[5px] bg-surface-raised px-[7px] py-[3px]">已停止 {stoppedCount}</span>
        </div>
        <ul className="edge-model-list m-0 grid list-none gap-[7px] p-0">
          {node.models.map((model) => (
            <li key={model.id}>
              <button
                type="button"
                onClick={() => onSelectModel(model)}
                aria-label={`查看 ${model.name} 详情`}
                className="grid min-h-[58px] w-full grid-cols-[minmax(150px,1.35fr)_auto_minmax(82px,0.6fr)_minmax(82px,0.6fr)_minmax(125px,0.9fr)] items-center gap-2.5 rounded-lg border border-border bg-surface-raised p-2.5 text-left text-[12px] text-text-secondary hover:border-primary/40 hover:bg-surface max-[639px]:grid-cols-[1fr_auto]"
              >
                <span className="edge-model-list__identity grid min-w-0">
                  <strong className="text-[13px] text-text">{model.name}</strong>
                  <small className="text-[12px] text-text-secondary">
                    {model.version} · {model.framework}
                  </small>
                </span>
                <StatusTag status={model.status} />
                <span className="grid min-w-0">
                  <small className="text-[12px] text-text-secondary">成功率</small>
                  <b className="text-[13px] text-text">{model.successRatePercent}%</b>
                </span>
                <span className="grid min-w-0">
                  <small className="text-[12px] text-text-secondary">时延</small>
                  <b className="text-[13px] text-text">{model.latencyMs} ms</b>
                </span>
                <time
                  dateTime={model.lastUpdated}
                  className="text-[12px] text-text-secondary max-[639px]:col-span-full"
                >
                  {formatDateTime(model.lastUpdated)}
                </time>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </DashboardPanel>
  );
}
