import { lazy, Suspense, useEffect, useState, type PropsWithChildren } from 'react';
import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppHeader, AppLayout, ErrorBoundary } from './components/common';
import { applyDashboardTheme, readDashboardPreferences } from './config/dashboardPreferences';
import { useDashboardStore } from './store';

// 路由级代码分割：总览（首屏）与边缘节点（重图表）各自分包。
const OverviewPage = lazy(() => import('./pages/OverviewPage').then(({ OverviewPage }) => ({ default: OverviewPage })));
const EdgeNodePage = lazy(() => import('./pages/EdgeNodePage').then(({ EdgeNodePage }) => ({ default: EdgeNodePage })));
const AlarmPage = lazy(() => import('./pages/AlarmPage').then(({ AlarmPage }) => ({ default: AlarmPage })));
const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then(({ AnalyticsPage }) => ({ default: AnalyticsPage })),
);
const DevicePage = lazy(() => import('./pages/DevicePage').then(({ DevicePage }) => ({ default: DevicePage })));
const DispatchPage = lazy(() => import('./pages/DispatchPage').then(({ DispatchPage }) => ({ default: DispatchPage })));
const OperationPage = lazy(() =>
  import('./pages/OperationPage').then(({ OperationPage }) => ({ default: OperationPage })),
);
const SettingsPage = lazy(() => import('./pages/SettingsPage').then(({ SettingsPage }) => ({ default: SettingsPage })));

function RouteFallback() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-[13px] text-text-secondary" role="status">
      正在加载页面…
    </div>
  );
}

function DashboardPreferencesBootstrap({ children }: PropsWithChildren) {
  const [preferences] = useState(readDashboardPreferences);
  const [ready, setReady] = useState(false);
  const setRefreshSeconds = useDashboardStore((state) => state.setRefreshSeconds);
  const setSite = useDashboardStore((state) => state.setSite);

  useEffect(() => {
    let active = true;
    applyDashboardTheme(preferences.theme);
    setRefreshSeconds(preferences.refreshSeconds);
    void setSite(preferences.siteId).finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [preferences, setRefreshSeconds, setSite]);

  return ready ? (
    children
  ) : (
    <div className="app-bootstrap" role="status">
      正在恢复工作台偏好…
    </div>
  );
}

function SharedShell() {
  return (
    <div className="app-shell">
      <AppHeader />
      <Outlet />
    </div>
  );
}

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <span>404</span>
      <h2>页面未找到</h2>
      <p>该地址不存在或已被移动，请返回能源总览继续浏览。</p>
      <Link to="/overview">返回首页</Link>
    </main>
  );
}

export function App() {
  return (
    <DashboardPreferencesBootstrap>
      <ErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Navigate to="/overview" replace />} />
            <Route element={<AppLayout />}>
              <Route path="/edge-nodes/:nodeId" element={<EdgeNodePage />} />
              <Route path="/overview" element={<OverviewPage />} />
              <Route element={<SharedShell />}>
                <Route path="/operation" element={<OperationPage />} />
                <Route path="/dispatch" element={<DispatchPage />} />
                <Route path="/devices" element={<DevicePage />} />
                <Route path="/analytics/:section?" element={<AnalyticsPage />} />
                <Route path="/alarms" element={<AlarmPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </DashboardPreferencesBootstrap>
  );
}
