import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { DashboardPanel, SectionTitle } from "../components/common";
import {
  applyDashboardTheme,
  readDashboardPreferences,
  saveDashboardPreferences,
  type DashboardPreferences,
} from "../config/dashboardPreferences";
import { sites } from "../mock";
import { useDashboardStore } from "../store";
import type { RefreshSeconds, SiteId } from "../types";

export function SettingsPage() {
  const { setSite, setRefreshSeconds } = useDashboardStore();
  const [settings, setSettings] = useState<DashboardPreferences>(
    readDashboardPreferences,
  );
  const [saved, setSaved] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveDashboardPreferences(settings);
    applyDashboardTheme(settings.theme);
    setRefreshSeconds(settings.refreshSeconds);
    void setSite(settings.siteId);
    setSaved(true);
  };

  return (
    <main className="auxiliary-page">
      <SectionTitle
        as="h1"
        title="系统设置"
        subtitle="本地场站偏好、刷新周期与界面主题"
      />
      <DashboardPanel
        className="auxiliary-panel auxiliary-card settings-panel"
        title={<h2>工作台偏好</h2>}
      >
        <form
          className="settings-form auxiliary-toolbar"
          onSubmit={submit}
          onChange={() => setSaved(false)}
        >
          <label>
            <span>默认场站</span>
            <small>切换当前工作台的数据范围</small>
            <select
              aria-label="默认场站"
              value={settings.siteId}
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  siteId: event.target.value as SiteId,
                }))
              }
            >
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>刷新周期设置</span>
            <small>
              运行监控页按此周期刷新设备遥测；能源总览仍固定为指标 2 秒、趋势 5
              秒
            </small>
            <select
              aria-label="刷新周期设置"
              value={settings.refreshSeconds}
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  refreshSeconds: Number(event.target.value) as RefreshSeconds,
                }))
              }
            >
              <option value={5}>5 秒</option>
              <option value={10}>10 秒</option>
              <option value={30}>30 秒</option>
              <option value={60}>60 秒</option>
            </select>
          </label>
          <fieldset>
            <legend>界面主题</legend>
            <small>选择适合当前环境的显示主题</small>
            <div className="theme-options">
              <label>
                <input
                  type="radio"
                  name="theme"
                  value="dark"
                  checked={settings.theme === "dark"}
                  onChange={() =>
                    setSettings((current) => ({ ...current, theme: "dark" }))
                  }
                />
                标准浅色
              </label>
              <label>
                <input
                  type="radio"
                  name="theme"
                  value="light"
                  checked={settings.theme === "light"}
                  onChange={() =>
                    setSettings((current) => ({ ...current, theme: "light" }))
                  }
                />
                高对比浅色
              </label>
            </div>
          </fieldset>
          <p className="demo-disclaimer">
            这些设置仅影响当前浏览器中的演示界面，不会连接、配置或控制任何真实设备。
          </p>
          <button type="submit" className="primary-action">
            <Save size={15} />
            保存本地设置
          </button>
          {saved && (
            <p className="local-result" role="status">
              设置仅保存在此浏览器，未下发到真实设备。
            </p>
          )}
        </form>
      </DashboardPanel>
    </main>
  );
}
