import { useEffect, useState } from 'react';
import { Bell, Expand, Minimize, UserRound, X } from 'lucide-react';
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
        'app-header__tools relative z-20 flex items-center justify-end gap-2 text-text-secondary',
        'max-sm:w-full max-sm:min-w-0 max-sm:flex-wrap max-sm:justify-start',
      )}
    >
      <label className={cn('flex items-center gap-1.5 text-[12px] max-sm:w-full max-sm:min-w-0', compact && 'hidden')}>
        <span className={cn(compact && 'hidden max-md:hidden')}>场站</span>
        <select
          aria-label="场站切换"
          value={siteId}
          onChange={(event) => void setSite(event.target.value as typeof siteId)}
          className={cn(
            'rounded-[5px] border border-border bg-surface px-2 py-[5px] text-[12px]',
            compact ? 'min-w-[142px] max-[1500px]:min-w-[128px]' : 'min-w-[150px]',
            'max-sm:min-w-0 max-sm:flex-1',
          )}
        >
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
      </label>
      <span
        className={cn(
          'whitespace-nowrap rounded-[4px] border border-success/40 px-1.5 py-[3px] text-[12px] text-success',
          compact && 'hidden',
        )}
      >
        {tierNames[activeSite.productTier]}
      </span>
      <LiveClock className={cn(compact && 'hidden')} />

      <div className={cn('relative', compact && 'max-sm:static')}>
        <Popover.Root>
          <Popover.Trigger
            aria-label="打开通知"
            className="relative inline-flex h-[31px] items-center justify-center rounded-[5px] border border-border bg-surface px-2 text-text-secondary"
          >
            <Bell size={17} />
            <span className="absolute -right-[5px] -top-[5px] grid size-4 place-items-center rounded-full bg-danger text-[12px] text-white">
              2
            </span>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="end"
              sideOffset={10}
              role="dialog"
              aria-label="通知中心"
              className="z-50 w-[300px] max-sm:w-[min(300px,100vw-16px)] rounded-md border border-border bg-surface p-3 text-text shadow-[0_16px_32px_rgba(2,10,26,0.6)]"
            >
              <header className="flex items-center justify-between border-b border-border pb-2">
                <strong>通知中心</strong>
                <Popover.Close
                  aria-label="关闭通知"
                  className="grid size-[27px] place-items-center rounded-[4px] border border-border text-text-secondary"
                >
                  <X size={15} />
                </Popover.Close>
              </header>
              <ul className="my-2 list-none p-0">
                <li className="flex items-center gap-2 border-b border-border px-[3px] py-[9px] text-[12px] text-text-secondary">
                  <span className="notice-dot notice-dot--warning size-2 shrink-0 rounded-full bg-warning" />
                  储能电池温差接近阈值
                  <time className="ml-auto text-text-muted">07:42</time>
                </li>
                <li className="flex items-center gap-2 border-b border-border px-[3px] py-[9px] text-[12px] text-text-secondary">
                  <span className="notice-dot size-2 shrink-0 rounded-full bg-info" />
                  今日能源预测已更新
                  <time className="ml-auto text-text-muted">07:30</time>
                </li>
              </ul>
              <Popover.Close asChild>
                <NavLink
                  to="/alarms?view=notifications"
                  className="block pt-1 text-right text-[12px] text-primary no-underline hover:text-primary-hover"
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
        className="inline-flex h-[31px] items-center justify-center rounded-[5px] border border-border bg-surface px-2 text-text-secondary"
      >
        {isFullscreen ? <Minimize size={17} /> : <Expand size={17} />}
      </button>

      <div className={cn('relative', compact && 'max-sm:static')}>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger
            aria-label="用户菜单"
            className="inline-flex h-[31px] items-center justify-center gap-[5px] rounded-[5px] border border-border bg-surface px-2 text-[12px] text-text-secondary"
          >
            <UserRound size={16} />
            值班员
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={10}
              className="z-50 min-w-[190px] rounded-md border border-border bg-surface p-2.5 text-[12px] text-text shadow-[0_16px_32px_rgba(2,10,26,0.6)]"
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
