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

/** 智能协同调度五步流程——左翼竖排紧凑列表。 */
export function DispatchFlow() {
  return (
    <ol className="dispatch-flow m-0 grid list-none grid-cols-1 gap-0.5 p-0">
      {dispatchSteps.map((step) => (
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
            className="relative grid h-full grid-cols-[26px_minmax(0,1fr)_12px] items-center gap-2 px-2 py-[2px] no-underline hover:bg-primary-soft focus-visible:outline-primary"
          >
            <i className="grid size-6 place-items-center rounded-full border border-border bg-surface not-italic text-text-secondary">
              <span className="text-[15px]">{step.index}</span>
            </i>
            <span className="flex min-w-0 items-baseline justify-between gap-2">
              <strong className="whitespace-nowrap text-[16px] text-text">{step.label}</strong>
              <small className="truncate text-[15px] text-text-muted">{step.caption}</small>
            </span>
            <b aria-hidden="true" className="text-[17px] font-normal text-border">
              ›
            </b>
            {step.current && (
              <em className="absolute right-2 top-[1px] text-[13px] not-italic text-primary">当前策略</em>
            )}
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** 今日价值四项——并入顶部指标带的横向数据条；className 决定它与指标条如何分宽。 */
export function TodayValueStrip({ values, className }: { values: TodayValue[]; className?: string }) {
  return (
    <dl
      className={cn(
        'today-values-band m-0 grid min-w-0 grid-cols-[repeat(2,minmax(0,1fr))] min-[640px]:grid-cols-4',
        className,
      )}
    >
      {values.map((item) => (
        <div
          className="grid min-w-0 grid-rows-[auto_auto_auto] gap-1"
          key={item.id}
          aria-label={`${item.label} ${item.value}${item.unit}`}
        >
          <dt className="truncate text-[15px] leading-tight tracking-[0.08em] text-text-muted">{item.label}</dt>
          <dd className="m-0 grid min-w-0 grid-rows-[auto_auto] gap-1">
            <div className="flex min-w-0 items-baseline">
              <strong className="mr-1 text-[clamp(23px,1.25vw,27px)] leading-none text-text tabular-nums">
                {item.value.toLocaleString('zh-CN', { maximumFractionDigits: 1 })}
              </strong>
              <small className="text-[15px] text-text-muted">{item.unit}</small>
            </div>
            <small className="truncate text-[15px] leading-tight text-success">
              较昨日 {item.changePercent >= 0 ? '+' : ''}
              {item.changePercent}%
            </small>
          </dd>
        </div>
      ))}
    </dl>
  );
}
