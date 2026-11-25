import {
  BrainCircuit,
  ChartSpline,
  Cuboid,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BusinessTask } from "../../types";
import { StatusTag } from "../common";

interface BusinessTaskBandProps {
  tasks: BusinessTask[];
  onSelectTask: (task: BusinessTask) => void;
}

export function BusinessTaskBand({
  tasks,
  onSelectTask,
}: BusinessTaskBandProps) {
  const icons: LucideIcon[] = [Sun, ChartSpline, Cuboid, SlidersHorizontal];

  return (
    <section className="edge-business-band">
      <header>
        <div>
          <BrainCircuit size={14} />
          <h2>当前业务任务</h2>
        </div>
        <small>{tasks.length} 项业务协同执行</small>
      </header>
      <div className="edge-business-grid">
        {tasks.map((task, index) => {
          const Icon = icons[index] ?? BrainCircuit;
          return (
            <article key={task.id} aria-label={`${task.name}业务任务`}>
              <span className="edge-business-icon">
                <Icon size={28} />
              </span>
              <div className="edge-business-copy">
                <strong>{task.name}</strong>
                <StatusTag status={task.status} />
                <p>{task.description}</p>
                <button
                  className="edge-business-open"
                  type="button"
                  aria-label={`查看${task.name}详情`}
                  onClick={() => onSelectTask(task)}
                >
                  详情 ›
                </button>
              </div>
              <div className="edge-business-meta">
                <span>任务数 {task.taskCount}</span>
                <span>完成率</span>
                <strong>{task.progressPercent}%</strong>
              </div>
              <span className="edge-business-meter">
                <i style={{ width: `${task.progressPercent}%` }} />
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
