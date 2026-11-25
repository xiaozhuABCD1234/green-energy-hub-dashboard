import { Bell, ChartNoAxesCombined, Cpu, House, MonitorCog, PanelsTopLeft, Settings } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavigationEntry {
  to: string;
  /** 侧栏导航文案 */
  label: string;
  /** 总览顶栏导航文案（首项展示为「首页」） */
  overviewLabel: string;
  /** 共享页头渲染的页面标题（h1） */
  pageTitle: string;
  icon: LucideIcon;
}

/** 全站唯一导航真值：侧栏、总览顶栏、页头标题共用，新增路由只改这里。 */
export const navigationEntries: NavigationEntry[] = [
  { to: '/overview', label: '综合能源总览', overviewLabel: '首页', pageTitle: '综合能源总览', icon: House },
  { to: '/operation', label: '运行监控', overviewLabel: '运行监控', pageTitle: '运行监控', icon: MonitorCog },
  { to: '/dispatch', label: '智能调控', overviewLabel: '智能调控', pageTitle: '智能调控', icon: Cpu },
  { to: '/devices', label: '设备管理', overviewLabel: '设备管理', pageTitle: '设备管理', icon: PanelsTopLeft },
  { to: '/analytics', label: '数据分析', overviewLabel: '数据分析', pageTitle: '数据分析', icon: ChartNoAxesCombined },
  { to: '/alarms', label: '告警管理', overviewLabel: '告警管理', pageTitle: '告警管理', icon: Bell },
  { to: '/settings', label: '系统设置', overviewLabel: '系统设置', pageTitle: '系统设置', icon: Settings },
];

export const pageTitleByPath: Record<string, string> = Object.fromEntries(
  navigationEntries.map(({ to, pageTitle }) => [to, pageTitle]),
);
