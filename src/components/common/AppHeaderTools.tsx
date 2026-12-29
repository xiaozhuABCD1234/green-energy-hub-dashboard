import { useEffect, useState } from 'react';
import { Bell, ChevronDown, Expand, MapPin, Minimize, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { DropdownMenu, Popover } from 'radix-ui';
import { sites } from '../../mock';
import { useDashboardStore } from '../../store';
import { cn } from '../../utils/cn';
import { LiveClock } from './LiveClock';

const tierNames = {
  enterprise: 'Enterprise 企业版',
  pro: 'Pro 专业版',
  lite: 'Lite 轻量版',
} as const;

const operatorName = '值班员';

const tierBadgeClass =
  'app-tools__tier inline-flex h-6 items-center rounded-full border border-success/40 bg-success-soft px-[9px] text-[15px] font-semibold tracking-[0.02em] whitespace-nowrap text-success';

/** 分隔线：三组工具「场站 / 版本 ｜ 时钟 ｜ 操作按钮」之间的竖向发丝线，手机上折行后失去意义故隐藏。 */
const dividerClass = 'app-tools__divider max-sm:hidden';

/**
 * 顶栏工具组：场站切换 / 版本徽标 / 时钟 ｜ 通知 / 全屏 / 用户。
 * compact（总览顶栏）：栏内还要容纳主导航——场站切换收成无文字标签的紧凑样式，
 * 版本徽标与时钟只在超宽屏出现，给导航让位。
 */
export function AppHeaderTools({ compact = false }: { compact?: boolean }) {
  const { siteId, setSite } = useDashboardStore();
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(document.fullscreenElement));
  const activeSite = sites.find((site) => site.id === siteId) ?? sites[0]!;

  useEffect(() => {
    const syncFullscreenState = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFullscreenState);
    return () => document.removeEventListener('fullscreenchange', syncFullscreenState);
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
      className={cn(
        'app-header__tools app-tools relative z-20 flex items-center justify-end gap-2',
        compact && 'app-tools--compact',
        'max-sm:w-full max-sm:min-w-0 max-sm:flex-wrap max-sm:justify-start',
      )}
    >
      {/* 总览顶栏在手机上隐藏场站切换：品牌行放不下，且各子页页头仍可切换。 */}
      <label
        className={cn(
          'app-tools__site inline-flex items-center gap-2',
          compact && 'max-sm:hidden',
          'max-sm:w-full max-sm:min-w-0',
        )}
      >
        {!compact && <span>场站</span>}
        <span className="app-tools__select max-sm:min-w-0 max-sm:flex-1">
          <select
            aria-label="场站切换"
            value={siteId}
            onChange={(event) => void setSite(event.target.value as typeof siteId)}
            className="max-sm:w-full"
          >
            {sites.map((site) => (
              <option key={site.id} value={site.id}>
                {site.name}
              </option>
            ))}
          </select>
          {compact && <MapPin size={15} aria-hidden="true" className="app-tools__select-icon" />}
          <ChevronDown size={14} aria-hidden="true" />
        </span>
      </label>
      {/* 总览顶栏：版本徽标与时钟只在超宽屏出现（1920px 起）；共享页头时钟常驻、徽标 1280px 起。 */}
      <span className={cn(tierBadgeClass, compact ? 'hidden min-[1920px]:inline-flex' : 'max-[1279px]:hidden')}>
        {tierNames[activeSite.productTier]}
      </span>
      <span aria-hidden="true" className={dividerClass} />
      <LiveClock stacked className={compact ? 'hidden min-[1920px]:flex' : undefined} />
      {/* 时钟隐藏时它右侧的分隔线一并隐藏，避免与左侧分隔线叠成双线 */}
      <span aria-hidden="true" className={cn(dividerClass, compact && 'hidden min-[1920px]:block')} />

      <div className={cn('relative', compact && 'max-sm:static')}>
        <Popover.Root>
          <Popover.Trigger aria-label="打开通知" className="app-tool-button app-tool-button--notice">
            <Bell size={18} />
            <span className="app-tool-button__badge">2</span>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="end"
              sideOffset={10}
              role="dialog"
              aria-label="通知中心"
              className="z-50 w-[300px] max-sm:w-[min(300px,100vw-16px)] rounded-lg border border-border bg-surface p-3 text-text shadow-popover"
            >
              <header className="flex items-center justify-between border-b border-border pb-2">
                <strong className="text-[17px]">通知中心</strong>
                <Popover.Close
                  aria-label="关闭通知"
                  className="grid size-[27px] place-items-center rounded-[4px] border border-border text-text-secondary hover:border-primary/50 hover:text-primary"
                >
                  <X size={15} />
                </Popover.Close>
              </header>
              <ul className="my-2 list-none p-0">
                <li className="flex items-center gap-2 border-b border-border px-[3px] py-[9px] text-[16px] text-text-secondary">
                  <span className="notice-dot notice-dot--warning size-2 shrink-0 rounded-full bg-warning" />
                  储能电池温差接近阈值
                  <time className="ml-auto text-text-muted">07:42</time>
                </li>
                <li className="flex items-center gap-2 border-b border-border px-[3px] py-[9px] text-[16px] text-text-secondary">
                  <span className="notice-dot size-2 shrink-0 rounded-full bg-info" />
                  今日能源预测已更新
                  <time className="ml-auto text-text-muted">07:30</time>
                </li>
              </ul>
              <Popover.Close asChild>
                <NavLink
                  to="/alarms?view=notifications"
                  className="block pt-1 text-right text-[16px] text-primary no-underline hover:text-primary-hover"
                >
                  查看全部告警
                </NavLink>
              </Popover.Close>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </div>

      <button
        type="button"
        aria-label={isFullscreen ? '退出全屏' : '进入全屏'}
        title={isFullscreen ? '退出全屏' : '进入全屏'}
        onClick={() => void toggleFullscreen()}
        className="app-tool-button"
      >
        {isFullscreen ? <Minimize size={18} /> : <Expand size={18} />}
      </button>

      <div className={cn('relative', compact && 'max-sm:static')}>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger aria-label="用户菜单" className="app-tool-button app-tool-button--wide">
            <span aria-hidden="true" className="app-tool-button__avatar">
              {operatorName.charAt(0)}
            </span>
            <span className={cn(compact && 'max-sm:hidden')}>{operatorName}</span>
            <ChevronDown size={14} aria-hidden="true" className={cn('text-text-muted', compact && 'max-sm:hidden')} />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={10}
              className="z-50 min-w-[190px] rounded-lg border border-border bg-surface p-2.5 text-[16px] text-text shadow-popover"
            >
              <DropdownMenu.Item className="cursor-default rounded p-1 text-left data-[highlighted]:bg-surface-raised">
                演示账户 · 只读数据
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </div>
  );
}
