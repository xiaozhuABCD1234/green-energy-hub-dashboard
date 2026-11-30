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
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { EdgeNodeDetail } from '../../types';
import { DashboardPanel } from '../common';
import { formatDateTime } from '../../utils/format';
import { cn } from '../../utils/cn';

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

const panelBaseClassName = 'edge-panel rounded-lg border border-border bg-surface p-[18px] shadow-panel';
const panelHeaderClassName = 'min-h-[42px] mb-4 pb-3 border-b border-border';
const panelTitleClassName = 'm-0 whitespace-nowrap text-[18px] font-[650] text-text';

function HealthShield() {
  return (
    <svg viewBox="0 0 84 84" role="img" aria-label="设备健康防护盾牌" className="size-full fill-none">
      <defs>
        <radialGradient id="edge-health-core">
          <stop stopColor="#38bdf8" stopOpacity=".35" />
          <stop offset="1" stopColor="#082f56" stopOpacity=".05" />
        </radialGradient>
      </defs>
      <circle className="edge-health-shield__halo fill-[#0c1f45] stroke-[#2c4d7e]" cx="42" cy="42" r="35" />
      <circle
        className="edge-health-shield__ticks stroke-[#4a6ea8]"
        cx="42"
        cy="42"
        r="31"
        pathLength="24"
        strokeDasharray="1 1"
        fill="none"
      />
      <path
        className="edge-health-shield__body fill-success-soft stroke-success"
        d="M42 17 62 25v16c0 13-8 22-20 28-12-6-20-15-20-28V25Z"
      />
      <path className="edge-health-shield__check stroke-success" strokeWidth="3" d="m32 42 7 7 14-15" fill="none" />
    </svg>
  );
}

export function NodeSidebar({ node, alarmCount, onOpenHealth }: NodeSidebarProps) {
  const systemRows: SystemRow[] = [
    { label: '系统名称', value: node.system.systemName, Icon: ServerCog },
    { label: '发行版本', value: node.system.distribution, Icon: PackageCheck },
    { label: '内核版本', value: node.system.kernelVersion, Icon: Binary },
    { label: '运行时长', value: formatUptime(node.system.uptimeSeconds), Icon: Clock3 },
    { label: '进程数量', value: String(node.system.processCount), Icon: Cpu },
    { label: 'IP地址', value: node.system.ipAddress, Icon: Router },
    { label: '网络质量', value: `优 ${node.system.networkQualityPercent}%`, Icon: Wifi },
    { label: '设备编号', value: node.system.deviceNumber, Icon: BadgeInfo },
    { label: '软件版本', value: node.system.softwareVersion, Icon: Network },
    { label: '模型更新时间', value: formatDateTime(node.system.lastModelUpdatedAt), Icon: RefreshCw },
  ];

  return (
    <aside
      className="edge-sidebar grid min-w-0 gap-4 min-[1200px]:max-[1439px]:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)] min-[1200px]:max-[1439px]:items-start"
      aria-label="节点系统状态"
    >
      <DashboardPanel
        className={cn(panelBaseClassName, 'edge-system-panel')}
        headerClassName={panelHeaderClassName}
        title={<h2 className={panelTitleClassName}>系统信息</h2>}
        action={<ServerCog size={14} className="text-info" />}
      >
        <dl className="m-0 grid">
          {systemRows.map(({ label, value, Icon }) => (
            <div
              key={label}
              className="edge-system-row grid min-h-[38px] grid-cols-[minmax(110px,0.8fr)_minmax(0,1.2fr)] items-center border-b border-border px-[3px] py-[5px] text-[12px] last:border-b-0"
            >
              <dt className="flex items-center gap-1.5 text-text-secondary">
                <Icon size={13} className="text-info" />
                {label}
              </dt>
              <dd className="m-0 text-right break-words text-text">{value}</dd>
            </div>
          ))}
        </dl>
      </DashboardPanel>

      <DashboardPanel
        className={cn(panelBaseClassName, 'edge-health-panel')}
        headerClassName={panelHeaderClassName}
        title={<h2 className={panelTitleClassName}>设备健康状态</h2>}
        action={<HeartPulse size={14} className="text-info" />}
      >
        <button
          type="button"
          className="grid w-full grid-cols-[76px_minmax(0,1fr)] items-center gap-3 rounded-lg bg-success-soft p-2 text-left"
          onClick={onOpenHealth}
          aria-label={`查看设备健康明细，健康评分 ${node.health.score}/100`}
        >
          <span className="grid size-[72px] place-items-center">
            <HealthShield />
          </span>
          <span className="grid gap-[3px]">
            <b className="text-[12px] font-bold text-text-secondary">健康评分</b>
            <strong className="text-[28px] text-success">
              {node.health.score}
              <small className="text-[12px] text-text-secondary"> /100</small>
            </strong>
            <i className="flex items-center gap-[5px] text-[12px] not-italic text-text-secondary">
              <em className="size-[7px] rounded-full bg-success" />
              设备状态：健康
            </i>
            <small className="text-[12px] text-text-secondary">{node.health.components.length} 项核心组件在线</small>
          </span>
        </button>
        <div className="mt-2.5 grid grid-cols-5 gap-[5px]">
          {node.health.components.map((component) => (
            <span key={component.id} className="grid gap-1">
              <i className="block h-1 rounded-full bg-border">
                <span className="block h-1 -mt-1 rounded-full bg-success" style={{ width: `${component.score}%` }} />
              </i>
              <small className="text-center text-[12px] text-text-secondary">{component.name}</small>
            </span>
          ))}
        </div>
      </DashboardPanel>

      <DashboardPanel
        className={cn(panelBaseClassName, 'edge-alarm-panel')}
        headerClassName={panelHeaderClassName}
        title={<h2 className={panelTitleClassName}>节点告警</h2>}
        action={<BellRing size={14} className="text-info" />}
      >
        <div className="flex items-center gap-3 rounded-lg bg-warning-soft p-2">
          <strong className="text-[28px] text-warning">{alarmCount}</strong>
          <span className="grid gap-0.5">
            <b className="text-[12px] text-text">当前活动告警</b>
            <small className="text-[12px] text-text-secondary">
              {alarmCount === 0 ? '设备运行平稳' : '请及时处置异常'}
            </small>
          </span>
        </div>
        <Link
          to="/alarms"
          aria-label="进入节点告警中心"
          className="mt-[9px] flex min-h-[36px] items-center justify-between rounded-[7px] border border-warning/40 px-[9px] text-[12px] text-warning no-underline"
        >
          进入告警中心 <ChevronRight size={13} />
        </Link>
      </DashboardPanel>
    </aside>
  );
}

const formatUptime = (seconds: number): string => {
  const days = Math.floor(seconds / 86_400);
  const remainder = seconds % 86_400;
  const hours = Math.floor(remainder / 3_600);
  const minutes = Math.floor((remainder % 3_600) / 60);
  const remainingSeconds = remainder % 60;
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${days}天 ${pad(hours)}:${pad(minutes)}:${pad(remainingSeconds)}`;
};
