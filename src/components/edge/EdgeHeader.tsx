import { useRef, useState } from "react";
import { ArrowLeft, Bell, Settings, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { LiveClock, PageHeader } from "../common";
import { useOverlayFocusTrap } from "../common/useOverlayFocusTrap";

interface EdgeHeaderProps {
  nodeId: string;
  nodeName: string;
  platform: string;
  alarmCount: number;
  timeRange: "1h" | "6h" | "24h";
  onTimeRangeChange: (range: "1h" | "6h" | "24h") => void;
  refreshSeconds: number;
  onRefreshSecondsChange: (seconds: number) => void;
  onSettings: () => void;
}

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
  const [userOpen, setUserOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  useOverlayFocusTrap(userOpen, userMenuRef, () => setUserOpen(false));
  return (
    <PageHeader
      className="edge-page-header"
      title="边缘AI算力节点监控"
      subtitle={`${platform} 异构计算节点 · ${nodeName}`}
      leading={
        <div className="edge-page-header__leading">
          <Link to="/overview" aria-label="返回综合能源总览">
            <ArrowLeft size={18} />
          </Link>
          <span>边缘节点</span>
          <strong>{nodeId.toUpperCase()}</strong>
        </div>
      }
      status={
        <span className="edge-page-header__online">
          <i />
          在线
        </span>
      }
      actions={
        <div className="edge-page-header__actions">
          <LiveClock />
          <label>
            时间范围
            <select
              aria-label="趋势时间范围"
              value={timeRange}
              onChange={(event) =>
                onTimeRangeChange(event.target.value as "1h" | "6h" | "24h")
              }
            >
              <option value="1h">最近 1 小时</option>
              <option value="6h">最近 6 小时</option>
              <option value="24h">最近 24 小时</option>
            </select>
          </label>
          <label>
            自动刷新
            <select
              aria-label="自动刷新周期"
              value={refreshSeconds}
              onChange={(event) =>
                onRefreshSecondsChange(Number(event.target.value))
              }
            >
              <option value={5}>5 秒</option>
              <option value={10}>10 秒</option>
              <option value={30}>30 秒</option>
              <option value={60}>60 秒</option>
            </select>
          </label>
          <Link
            className="edge-page-header__alarm"
            to="/alarms"
            aria-label={`查看节点告警，共 ${alarmCount} 条`}
          >
            <Bell size={16} />
            <span>告警</span>
            <strong>{alarmCount}</strong>
          </Link>
          <button type="button" onClick={onSettings}>
            <Settings size={16} />
            设置
          </button>
          <div className="edge-page-header__user">
            <button
              type="button"
              aria-label="用户菜单"
              aria-controls="edge-user-menu"
              aria-expanded={userOpen}
              onClick={() => setUserOpen((open) => !open)}
            >
              <UserRound size={16} />
              值班员
            </button>
            {userOpen && (
              <>
                <button
                  className="app-header__popover-backdrop"
                  type="button"
                  aria-label="账户遮罩"
                  onClick={() => setUserOpen(false)}
                />
                <div
                  ref={userMenuRef}
                  id="edge-user-menu"
                  role="menu"
                  className="edge-page-header__user-menu"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setUserOpen(false)}
                  >
                    演示账户 · 只读数据
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      }
    />
  );
}
