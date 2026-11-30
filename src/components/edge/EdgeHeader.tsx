import { ArrowLeft, Bell, Settings, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DropdownMenu } from 'radix-ui';
import { LiveClock, PageHeader } from '../common';
import { cn } from '../../utils/cn';

interface EdgeHeaderProps {
  nodeId: string;
  nodeName: string;
  platform: string;
  alarmCount: number;
  timeRange: '1h' | '6h' | '24h';
  onTimeRangeChange: (range: '1h' | '6h' | '24h') => void;
  refreshSeconds: number;
  onRefreshSecondsChange: (seconds: number) => void;
  onSettings: () => void;
}

const actionControl =
  'inline-flex min-h-[34px] items-center gap-[5px] rounded-[7px] border border-border bg-surface px-2.5 text-[12px] text-text-secondary no-underline hover:border-primary/40 hover:bg-info-soft hover:text-info';

export function EdgeHeader({
  nodeId,
  nodeName,
  platform,
  alarmCount,
  timeRange,
  onTimeRangeChange,
  refreshSeconds,
  onRefreshSecondsChange,
  onSettings,
}: EdgeHeaderProps) {
  return (
    <PageHeader
      className="edge-page-header hud-panel min-h-[82px] rounded-lg border border-border bg-surface p-[16px_18px] shadow-panel max-[1199px]:items-start"
      title="边缘AI算力节点监控"
      subtitle={`${platform} 异构计算节点 · ${nodeName}`}
      leading={
        <div className="edge-page-header__leading flex items-center gap-2 whitespace-nowrap text-[12px] text-text-secondary max-[639px]:flex-wrap">
          <Link
            to="/overview"
            aria-label="返回综合能源总览"
            className="grid size-[34px] place-items-center rounded-lg border border-border bg-info-soft text-info"
          >
            <ArrowLeft size={18} />
          </Link>
          <span>边缘节点</span>
          <strong className="rounded-[5px] bg-info-soft px-[7px] py-[3px] text-[12px] tracking-[0.04em] text-info">
            {nodeId.toUpperCase()}
          </strong>
        </div>
      }
      status={
        <span className="edge-page-header__online inline-flex items-center gap-1.5 rounded-full bg-success-soft px-[9px] py-1 text-[12px] text-success">
          <i className="size-[7px] rounded-full bg-success" />
          在线
        </span>
      }
      actions={
        <div className="edge-page-header__actions flex items-center justify-end gap-[9px] text-[12px] text-text-secondary max-[1199px]:flex-wrap max-[1199px]:justify-start">
          <LiveClock />
          <label className="inline-flex items-center gap-1.5 whitespace-nowrap">
            时间范围
            <select
              aria-label="趋势时间范围"
              value={timeRange}
              onChange={(event) => onTimeRangeChange(event.target.value as '1h' | '6h' | '24h')}
              className={cn(actionControl, 'min-h-[32px]')}
            >
              <option value="1h">最近 1 小时</option>
              <option value="6h">最近 6 小时</option>
              <option value="24h">最近 24 小时</option>
            </select>
          </label>
          <label className="inline-flex items-center gap-1.5 whitespace-nowrap">
            自动刷新
            <select
              aria-label="自动刷新周期"
              value={refreshSeconds}
              onChange={(event) => onRefreshSecondsChange(Number(event.target.value))}
              className={cn(actionControl, 'min-h-[32px]')}
            >
              <option value={5}>5 秒</option>
              <option value={10}>10 秒</option>
              <option value={30}>30 秒</option>
              <option value={60}>60 秒</option>
            </select>
          </label>
          <Link className={actionControl} to="/alarms" aria-label={`查看节点告警，共 ${alarmCount} 条`}>
            <Bell size={16} />
            <span>告警</span>
            <strong className="text-danger">{alarmCount}</strong>
          </Link>
          <button type="button" onClick={onSettings} className={actionControl}>
            <Settings size={16} />
            设置
          </button>
          <div className="relative">
            <DropdownMenu.Root>
              <DropdownMenu.Trigger aria-label="用户菜单" className={cn(actionControl, 'h-[34px]')}>
                <UserRound size={16} />
                值班员
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 min-w-[180px] rounded-md border border-border bg-surface p-2.5 text-[12px] text-text shadow-panel"
                >
                  <DropdownMenu.Item className="cursor-default rounded p-1 text-left data-[highlighted]:bg-surface-raised">
                    演示账户 · 只读数据
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </div>
      }
    />
  );
}
