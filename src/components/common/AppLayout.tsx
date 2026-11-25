import { useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppSidebar } from './AppSidebar';
import { OverviewTopHeader } from './OverviewTopHeader';
import { useOverlayFocusTrap } from './useOverlayFocusTrap';
import { cn } from '../../utils/cn';

export function AppLayout() {
  const { pathname } = useLocation();
  const isOverview = pathname === '/overview';
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileSidebarRef = useRef<HTMLElement>(null);
  const closeMobileMenu = () => setMobileOpen(false);

  useOverlayFocusTrap(mobileOpen, mobileSidebarRef, closeMobileMenu);

  return (
    <div
      className={cn(
        'app-layout grid min-h-screen grid-cols-[196px_minmax(0,1fr)] bg-bg',
        'max-lg:block',
        collapsed && 'is-sidebar-collapsed grid-cols-[72px_minmax(0,1fr)]',
        isOverview && 'app-layout--overview-wide block',
      )}
    >
      {isOverview ? (
        <OverviewTopHeader />
      ) : (
        <AppSidebar
          ref={mobileSidebarRef}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggleCollapsed={() => setCollapsed((value) => !value)}
          onCloseMobile={closeMobileMenu}
        />
      )}
      {!isOverview && mobileOpen && (
        <button
          className="app-sidebar__backdrop fixed inset-0 z-40 hidden max-lg:block bg-[rgba(15,23,42,0.22)]"
          type="button"
          aria-label="菜单遮罩"
          onClick={closeMobileMenu}
        />
      )}
      <div className="app-workspace min-w-0">
        {!isOverview && (
          <button
            className="mobile-menu-button hidden size-[42px] items-center justify-center ml-3 mt-2.5 rounded-md border border-border bg-white text-[#253047] max-lg:ml-3 max-lg:mt-2.5 max-lg:inline-flex"
            type="button"
            aria-label="打开菜单"
            aria-controls="app-sidebar"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Menu />
          </button>
        )}
        <Outlet />
      </div>
    </div>
  );
}
