import { useEffect, useRef, useState } from "react";
import { Bell, Expand, Minimize, UserRound, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { sites } from "../../mock";
import { useDashboardStore } from "../../store";
import { LiveClock } from "./LiveClock";
import { useOverlayFocusTrap } from "./useOverlayFocusTrap";

const tierNames = {
  enterprise: "Enterprise 企业版",
  pro: "Pro 专业版",
  lite: "Lite 轻量版",
} as const;

export function AppHeaderTools({ compact = false }: { compact?: boolean }) {
  const { siteId, setSite } = useDashboardStore();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const notificationRef = useRef<HTMLElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(() =>
    Boolean(document.fullscreenElement),
  );
  const activeSite = sites.find((site) => site.id === siteId) ?? sites[0]!;

  useOverlayFocusTrap(notificationsOpen, notificationRef, () =>
    setNotificationsOpen(false),
  );
  useOverlayFocusTrap(userMenuOpen, userMenuRef, () => setUserMenuOpen(false));

  useEffect(() => {
    const syncFullscreenState = () =>
      setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", syncFullscreenState);
    return () =>
      document.removeEventListener("fullscreenchange", syncFullscreenState);
  }, []);

  const toggleFullscreen = async () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
      return;
    }
    await document.documentElement.requestFullscreen?.();
  };

  return (
    <div
      className={`app-header__tools${compact ? " app-header__tools--compact" : ""}`}
    >
      <label className="app-header__site">
        <span>场站</span>
        <select
          aria-label="场站切换"
          value={siteId}
          onChange={(event) =>
            void setSite(event.target.value as typeof siteId)
          }
        >
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
      </label>
      <span className="app-header__tier">
        {tierNames[activeSite.productTier]}
      </span>
      <LiveClock />

      <div className="app-header__popover-anchor">
        <button
          type="button"
          className="icon-button"
          aria-label="打开通知"
          aria-controls="app-notification-popover"
          aria-expanded={notificationsOpen}
          onClick={() => {
            setUserMenuOpen(false);
            setNotificationsOpen((open) => !open);
          }}
        >
          <Bell size={17} />
          <span className="app-header__notification-count">2</span>
        </button>
        {notificationsOpen && (
          <>
            <button
              className="app-header__popover-backdrop"
              type="button"
              aria-label="通知遮罩"
              onClick={() => setNotificationsOpen(false)}
            />
            <section
              ref={notificationRef}
              id="app-notification-popover"
              className="app-header__popover"
              role="dialog"
              aria-label="通知中心"
            >
              <header>
                <strong>通知中心</strong>
                <button
                  type="button"
                  aria-label="关闭通知"
                  onClick={() => setNotificationsOpen(false)}
                >
                  <X size={15} />
                </button>
              </header>
              <ul>
                <li>
                  <span className="notice-dot notice-dot--warning" />
                  储能电池温差接近阈值<time>07:42</time>
                </li>
                <li>
                  <span className="notice-dot" />
                  今日能源预测已更新<time>07:30</time>
                </li>
              </ul>
              <NavLink
                to="/alarms?view=notifications"
                onClick={() => setNotificationsOpen(false)}
              >
                查看全部告警
              </NavLink>
            </section>
          </>
        )}
      </div>

      <button
        type="button"
        className="icon-button"
        aria-label={isFullscreen ? "退出全屏" : "进入全屏"}
        title={isFullscreen ? "退出全屏" : "进入全屏"}
        onClick={() => void toggleFullscreen()}
      >
        {isFullscreen ? <Minimize size={17} /> : <Expand size={17} />}
      </button>

      <div className="app-header__popover-anchor">
        <button
          type="button"
          className="app-header__user"
          aria-label="用户菜单"
          aria-controls="app-user-menu"
          aria-expanded={userMenuOpen}
          onClick={() => {
            setNotificationsOpen(false);
            setUserMenuOpen((open) => !open);
          }}
        >
          <UserRound size={16} />
          值班员
        </button>
        {userMenuOpen && (
          <>
            <button
              className="app-header__popover-backdrop"
              type="button"
              aria-label="账户遮罩"
              onClick={() => setUserMenuOpen(false)}
            />
            <div
              ref={userMenuRef}
              id="app-user-menu"
              className="app-header__user-menu"
              role="menu"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => setUserMenuOpen(false)}
              >
                演示账户 · 只读数据
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
