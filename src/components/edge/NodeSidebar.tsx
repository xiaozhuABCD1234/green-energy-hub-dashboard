import {
  BadgeInfo,
  BellRing,
  Binary,
  ChevronRight,
  Clock3,
  Cpu,
  HeartPulse,
  Network,
  PackageCheck,
  RefreshCw,
  Router,
  ServerCog,
  Wifi,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import type { EdgeNodeDetail } from "../../types";
import { EdgePanel } from "./EdgePanel";

interface NodeSidebarProps {
  node: EdgeNodeDetail;
  alarmCount: number;
  onOpenHealth: () => void;
}

interface SystemRow {
  label: string;
  value: string;
  Icon: LucideIcon;
}

const formatUptime = (seconds: number): string => {
  const days = Math.floor(seconds / 86_400);
  const remainder = seconds % 86_400;
  const hours = Math.floor(remainder / 3_600);
  const minutes = Math.floor((remainder % 3_600) / 60);
  const remainingSeconds = remainder % 60;
  const pad = (value: number): string => String(value).padStart(2, "0");
  return `${days}天 ${pad(hours)}:${pad(minutes)}:${pad(remainingSeconds)}`;
};

const formatModelUpdatedAt = (value: string): string =>
  value.slice(0, 16).replace("T", " ");

function HealthShield() {
  return (
    <svg viewBox="0 0 84 84" role="img" aria-label="设备健康防护盾牌">
      <defs>
        <radialGradient id="edge-health-core">
          <stop stopColor="#37edaf" stopOpacity=".35" />
          <stop offset="1" stopColor="#075949" stopOpacity=".05" />
        </radialGradient>
      </defs>
      <circle className="edge-health-shield__halo" cx="42" cy="42" r="35" />
      <circle
        className="edge-health-shield__ticks"
        cx="42"
        cy="42"
        r="31"
        pathLength="24"
        strokeDasharray="1 1"
      />
      <path
        className="edge-health-shield__body"
        d="M42 17 62 25v16c0 13-8 22-20 28-12-6-20-15-20-28V25Z"
      />
      <path className="edge-health-shield__check" d="m32 42 7 7 14-15" />
    </svg>
  );
}

export function NodeSidebar({
  node,
  alarmCount,
  onOpenHealth,
}: NodeSidebarProps) {
  const systemRows: SystemRow[] = [
    { label: "系统名称", value: node.system.systemName, Icon: ServerCog },
    { label: "发行版本", value: node.system.distribution, Icon: PackageCheck },
    { label: "内核版本", value: node.system.kernelVersion, Icon: Binary },
    {
      label: "运行时长",
      value: formatUptime(node.system.uptimeSeconds),
      Icon: Clock3,
    },
    { label: "进程数量", value: String(node.system.processCount), Icon: Cpu },
    { label: "IP地址", value: node.system.ipAddress, Icon: Router },
    {
      label: "网络质量",
      value: `优 ${node.system.networkQualityPercent}%`,
      Icon: Wifi,
    },
    { label: "设备编号", value: node.system.deviceNumber, Icon: BadgeInfo },
    { label: "软件版本", value: node.system.softwareVersion, Icon: Network },
    {
      label: "模型更新时间",
      value: formatModelUpdatedAt(node.system.lastModelUpdatedAt),
      Icon: RefreshCw,
    },
  ];

  return (
    <aside className="edge-sidebar" aria-label="节点系统状态">
      <EdgePanel
        className="edge-system-panel"
        title="系统信息"
        action={<ServerCog size={14} />}
      >
        <dl>
          {systemRows.map(({ label, value, Icon }) => (
            <div key={label}>
              <dt>
                <Icon size={13} />
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </EdgePanel>

      <EdgePanel
        className="edge-health-panel"
        title="设备健康状态"
        action={<HeartPulse size={14} />}
      >
        <button
          type="button"
          className="edge-health-score"
          onClick={onOpenHealth}
          aria-label={`查看设备健康明细，健康评分 ${node.health.score}/100`}
        >
          <span className="edge-health-score__ring">
            <HealthShield />
          </span>
          <span>
            <b>健康评分</b>
            <strong>
              {node.health.score}
              <small> /100</small>
            </strong>
            <i>
              <em />
              设备状态：健康
            </i>
            <small>{node.health.components.length} 项核心组件在线</small>
          </span>
        </button>
        <div className="edge-health-bars">
          {node.health.components.map((component) => (
            <span key={component.id}>
              <i style={{ width: `${component.score}%` }} />
              <small>{component.name}</small>
            </span>
          ))}
        </div>
      </EdgePanel>

      <EdgePanel
        className="edge-alarm-panel"
        title="节点告警"
        action={<BellRing size={14} />}
      >
        <div className="edge-alarm-summary">
          <strong>{alarmCount}</strong>
          <span>
            <b>当前活动告警</b>
            <small>
              {alarmCount === 0 ? "设备运行平稳" : "请及时处置异常"}
            </small>
          </span>
        </div>
        <Link to="/alarms" aria-label="进入节点告警中心">
          进入告警中心 <ChevronRight size={13} />
        </Link>
      </EdgePanel>
    </aside>
  );
}
