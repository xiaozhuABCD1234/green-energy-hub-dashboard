import { useRef, useState } from "react";
import { Menu } from "lucide-react";
import { Outlet, useLocation } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { OverviewTopHeader } from "./OverviewTopHeader";
import { useOverlayFocusTrap } from "./useOverlayFocusTrap";

export function AppLayout() {
  const { pathname } = useLocation();
  const isOverview = pathname === "/overview";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileSidebarRef = useRef<HTMLElement>(null);
  const closeMobileMenu = () => setMobileOpen(false);

  useOverlayFocusTrap(mobileOpen, mobileSidebarRef, closeMobileMenu);

  return (
    <div
      className={`app-layout${collapsed ? " is-sidebar-collapsed" : ""}${isOverview ? " app-layout--overview-wide" : ""}`}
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
          className="app-sidebar__backdrop"
          type="button"
          aria-label="菜单遮罩"
          onClick={closeMobileMenu}
        />
      )}
      <div className="app-workspace">
        {!isOverview && (
          <button
            className="mobile-menu-button"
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
