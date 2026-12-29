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
  PowerPeriodTabs,
  RevenueChart,
  TodayValueStrip,
  TopologyEnvironment,
  TopologyFlowLegend,
  type ChartPeriod,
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
  return <h2 className="overview-widget-title m-0 text-[15px] font-[650] leading-[1.4] text-text">{children}</h2>;
}

/** 面板内子区块标题：比面板标题小一号，同样带「栏目牌」竖条。 */
function StageSubTitle({ children }: PropsWithChildren) {
  return (
    <h3 className="overview-widget-title overview-widget-title--sub m-0 text-[14px] font-[650] leading-[1.4] text-text">
      {children}
    </h3>
  );
}

function MoreLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      className="panel-more inline-flex items-center gap-1 text-[16px] text-text-secondary no-underline hover:text-primary"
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
  // 功率与负荷曲线的统计周期：按钮在面板的区块标题行里，状态提到页面持有。
  const [powerPeriod, setPowerPeriod] = useState<ChartPeriod>('日');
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
            <span className="live-badge inline-flex items-center gap-1.5 whitespace-nowrap text-[16px] text-success">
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
            <p className="overview-loading grid min-h-40 place-items-center text-[17px] text-text-secondary">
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
                className="notification-link inline-flex items-center gap-1 text-[16px] text-text-secondary no-underline hover:text-primary"
                to="/alarms?view=notifications"
                aria-label="查看告警通知"
              >
                <Bell size={15} />
                <span className="grid h-[20px] min-w-[20px] place-items-center rounded-lg bg-danger-soft px-[4px] text-[14px] text-danger">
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
              <Link to="/dispatch" className="text-[16px] text-text-secondary no-underline hover:text-primary">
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
          // 环境行与图例放进面板头：场景里的每一分高度都留给园区插画与设备标签。
          action={
            overview && (
              <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-4 gap-y-1">
                <TopologyEnvironment environment={overview.environment} />
                <TopologyFlowLegend assets={overview.assets} />
              </div>
            )
          }
        >
          {topologyReady && overview ? (
            // 拓扑在上、功率与负荷曲线在下：同面板的两个区块，曲线吃掉面板剩余高度。
            <div className="flex min-h-0 flex-1 flex-col gap-2">
              <EnergyTopology nodes={topology} assets={overview.assets} onSelect={selectDevice} />
              <section aria-label="功率与负荷" className="flex min-h-0 flex-1 flex-col border-t border-divider pt-1.5">
                <header className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <div className="flex flex-wrap items-center gap-x-3">
                    <StageSubTitle>功率与负荷</StageSubTitle>
                    <PowerPeriodTabs value={powerPeriod} onChange={setPowerPeriod} />
                  </div>
                  <MoreLink to="/analytics/power" label="查看功率负荷分析" />
                </header>
                <div className="min-h-0 flex-1">
                  <PowerLoadChart
                    power={overview.power24h}
                    load={overview.load24h}
                    forecast={overview.forecast24h}
                    period={powerPeriod}
                  />
                </div>
              </section>
            </div>
          ) : (
            <p className="overview-loading grid min-h-[420px] place-items-center text-[16px] text-text-secondary">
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
