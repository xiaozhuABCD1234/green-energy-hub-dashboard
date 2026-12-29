import type { RefreshSeconds, SiteId } from '../types';

export const DASHBOARD_PREFERENCES_STORAGE_KEY = 'green-energy-dashboard-settings';

/**
 * 主题值与 data-theme、chartThemes 的键一一对应：
 * - standard：标准深色（HUD/大屏，默认）
 * - contrast：高对比深色
 * - jade：青玉浅色
 * 历史版本曾用语义相反的 dark/light 存储（dark 实际渲染浅色、light 实际渲染高对比），
 * 读取时做一次性迁移，不必要求用户清空 localStorage。
 */
export type DashboardTheme = 'standard' | 'contrast' | 'jade';

export interface DashboardPreferences {
  siteId: SiteId;
  refreshSeconds: RefreshSeconds;
  theme: DashboardTheme;
}

export const defaultDashboardPreferences: DashboardPreferences = {
  siteId: 'enterprise-park',
  refreshSeconds: 10,
  theme: 'standard',
};

const siteIds: SiteId[] = ['enterprise-park', 'pro-campus', 'lite-farm'];
const refreshOptions: RefreshSeconds[] = [5, 10, 30, 60];

const normalizeTheme = (value: unknown): DashboardTheme => {
  // 历史语义相反的 dark/light 做一次性迁移：light → contrast，dark → standard。
  if (value === 'contrast' || value === 'light') return 'contrast';
  if (value === 'jade') return 'jade';
  return 'standard';
};

export function readDashboardPreferences(): DashboardPreferences {
  try {
    const saved = localStorage.getItem(DASHBOARD_PREFERENCES_STORAGE_KEY);
    if (!saved) return { ...defaultDashboardPreferences };
    const parsed = JSON.parse(saved) as Partial<DashboardPreferences>;
    return {
      siteId: siteIds.includes(parsed.siteId as SiteId)
        ? (parsed.siteId as SiteId)
        : defaultDashboardPreferences.siteId,
      refreshSeconds: refreshOptions.includes(Number(parsed.refreshSeconds) as RefreshSeconds)
        ? (Number(parsed.refreshSeconds) as RefreshSeconds)
        : defaultDashboardPreferences.refreshSeconds,
      theme: normalizeTheme(parsed.theme),
    };
  } catch {
    return { ...defaultDashboardPreferences };
  }
}

export function saveDashboardPreferences(preferences: DashboardPreferences): void {
  localStorage.setItem(DASHBOARD_PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
}

export function applyDashboardTheme(theme: DashboardTheme): void {
  document.documentElement.dataset.theme = theme;
}
