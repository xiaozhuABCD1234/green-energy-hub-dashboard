import { useEffect, useState, type PropsWithChildren } from 'react';
import { Link } from 'react-router-dom';
import { Bell, ChevronRight } from 'lucide-react';
import { DashboardPanel, StateNotice } from '../components/common';
import {
  DeviceDetailDrawer,
  DeviceStatusPanel,
  DispatchFlow,
  EnergyTopology,
  GenerationChart,
  OverviewAlarmPanel,
  OverviewMetricStrip,
  PowerLoadChart,
  RevenueChart,
  TodayValueStrip,
} from '../components/overview';
import {
  applyOverviewAlarmTick,
  applyOverviewTrendTick,
  applySummaryTick,
  getDeviceDetail,
  getOverviewData,
} from '../services';
import { useDashboardStore } from '../store';
import type { DeviceDetail, OverviewData, SystemSummary } from '../types';
import { createBoundedInterval } from '../utils/liveUpdate';

function WidgetTitle({ children }: PropsWithChildren) {
  return <h2 className="overview-widget-title m-0 text-[14px] font-[650] leading-[1.4] text-text">{children}</h2>;
}

function MoreLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      className="panel-more inline-flex items-center gap-1 text-[12px] text-text-secondary no-underline hover:text-primary"
      to={to}
      aria-label={label}
    >
      更多 <ChevronRight size={12} />
    </Link>
  );
}

// 面板统一用紧凑内边距（高度规则见 index.css）。
const overviewPanelClass =
  'overview-panel min-h-0 min-w-0 overflow-hidden rounded-lg border border-border bg-surface p-3 text-text shadow-panel';
const overviewHeaderClass = 'mb-1.5 border-b border-border pb-1.5';
const overviewPageClass = 'overview-page w-full px-6 pb-3 pt-3 text-text max-[1199px]:p-4';
// 顶部两条数据带：按栏数 7:4 分配宽度；基准宽度放不下并排时今日价值整条换行（1243px 起并排）。
const overviewStripClass = 'flex-[7_1_44.5rem]';
const todayStripClass = 'flex-[4_1_26rem]';

export function OverviewPage() {
  const { siteId, summary, topology, drawer, loading, error, load, openDrawer, closeDrawer, appendDemoDispatch } =
    useDashboardStore();
  const [overview, setOverview] = useState<OverviewData>();
  const [overviewError, setOverviewError] = useState<string>();
  const [liveSummary, setLiveSummary] = useState<SystemSummary>();
  const [selectedName, setSelectedName] = useState<string>();
  const [selectedDetail, setSelectedDetail] = useState<DeviceDetail>();
  const [deviceDetails, setDeviceDetails] = useState<Record<string, DeviceDetail>>({});

  useEffect(() => {
    void load(siteId);
  }, [load, siteId]);

  useEffect(() => {
    let active = true;
    setOverviewError(undefined);
    void getOverviewData(siteId)
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((nextError: unknown) => {
        if (active) setOverviewError(nextError instanceof Error ? nextError.message : '总览数据加载失败');
      });
    return () => {
      active = false;
    };
  }, [siteId]);

  useEffect(() => setLiveSummary(summary), [summary]);
  useEffect(() => {
    let active = true;
    if (topology.length === 0)
      return () => {
        active = false;
      };
    void Promise.all(topology.map(async (node) => [node.id, await getDeviceDetail(node.id)] as const)).then(
      (entries) => {
        if (!active) return;
        setDeviceDetails(
          entries.reduce<Record<string, DeviceDetail>>((details, [id, detail]) => {
            if (detail) details[id] = detail;
            return details;
          }, {}),
        );
      },
    );
    return () => {
      active = false;
    };
  }, [topology]);
  useEffect(
    () =>
      createBoundedInterval(() => {
        setLiveSummary((current) => (current ? applySummaryTick(current) : current));
      }, 2_000),
    [],
  );
  useEffect(() => {
    if (!summary) return;
    return createBoundedInterval(() => {
      setOverview((current) => (current ? applyOverviewTrendTick(current, summary) : current));
    }, 5_000);
  }, [summary]);
  useEffect(
    () =>
      createBoundedInterval(() => {
        setOverview((current) => (current ? applyOverviewAlarmTick(current) : current));
      }, 45_000),
    [],
  );
  useEffect(() => () => closeDrawer(), [closeDrawer]);

  const activeSummary = liveSummary ?? summary;
  const selectDevice = (deviceId: string, displayName: string) => {
    setSelectedName(displayName);
    setSelectedDetail(deviceDetails[deviceId]);
    openDrawer(deviceId);
  };
  const topologyReady = topology.length > 0 && topology.every((node) => deviceDetails[node.id]);
  const retry = () => {
    void load(siteId);
    void getOverviewData(siteId)
      .then(setOverview)
      .catch(() => setOverviewError('总览数据加载失败'));
  };

  if (error || overviewError) {
    return (
      <main className={overviewPageClass}>
        <StateNotice type="error" description={error ?? overviewError} action={retry} />
      </main>
    );
  }

  return (
    <main className={overviewPageClass} aria-label="综合能源总览">
      <h1 className="sr-only">综合能源总览</h1>
      <div className="overview-layout grid gap-4">
        <DashboardPanel
          className="overview-panel overview-band-panel"
          headerClassName={overviewHeaderClass}
          title={<WidgetTitle>系统运行概览</WidgetTitle>}
          action={
            <span className="live-badge inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] text-success">
              <i className="size-1.5 rounded-full bg-success" />
              实时
            </span>
          }
        >
          {activeSummary ? (
            <div className="flex min-w-0 flex-wrap items-stretch gap-x-5 gap-y-2">
              <OverviewMetricStrip summary={activeSummary} className={overviewStripClass} />
              {overview && (
                <>
                  <div aria-hidden="true" className="hidden w-px shrink-0 self-stretch bg-border min-[1243px]:block" />
                  <TodayValueStrip values={overview.todayValues} className={todayStripClass} />
                </>
              )}
            </div>
          ) : (
            <p className="overview-loading grid min-h-40 place-items-center text-[13px] text-text-secondary">
              {loading ? '正在连接园区数据…' : '等待园区数据'}
            </p>
          )}
        </DashboardPanel>

        {/* 两翼默认拉伸（align-items: stretch）：面板随所在行等高，内容再在面板内部分配高度。 */}
        <div className="overview-side-rail grid min-w-0 gap-4">
          <DashboardPanel
            className={overviewPanelClass}
            headerClassName={overviewHeaderClass}
            title={<WidgetTitle>实时告警</WidgetTitle>}
            action={
              <Link
                className="notification-link inline-flex items-center gap-1 text-[12px] text-text-secondary no-underline hover:text-primary"
                to="/alarms?view=notifications"
                aria-label="查看告警通知"
              >
                <Bell size={15} />
                <span className="grid h-[15px] min-w-[15px] place-items-center rounded-lg bg-danger-soft px-[3px] text-[10px] text-danger">
                  {activeSummary?.warningCount ?? 0}
                </span>
              </Link>
            }
          >
            <OverviewAlarmPanel alarms={overview?.alarms ?? []} />
          </DashboardPanel>

          <DashboardPanel
            className={overviewPanelClass}
            headerClassName={overviewHeaderClass}
            title={<WidgetTitle>智能协同调度</WidgetTitle>}
            action={
              <Link to="/dispatch" className="text-[12px] text-text-secondary no-underline hover:text-primary">
                调度中心 →
              </Link>
            }
          >
            <DispatchFlow />
          </DashboardPanel>
        </div>

        <DashboardPanel
          className={`${overviewPanelClass} overview-stage`}
          headerClassName={overviewHeaderClass}
          title={<WidgetTitle>源网荷储协同</WidgetTitle>}
          action={
            <div className="topology-legend flex items-center gap-2.5" aria-label="能源流图例">
              <span className="flex items-center gap-1 whitespace-nowrap text-[12px] text-text-secondary">
                <i className="topology-legend__pv h-0.5 w-3.5 bg-primary" />
                光伏
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap text-[12px] text-text-secondary">
                <i className="topology-legend__storage h-0.5 w-3.5 bg-success" />
                储能
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap text-[12px] text-text-secondary">
                <i className="topology-legend__grid h-0.5 w-3.5 bg-info" />
                电网
              </span>
            </div>
          }
        >
          {topologyReady && overview ? (
            <EnergyTopology
              nodes={topology}
              environment={overview.environment}
              assets={overview.assets}
              onSelect={selectDevice}
            />
          ) : (
            <p className="overview-loading grid min-h-[420px] place-items-center text-[13px] text-text-secondary">
              正在构建园区能源拓扑…
            </p>
          )}
        </DashboardPanel>

        <div className="overview-right-rail grid min-w-0 gap-4">
          <DashboardPanel
            className={overviewPanelClass}
            headerClassName={overviewHeaderClass}
            title={<WidgetTitle>近 7 日发电量</WidgetTitle>}
            action={<MoreLink to="/analytics/generation" label="查看发电量分析" />}
          >
            <GenerationChart data={overview?.generation7d ?? []} />
          </DashboardPanel>

          <DashboardPanel
            className={overviewPanelClass}
            headerClassName={overviewHeaderClass}
            title={<WidgetTitle>运行收益</WidgetTitle>}
            action={<MoreLink to="/analytics/revenue" label="查看收益分析" />}
          >
            <RevenueChart data={overview?.revenue7d ?? []} composition={overview?.revenueComposition ?? []} />
          </DashboardPanel>

          <DashboardPanel
            className={overviewPanelClass}
            headerClassName={overviewHeaderClass}
            title={<WidgetTitle>设备状态</WidgetTitle>}
            action={<MoreLink to="/devices" label="查看全部设备" />}
          >
            <DeviceStatusPanel
              total={activeSummary?.totalDevices ?? 0}
              online={activeSummary?.onlineDevices ?? 0}
              warnings={activeSummary?.warningCount ?? 0}
            />
          </DashboardPanel>
        </div>

        <DashboardPanel
          className={`${overviewPanelClass} overview-bottom-band`}
          headerClassName={overviewHeaderClass}
          title={<WidgetTitle>功率与负荷</WidgetTitle>}
          action={<MoreLink to="/analytics/power" label="查看功率负荷分析" />}
        >
          <PowerLoadChart
            power={overview?.power24h ?? []}
            load={overview?.load24h ?? []}
            forecast={overview?.forecast24h ?? []}
          />
        </DashboardPanel>
      </div>

      <DeviceDetailDrawer
        open={drawer.open}
        deviceId={drawer.deviceId}
        detail={selectedDetail}
        displayName={selectedName}
        onClose={() => {
          closeDrawer();
          setSelectedName(undefined);
          setSelectedDetail(undefined);
        }}
        onRecord={appendDemoDispatch}
      />
    </main>
  );
}
