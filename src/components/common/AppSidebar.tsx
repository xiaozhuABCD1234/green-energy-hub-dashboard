import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { navigationEntries } from '../../config/navigation';
import { cn } from '../../utils/cn';

interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  /** 仅移动端弹层传入；桌面端持久侧栏无此回调。 */
  onCloseMobile?: () => void;
}

export function AppSidebar({ collapsed, onToggleCollapsed, onCloseMobile }: AppSidebarProps) {
  return (
    <aside
      id="app-sidebar"
      tabIndex={-1}
      className={cn(
        'app-sidebar flex h-screen flex-col overflow-hidden bg-surface text-text',
        'border-r border-border',
        'sticky top-0 max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:w-[196px]',
        collapsed && 'is-collapsed',
      )}
    >
      {onCloseMobile && (
        <button
          className="app-sidebar__close mx-2.5 mb-[-2px] mt-2.5 inline-flex min-h-[42px] items-center gap-1.5 self-end rounded-md px-2.5 text-text-secondary hover:bg-primary-soft hover:text-primary"
          type="button"
          aria-label="关闭菜单"
          onClick={onCloseMobile}
        >
          <X size={18} aria-hidden="true" />
          <span>关闭菜单</span>
        </button>
      )}
      <NavLink
        className={cn(
          'app-sidebar__brand flex min-h-[68px] items-center gap-2.5 border-b border-border px-[18px] text-inherit no-underline',
          collapsed && 'lg:justify-center lg:px-0',
        )}
        to="/overview"
        onClick={onCloseMobile}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-strong text-[15px] font-bold text-white">
          能
        </span>
        <span className={cn('app-sidebar__brand-copy min-w-0', collapsed && 'lg:hidden')}>
          <strong className="block whitespace-nowrap text-[15px]">绿电芯枢</strong>
          <small className="mt-0.5 block whitespace-nowrap text-[12px] text-text-muted">能源管理</small>
        </span>
      </NavLink>

      <nav
        className="app-sidebar__navigation grid min-h-0 flex-1 gap-1 overflow-y-auto px-2.5 py-4"
        aria-label="主导航"
      >
        {navigationEntries.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) =>
              cn(
                'app-sidebar__link flex min-h-[42px] items-center gap-3 rounded-[7px] px-2.5 text-[13px]',
                isActive
                  ? 'is-active bg-primary-soft text-primary'
                  : 'text-text-secondary hover:bg-primary-soft hover:text-primary',
                collapsed && 'lg:justify-center lg:px-0',
              )
            }
            onClick={onCloseMobile}
          >
            <Icon size={18} aria-hidden="true" />
            <span className={cn('app-sidebar__label', collapsed && 'lg:hidden')}>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        className={cn(
          'app-sidebar__collapse mx-auto mb-4 mt-auto flex min-h-[42px] w-[calc(100%-20px)] items-center gap-3 rounded-[7px] px-2.5 text-left text-[13px] text-text-secondary hover:bg-primary-soft hover:text-primary',
          collapsed && 'lg:justify-center lg:px-0',
        )}
        type="button"
        aria-label={collapsed ? '展开菜单' : '收起菜单'}
        onClick={onToggleCollapsed}
      >
        {collapsed ? <ChevronRight size={18} aria-hidden="true" /> : <ChevronLeft size={18} aria-hidden="true" />}
        <span className={cn('app-sidebar__label', collapsed && 'lg:hidden')}>
          {collapsed ? '展开菜单' : '收起菜单'}
        </span>
      </button>
    </aside>
  );
}
