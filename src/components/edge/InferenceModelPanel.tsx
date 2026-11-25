import { Cpu, Layers3 } from "lucide-react";
import { StatusTag } from "../common/StatusTag";
import type { EdgeNodeDetail, ModelDeployment } from "../../types";
import { EdgePanel } from "./EdgePanel";

function SummaryMetric({
  label,
  value,
  unit = "",
}: {
  label: string;
  value: number;
  unit?: string;
}) {
  return (
    <article aria-label={`${label} ${value}${unit ? ` ${unit}` : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{unit}</small>
    </article>
  );
}

interface InferenceModelPanelProps {
  node: EdgeNodeDetail;
  onSelectModel: (model: ModelDeployment) => void;
}

export function InferenceModelPanel({
  node,
  onSelectModel,
}: InferenceModelPanelProps) {
  const summary = node.taskSummary;
  const deployedCount = node.models.length;
  const runningCount = node.models.filter(
    (model) => model.status === "running",
  ).length;
  const updatingCount = node.models.filter(
    (model) => model.status === "updating",
  ).length;
  const stoppedCount = node.models.filter(
    (model) => model.status === "stopped",
  ).length;
  const priorityLabels = { high: "高", medium: "中", low: "低" } as const;

  return (
    <EdgePanel
      className="edge-inference-panel"
      title="推理任务状态"
      action={
        <span className="edge-chip-label">
          <Cpu size={15} />
          {node.system.platform}
        </span>
      }
    >
      <div className="edge-inference-metrics">
        <SummaryMetric label="运行中" value={summary.running} />
        <SummaryMetric label="排队中" value={summary.queued} />
        <SummaryMetric label="已完成" value={summary.completed} />
        <SummaryMetric label="失败" value={summary.failed} />
        <SummaryMetric label="平均时延" value={summary.latencyMs} unit="ms" />
        <SummaryMetric
          label="推理吞吐"
          value={summary.throughputPerSecond}
          unit="次/s"
        />
      </div>

      <section className="edge-task-section" aria-labelledby="edge-task-title">
        <header>
          <div>
            <h3 id="edge-task-title">任务队列</h3>
            <span>最近 5 项</span>
          </div>
        </header>
        <div className="edge-task-table-wrap">
          <table className="edge-task-queue" aria-label="推理任务队列">
            <thead>
              <tr>
                <th>任务名称</th>
                <th>模型名称</th>
                <th>优先级</th>
                <th>状态</th>
                <th>运行时长</th>
                <th>运行成功率</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {node.inferenceTasks.slice(0, 5).map((task) => {
                const model =
                  node.models.find(
                    (candidate) => candidate.id === task.modelId,
                  ) ??
                  node.models.find(
                    (candidate) => candidate.name === task.model,
                  );
                return (
                  <tr key={task.id}>
                    <td>
                      <i
                        className={`edge-task-dot edge-task-dot--${task.status}`}
                      />
                      {task.name}
                    </td>
                    <td>{task.model}</td>
                    <td>
                      <span
                        className={`edge-task-priority edge-task-priority--${task.priority}`}
                      >
                        {priorityLabels[task.priority]}
                      </span>
                    </td>
                    <td>
                      <StatusTag status={task.status} />
                    </td>
                    <td>
                      {task.status === "queued" ? "等待" : "运行"}{" "}
                      {task.elapsed}
                    </td>
                    <td>
                      <span
                        className="edge-task-success edge-task-progress"
                        aria-label={`任务成功率 ${task.successRatePercent}%`}
                      >
                        <b>{task.successRatePercent}%</b>
                        <i>
                          <em
                            style={{ width: `${task.successRatePercent}%` }}
                          />
                        </i>
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        disabled={!model}
                        aria-label={`查看详情：${task.name}`}
                        onClick={() => model && onSelectModel(model)}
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

      <section className="edge-model-section">
        <header>
          <div>
            <Layers3 size={15} />
            <h3>模型部署状态</h3>
          </div>
          <span>{node.models.length} 个模型</span>
        </header>
        <div className="edge-model-summary" aria-label="模型状态汇总">
          <strong>正常运行</strong>
          <span>已部署 {deployedCount}</span>
          <span>运行中 {runningCount}</span>
          <span>待更新 {updatingCount}</span>
          <span>已停止 {stoppedCount}</span>
        </div>
        <ul className="edge-model-list">
          {node.models.map((model) => (
            <li key={model.id}>
              <button
                type="button"
                onClick={() => onSelectModel(model)}
                aria-label={`查看 ${model.name} 详情`}
              >
                <span className="edge-model-list__identity">
                  <strong>{model.name}</strong>
                  <small>
                    {model.version} · {model.framework}
                  </small>
                </span>
                <StatusTag status={model.status} />
                <span>
                  <small>成功率</small>
                  <b>{model.successRatePercent}%</b>
                </span>
                <span>
                  <small>时延</small>
                  <b>{model.latencyMs} ms</b>
                </span>
                <time dateTime={model.lastUpdated}>
                  {model.lastUpdated.slice(0, 16).replace("T", " ")}
                </time>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </EdgePanel>
  );
}
