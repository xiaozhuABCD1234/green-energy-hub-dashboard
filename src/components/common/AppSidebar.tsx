import { forwardRef, type Ref } from "react";
import {
  Bell,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  Cpu,
  House,
  MonitorCog,
  PanelsTopLeft,
  Settings,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

interface AppSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
}

const navigation = [
  { to: "/overview", label: "综合能源总览", icon: House },
  { to: "/operation", label: "运行监控", icon: MonitorCog },
  { to: "/dispatch", label: "智能调控", icon: Cpu },
  { to: "/devices", label: "设备管理", icon: PanelsTopLeft },
  { to: "/analytics", label: "数据分析", icon: ChartNoAxesCombined },
  { to: "/alarms", label: "告警管理", icon: Bell },
  { to: "/settings", label: "系统设置", icon: Settings },
] as const;

export const AppSidebar = forwardRef(function AppSidebar(
  { collapsed, mobileOpen, onToggleCollapsed, onCloseMobile }: AppSidebarProps,
  ref: Ref<HTMLElement>,
) {
  const className = `app-sidebar${collapsed ? " is-collapsed" : ""}${mobileOpen ? " is-mobile-open" : ""}`;

  return (
    <aside ref={ref} id="app-sidebar" className={className} tabIndex={-1}>
      <button
        className="app-sidebar__close"
        type="button"
        aria-label="关闭菜单"
        onClick={onCloseMobile}
      >
        <X size={18} aria-hidden="true" />
        <span>关闭菜单</span>
      </button>
      <NavLink
        className="app-sidebar__brand"
        to="/overview"
        onClick={onCloseMobile}
      >
        <span className="app-sidebar__brand-mark">能</span>
        <span className="app-sidebar__brand-copy">
          <strong>绿电芯枢</strong>
          <small>能源管理</small>
        </span>
      </NavLink>

      <nav className="app-sidebar__navigation" aria-label="主导航">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) => (isActive ? "is-active" : undefined)}
            onClick={onCloseMobile}
          >
            <Icon size={18} aria-hidden="true" />
            <span className="app-sidebar__label">{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        className="app-sidebar__collapse"
        type="button"
        aria-label={collapsed ? "展开菜单" : "收起菜单"}
        onClick={onToggleCollapsed}
      >
        {collapsed ? (
          <ChevronRight size={18} aria-hidden="true" />
        ) : (
          <ChevronLeft size={18} aria-hidden="true" />
        )}
        <span className="app-sidebar__label">
          {collapsed ? "展开菜单" : "收起菜单"}
        </span>
      </button>
    </aside>
  );
});
