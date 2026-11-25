import type { RefreshSeconds, SiteId } from "../types";

export const DASHBOARD_PREFERENCES_STORAGE_KEY =
  "green-energy-dashboard-settings";

export type DashboardTheme = "dark" | "light";

export interface DashboardPreferences {
  siteId: SiteId;
  refreshSeconds: RefreshSeconds;
  theme: DashboardTheme;
}

export const defaultDashboardPreferences: DashboardPreferences = {
  siteId: "enterprise-park",
  refreshSeconds: 10,
  theme: "dark",
};

const siteIds: SiteId[] = ["enterprise-park", "pro-campus", "lite-farm"];
const refreshOptions: RefreshSeconds[] = [5, 10, 30, 60];

export function readDashboardPreferences(): DashboardPreferences {
  try {
    const saved = localStorage.getItem(DASHBOARD_PREFERENCES_STORAGE_KEY);
    if (!saved) return { ...defaultDashboardPreferences };
    const parsed = JSON.parse(saved) as Partial<DashboardPreferences>;
    return {
      siteId: siteIds.includes(parsed.siteId as SiteId)
        ? (parsed.siteId as SiteId)
        : defaultDashboardPreferences.siteId,
      refreshSeconds: refreshOptions.includes(
        Number(parsed.refreshSeconds) as RefreshSeconds,
      )
        ? (Number(parsed.refreshSeconds) as RefreshSeconds)
        : defaultDashboardPreferences.refreshSeconds,
      theme: parsed.theme === "light" ? "light" : "dark",
    };
  } catch {
    return { ...defaultDashboardPreferences };
  }
}

export function saveDashboardPreferences(
  preferences: DashboardPreferences,
): void {
  localStorage.setItem(
    DASHBOARD_PREFERENCES_STORAGE_KEY,
    JSON.stringify(preferences),
  );
}

export function applyDashboardTheme(theme: DashboardTheme): void {
  document.documentElement.dataset.theme =
    theme === "light" ? "contrast" : "light";
}
