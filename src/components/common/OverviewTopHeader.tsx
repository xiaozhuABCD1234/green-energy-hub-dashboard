import {
  Bell,
  ChartNoAxesCombined,
  Cpu,
  House,
  MonitorCog,
  PanelsTopLeft,
  Settings,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { AppHeaderTools } from "./AppHeaderTools";

const navigation = [
  { to: "/overview", label: "首页", icon: House },
  { to: "/operation", label: "运行监控", icon: MonitorCog },
  { to: "/dispatch", label: "智能调控", icon: Cpu },
  { to: "/devices", label: "设备管理", icon: PanelsTopLeft },
  { to: "/analytics", label: "数据分析", icon: ChartNoAxesCombined },
  { to: "/alarms", label: "告警管理", icon: Bell },
  { to: "/settings", label: "系统设置", icon: Settings },
] as const;

export function OverviewTopHeader() {
  return (
    <header className="overview-top-header">
      <NavLink
        className="overview-top-header__brand"
        to="/overview"
        aria-label="绿电芯枢首页"
      >
        <span className="overview-top-header__brand-mark">能</span>
        <strong>绿电芯枢</strong>
      </NavLink>
      <nav className="overview-top-header__navigation" aria-label="总览主导航">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => (isActive ? "is-active" : undefined)}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <AppHeaderTools compact />
    </header>
  );
}
