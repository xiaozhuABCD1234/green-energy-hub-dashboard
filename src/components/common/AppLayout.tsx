import { useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { Dialog } from 'radix-ui';
import { AppSidebar } from './AppSidebar';
import { OverviewTopHeader } from './OverviewTopHeader';
import { cn } from '../../utils/cn';

export function AppLayout() {
  const { pathname } = useLocation();
  const isOverview = pathname === '/overview';
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closeMobileMenu = () => setMobileOpen(false);

  useEffect(() => {
    if (mobileOpen)
      previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }, [mobileOpen]);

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
        <>
          {/* 桌面端持久侧栏（≥1024px）；≤1023px 由下方 Radix Dialog 承载。 */}
          <div className="max-lg:hidden">
            <AppSidebar collapsed={collapsed} onToggleCollapsed={() => setCollapsed((value) => !value)} />
          </div>

          <Dialog.Root open={mobileOpen} onOpenChange={(open) => !open && closeMobileMenu()}>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-40 hidden bg-[rgba(15,23,42,0.22)] max-lg:block" />
              <Dialog.Content
                aria-label="导航菜单"
                className="fixed inset-y-0 left-0 z-50 hidden w-[196px] max-lg:block"
                onCloseAutoFocus={(event) => {
                  event.preventDefault();
                  previousFocusRef.current?.focus();
                }}
              >
                <AppSidebar
                  collapsed={collapsed}
                  onToggleCollapsed={() => setCollapsed((value) => !value)}
                  onCloseMobile={closeMobileMenu}
                />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          <button
            ref={menuButtonRef}
            className="mobile-menu-button ml-3 mt-2.5 hidden size-[42px] items-center justify-center rounded-md border border-border bg-white text-[#253047] max-lg:inline-flex"
            type="button"
            aria-label="打开菜单"
            aria-controls="app-sidebar"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Menu />
          </button>
        </>
      )}
      <div className="app-workspace min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
