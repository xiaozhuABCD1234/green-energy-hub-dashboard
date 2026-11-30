import { useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { DashboardPanel, SectionTitle } from '../components/common';
import {
  applyDashboardTheme,
  readDashboardPreferences,
  saveDashboardPreferences,
  type DashboardPreferences,
} from '../config/dashboardPreferences';
import { RadioGroup } from 'radix-ui';
import { sites } from '../mock';
import { useDashboardStore } from '../store';
import type { RefreshSeconds, SiteId } from '../types';
import { cn } from '../utils/cn';

export function SettingsPage() {
  const { setSite, setRefreshSeconds } = useDashboardStore();
  const [settings, setSettings] = useState<DashboardPreferences>(readDashboardPreferences);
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
    <main className="auxiliary-page min-h-full px-6 pb-7 pt-5 text-text max-lg:px-4">
      <div className="mb-4">
        <SectionTitle title="系统设置" subtitle="本地场站偏好、刷新周期与界面主题" />
      </div>
      <DashboardPanel
        className="settings-panel mx-auto max-w-[860px] rounded-md bg-surface"
        headerClassName="min-h-[40px] mb-4 pb-3 border-b border-border"
        title={<h2 className="m-0 text-[18px] font-[650] text-text">工作台偏好</h2>}
      >
        <form className="grid gap-4 text-[13px] text-text-secondary" onSubmit={submit} onChange={() => setSaved(false)}>
          <label className="grid grid-cols-[180px_1fr_230px] items-center gap-3 border-b border-border py-3 max-[680px]:grid-cols-1">
            <span className="text-[13px] text-text">默认场站</span>
            <small className="text-[12px]">切换当前工作台的数据范围</small>
            <select
              aria-label="默认场站"
              value={settings.siteId}
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  siteId: event.target.value as SiteId,
                }))
              }
              className="min-h-[36px] rounded-sm border border-border bg-surface px-2.5 py-1.5 text-text"
            >
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid grid-cols-[180px_1fr_230px] items-center gap-3 border-b border-border py-3 max-[680px]:grid-cols-1">
            <span className="text-[13px] text-text">刷新周期设置</span>
            <small className="text-[12px]">运行监控页按此周期刷新设备遥测；能源总览仍固定为指标 2 秒、趋势 5 秒</small>
            <select
              aria-label="刷新周期设置"
              value={settings.refreshSeconds}
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  refreshSeconds: Number(event.target.value) as RefreshSeconds,
                }))
              }
              className="min-h-[36px] rounded-sm border border-border bg-surface px-2.5 py-1.5 text-text"
            >
              <option value={5}>5 秒</option>
              <option value={10}>10 秒</option>
              <option value={30}>30 秒</option>
              <option value={60}>60 秒</option>
            </select>
          </label>
          <fieldset className="m-0 rounded-sm border border-border p-3">
            <legend className="px-1 text-[13px] text-text">界面主题</legend>
            <small className="text-[12px]">选择适合当前环境的显示主题</small>
            <RadioGroup.Root
              className="mt-3 flex gap-[18px]"
              value={settings.theme}
              onValueChange={(value) =>
                setSettings((current) => ({ ...current, theme: value as DashboardPreferences['theme'] }))
              }
              aria-label="界面主题"
            >
              <label className="flex items-center gap-1.5 text-[13px]">
                <RadioGroup.Item
                  value="standard"
                  className="size-4 rounded-full border border-border bg-surface-raised data-[state=checked]:border-primary"
                >
                  <RadioGroup.Indicator className="grid size-full place-items-center">
                    <span className="size-2 rounded-full bg-primary" />
                  </RadioGroup.Indicator>
                </RadioGroup.Item>
                标准浅色
              </label>
              <label className="flex items-center gap-1.5 text-[13px]">
                <RadioGroup.Item
                  value="contrast"
                  className="size-4 rounded-full border border-border bg-surface-raised data-[state=checked]:border-primary"
                >
                  <RadioGroup.Indicator className="grid size-full place-items-center">
                    <span className="size-2 rounded-full bg-primary" />
                  </RadioGroup.Indicator>
                </RadioGroup.Item>
                高对比浅色
              </label>
            </RadioGroup.Root>
          </fieldset>
          <p
            className={cn(
              'demo-disclaimer rounded-sm border border-warning/40 bg-warning-soft px-3 py-2.5 text-[12px] leading-[1.6] text-warning',
            )}
          >
            这些设置仅影响当前浏览器中的演示界面，不会连接、配置或控制任何真实设备。
          </p>
          <button
            type="submit"
            className="primary-action inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-sm border border-primary-strong bg-primary-strong px-[13px] py-[7px] font-semibold text-white"
          >
            <Save size={15} />
            保存本地设置
          </button>
          {saved && (
            <p
              className="local-result border-l-[3px] border-success bg-success-soft px-3 py-2.5 text-[12px] text-success"
              role="status"
            >
              设置仅保存在此浏览器，未下发到真实设备。
            </p>
          )}
        </form>
      </DashboardPanel>
    </main>
  );
}
