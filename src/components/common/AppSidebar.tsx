import { forwardRef, type Ref } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { navigationEntries } from '../../config/navigation';
import { cn } from '../../utils/cn';

interface AppSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
}

export const AppSidebar = forwardRef(function AppSidebar(
  { collapsed, mobileOpen, onToggleCollapsed, onCloseMobile }: AppSidebarProps,
  ref: Ref<HTMLElement>,
) {
  return (
    <aside
      ref={ref}
      id="app-sidebar"
      tabIndex={-1}
      className={cn(
        'app-sidebar sticky top-0 flex h-screen flex-col overflow-hidden bg-white text-[#253047]',
        'border-r border-border',
        'max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:w-[196px]',
        'max-lg:-translate-x-full max-lg:invisible max-lg:transition-[transform,visibility] max-lg:duration-200',
        mobileOpen && 'max-lg:visible max-lg:translate-x-0',
        collapsed && 'is-collapsed',
      )}
    >
      <button
        className={cn(
          'app-sidebar__close hidden items-center gap-1.5 self-end rounded-md px-2.5 text-[#566277] hover:bg-primary-soft hover:text-primary',
          'min-h-[42px] mx-2.5 mb-[-2px] mt-2.5 max-lg:inline-flex',
          collapsed && 'max-lg:hidden',
        )}
        type="button"
        aria-label="关闭菜单"
        onClick={onCloseMobile}
      >
        <X size={18} aria-hidden="true" />
        <span>关闭菜单</span>
      </button>
      <NavLink
        className={cn(
          'app-sidebar__brand flex min-h-[68px] items-center gap-2.5 border-b border-border px-[18px] text-inherit no-underline',
          collapsed && 'max-lg:px-[18px] lg:justify-center lg:px-0',
        )}
        to="/overview"
        onClick={onCloseMobile}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-[15px] font-bold text-white">
          能
        </span>
        <span className={cn('app-sidebar__brand-copy min-w-0', collapsed && 'lg:hidden')}>
          <strong className="block whitespace-nowrap text-[15px]">绿电芯枢</strong>
          <small className="mt-0.5 block whitespace-nowrap text-[12px] text-[#64748b]">能源管理</small>
        </span>
      </NavLink>

      <nav className="app-sidebar__navigation grid gap-1 px-2.5 py-4" aria-label="主导航">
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
                  : 'text-[#566277] hover:bg-primary-soft hover:text-primary',
                collapsed && 'max-lg:px-2.5 lg:justify-center lg:px-0',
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
          'app-sidebar__collapse mx-auto mb-4 mt-auto flex w-[calc(100%-20px)] min-h-[42px] items-center gap-3 rounded-[7px] px-2.5 text-left text-[13px] text-[#566277] hover:bg-primary-soft hover:text-primary',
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
});
