import { Link } from 'react-router-dom';
import type { TodayValue } from '../../types';
import { cn } from '../../utils/cn';

const dispatchSteps = [
  { index: '01', stage: 'sensing', label: '数据感知', caption: '边缘采集' },
  { index: '02', stage: 'forecast', label: '功率预测', caption: 'AI 滚动计算' },
  { index: '03', stage: 'optimize', label: '策略优化', caption: '多目标寻优', current: true },
  { index: '04', stage: 'dispatch', label: '协同下发', caption: '源网荷储联动' },
  { index: '05', stage: 'verify', label: '执行校核', caption: '闭环反馈' },
];

export function DispatchOverview({ values }: { values: TodayValue[] }) {
  return (
    <section
      className="dispatch-overview grid grid-cols-[minmax(0,52fr)_minmax(0,48fr)] gap-4 max-[1199px]:grid-cols-1"
      aria-label="智能调度流程与今日价值"
    >
      <div className="dispatch-overview__flow min-w-0 overflow-hidden rounded-md border border-border bg-surface p-4 shadow-panel min-[1600px]:p-3">
        <header className="flex items-center justify-between border-b border-border pb-3 min-[1600px]:pb-2">
          <h2 className="overview-widget-title m-0 text-[14px] font-[650] leading-[1.4] text-text">智能协同调度</h2>
          <Link to="/dispatch" className="text-[12px] text-text-secondary no-underline hover:text-primary">
            调度中心 →
          </Link>
        </header>
        <ol className="m-0 mt-4 grid list-none grid-cols-5 gap-2 p-0 min-[1600px]:mt-2.5 max-[1199px]:grid-cols-2 max-[767px]:grid-cols-1">
          {dispatchSteps.map((step, index) => (
            <li
              key={step.index}
              className={cn(
                'dispatch-step relative min-w-0 rounded-sm border border-border bg-surface-raised',
                step.current && 'is-current border-primary bg-primary-soft',
              )}
            >
              <Link
                to={`/dispatch?stage=${step.stage}`}
                aria-label={`进入${step.label}调度阶段`}
                className="grid h-full min-h-[72px] grid-cols-[30px_minmax(0,1fr)] items-center gap-2 p-2.5 no-underline hover:bg-primary-soft focus-visible:outline-primary min-[1600px]:min-h-[62px] min-[1600px]:p-2"
              >
                <i className="grid size-7 place-items-center rounded-full border border-border bg-surface not-italic text-text-secondary">
                  <span className="text-[12px]">{step.index}</span>
                </i>
                <div className="grid min-w-0 gap-1">
                  <strong className="whitespace-nowrap text-[12px] text-text">{step.label}</strong>
                  <p className="m-0 truncate text-[12px] text-text-muted">{step.caption}</p>
                  {step.current && (
                    <em className="absolute right-[5px] top-[3px] text-[9px] not-italic text-primary">当前策略</em>
                  )}
                </div>
              </Link>
              {index < dispatchSteps.length - 1 && (
                <b aria-hidden="true" className="absolute -right-[7px] font-normal text-border max-[1199px]:hidden">
                  ›
                </b>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="dispatch-overview__values grid grid-cols-4 p-4 max-[1199px]:grid-cols-2 min-[1600px]:px-1.5 min-[1600px]:py-3">
        {values.map((item) => (
          <article
            key={item.id}
            className="relative grid min-w-0 content-center overflow-hidden border-l border-border px-3.5 py-3.5 first:border-l-0 min-[1600px]:px-3 min-[1600px]:py-2"
          >
            <span className="block text-[12px] text-text-secondary">{item.label}</span>
            <strong className="font-sans text-[clamp(22px,1.6vw,28px)] text-text">
              {item.value.toLocaleString('zh-CN', { maximumFractionDigits: 1 })}
            </strong>
            <small className="text-[12px] text-text-muted">{item.unit}</small>
            <p className="m-0 mt-1 text-[12px] text-text-secondary">
              较昨日{' '}
              <b className="text-success">
                {item.changePercent >= 0 ? '+' : ''}
                {item.changePercent}%
              </b>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
