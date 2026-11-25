import { describe, expect, it } from 'vitest';
import {
  DASHBOARD_PREFERENCES_STORAGE_KEY,
  applyDashboardTheme,
  readDashboardPreferences,
} from './dashboardPreferences';

describe('dashboard preferences', () => {
  it('migrates the legacy reversed dark/light values to standard/contrast', () => {
    // 旧语义相反：dark 实际渲染标准浅色，light 实际渲染高对比浅色。
    localStorage.setItem(DASHBOARD_PREFERENCES_STORAGE_KEY, JSON.stringify({ theme: 'light' }));
    expect(readDashboardPreferences().theme).toBe('contrast');

    localStorage.setItem(DASHBOARD_PREFERENCES_STORAGE_KEY, JSON.stringify({ theme: 'dark' }));
    expect(readDashboardPreferences().theme).toBe('standard');

    localStorage.setItem(DASHBOARD_PREFERENCES_STORAGE_KEY, JSON.stringify({ theme: 'nonsense' }));
    expect(readDashboardPreferences().theme).toBe('standard');
  });

  it('applies the theme value to data-theme verbatim', () => {
    applyDashboardTheme('contrast');
    expect(document.documentElement.dataset.theme).toBe('contrast');
    applyDashboardTheme('standard');
    expect(document.documentElement.dataset.theme).toBe('standard');
    document.documentElement.removeAttribute('data-theme');
  });
});
