import { BrainCircuit, ChartSpline, Cuboid, SlidersHorizontal, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { BusinessTask } from '../../types';
import { StatusTag } from '../common';

interface BusinessTaskBandProps {
  tasks: BusinessTask[];
  onSelectTask: (task: BusinessTask) => void;
}

export function BusinessTaskBand({ tasks, onSelectTask }: BusinessTaskBandProps) {
  const icons: LucideIcon[] = [Sun, ChartSpline, Cuboid, SlidersHorizontal];

  return (
    <section className="edge-business-band hud-panel mt-4 min-w-0 rounded-lg border border-border bg-surface p-[18px] shadow-panel">
      <header className="mb-[13px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BrainCircuit size={14} className="text-info" />
          <h2 className="m-0 text-[18px] text-text">当前业务任务</h2>
        </div>
        <small className="text-[12px] text-text-secondary">{tasks.length} 项业务协同执行</small>
      </header>
      <div className="edge-business-grid grid grid-cols-4 gap-3 max-[1439px]:grid-cols-2 max-[1023px]:grid-cols-1">
        {tasks.map((task, index) => {
          const Icon = icons[index] ?? BrainCircuit;
          return (
            <article
              key={task.id}
              aria-label={`${task.name}业务任务`}
              className="grid min-h-[154px] grid-cols-[44px_minmax(0,1fr)] grid-rows-[auto_auto_5px] content-start gap-2.5 rounded-[9px] border border-border bg-surface-raised p-3.5"
            >
              <span className="grid size-[42px] place-items-center rounded-lg bg-info-soft text-info">
                <Icon size={28} />
              </span>
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-[5px]">
                <strong className="truncate text-[14px] text-text">{task.name}</strong>
                <StatusTag status={task.status} />
                <p className="col-span-full my-0.5 text-[12px] leading-[1.45] text-text-secondary">
                  {task.description}
                </p>
                <button
                  className="col-span-full justify-self-start p-0 text-[12px] text-info"
                  type="button"
                  aria-label={`查看${task.name}详情`}
                  onClick={() => onSelectTask(task)}
                >
                  详情 ›
                </button>
              </div>
              <div className="col-span-full grid grid-cols-[1fr_auto_auto] items-end gap-1.5 text-[12px] text-text-secondary">
                <span>任务数 {task.taskCount}</span>
                <span>完成率</span>
                <strong className="text-[16px] text-success">{task.progressPercent}%</strong>
              </div>
              <span className="col-span-full block h-[5px] overflow-hidden rounded-full bg-border">
                <i className="block h-full rounded-full bg-success" style={{ width: `${task.progressPercent}%` }} />
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
