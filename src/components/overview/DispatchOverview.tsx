import { Link } from "react-router-dom";
import type { TodayValue } from "../../types";

const dispatchSteps = [
  { index: "01", stage: "sensing", label: "数据感知", caption: "边缘采集" },
  { index: "02", stage: "forecast", label: "功率预测", caption: "AI 滚动计算" },
  {
    index: "03",
    stage: "optimize",
    label: "策略优化",
    caption: "多目标寻优",
    current: true,
  },
  {
    index: "04",
    stage: "dispatch",
    label: "协同下发",
    caption: "源网荷储联动",
  },
  { index: "05", stage: "verify", label: "执行校核", caption: "闭环反馈" },
];

export function DispatchOverview({ values }: { values: TodayValue[] }) {
  return (
    <section className="dispatch-overview" aria-label="智能调度流程与今日价值">
      <div className="dispatch-overview__flow">
        <header>
          <h2 className="overview-widget-title">智能协同调度</h2>
          <Link to="/dispatch">调度中心 →</Link>
        </header>
        <ol>
          {dispatchSteps.map((step, index) => (
            <li
              key={step.index}
              className={`dispatch-step${step.current ? " is-current" : ""}`}
            >
              <Link
                to={`/dispatch?stage=${step.stage}`}
                aria-label={`进入${step.label}调度阶段`}
              >
                <i>
                  <span>{step.index}</span>
                </i>
                <div>
                  <strong>{step.label}</strong>
                  <p>{step.caption}</p>
                  {step.current && <em>当前策略</em>}
                </div>
              </Link>
              {index < dispatchSteps.length - 1 && <b aria-hidden="true">›</b>}
            </li>
          ))}
        </ol>
      </div>
      <div className="dispatch-overview__values">
        {values.map((item) => (
          <article key={item.id}>
            <span>{item.label}</span>
            <strong>
              {item.value.toLocaleString("zh-CN", { maximumFractionDigits: 1 })}
            </strong>
            <small>{item.unit}</small>
            <p>
              较昨日{" "}
              <b>
                {item.changePercent >= 0 ? "+" : ""}
                {item.changePercent}%
              </b>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
