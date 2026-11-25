import { useEffect, useState, type PropsWithChildren } from 'react';
import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppHeader, AppLayout, ErrorBoundary } from './components/common';
import { applyDashboardTheme, readDashboardPreferences } from './config/dashboardPreferences';
import { AlarmPage } from './pages/AlarmPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DevicePage } from './pages/DevicePage';
import { DispatchPage } from './pages/DispatchPage';
import { EdgeNodePage } from './pages/EdgeNodePage';
import { OperationPage } from './pages/OperationPage';
import { OverviewPage } from './pages/OverviewPage';
import { SettingsPage } from './pages/SettingsPage';
import { useDashboardStore } from './store';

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
      </ErrorBoundary>
    </DashboardPreferencesBootstrap>
  );
}
