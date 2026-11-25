import { useEffect, useState, type PropsWithChildren } from "react";
import { Link } from "react-router-dom";
import { Bell, ChevronRight } from "lucide-react";
import { DashboardPanel, StateNotice } from "../components/common";
import {
  DeviceDetailDrawer,
  DeviceStatusPanel,
  DispatchOverview,
  EnergyTopology,
  GenerationChart,
  OverviewAlarmPanel,
  OverviewMetricStrip,
  PowerLoadChart,
  RevenueChart,
} from "../components/overview";
import {
  applyOverviewAlarmTick,
  applySummaryTick,
  getDeviceDetail,
  getOverviewData,
} from "../services";
import { useDashboardStore } from "../store";
import type { DeviceDetail, OverviewData, SystemSummary } from "../types";
import { createBoundedInterval } from "../utils/liveUpdate";
import "../styles/overview.scss";

const nextTrendLabel = (label: string): string => {
  const hour = /^(\d{2}):00$/.exec(label);
  if (hour) return `${String((Number(hour[1]) + 1) % 24).padStart(2, "0")}:00`;
  const sequence = /^(.*?)(\d+)$/.exec(label);
  return sequence ? `${sequence[1]}${Number(sequence[2]) + 1}` : label;
};

const advanceTrend = (
  points: OverviewData["power24h"],
  limit: number,
  maximum: number,
  random: () => number = Math.random,
): OverviewData["power24h"] => {
  const last = points.at(-1);
  if (!last) return points;
  const delta = Math.max(1, Math.abs(last.value) * 0.015) * (random() * 2 - 1);
  const value = Number(
    Math.min(maximum, Math.max(0, last.value + delta)).toFixed(1),
  );
  return [
    ...points.slice(-(limit - 1)),
    { time: nextTrendLabel(last.time), value },
  ];
};

const applyOverviewTrendTick = (
  data: OverviewData,
  summary: SystemSummary,
): OverviewData => ({
  ...data,
  power24h: advanceTrend(data.power24h, 24, summary.pvPowerKw * 1.2),
  load24h: advanceTrend(data.load24h, 24, summary.loadPowerKw * 1.2),
  forecast24h: advanceTrend(data.forecast24h, 24, summary.pvPowerKw * 1.2),
  generation7d: advanceTrend(data.generation7d, 7, summary.pvPowerKw * 5),
  revenue7d: advanceTrend(data.revenue7d, 7, summary.todayRevenue * 1.2),
});

function WidgetTitle({ children }: PropsWithChildren) {
  return <h2 className="overview-widget-title">{children}</h2>;
}

function MoreLink({ to, label }: { to: string; label: string }) {
  return (
    <Link className="panel-more" to={to} aria-label={label}>
      更多 <ChevronRight size={12} />
    </Link>
  );
}

export function OverviewPage() {
  const {
    siteId,
    summary,
    topology,
    drawer,
    loading,
    error,
    load,
    openDrawer,
    closeDrawer,
    appendDemoDispatch,
  } = useDashboardStore();
  const [overview, setOverview] = useState<OverviewData>();
  const [overviewError, setOverviewError] = useState<string>();
  const [liveSummary, setLiveSummary] = useState<SystemSummary>();
  const [selectedName, setSelectedName] = useState<string>();
  const [selectedDetail, setSelectedDetail] = useState<DeviceDetail>();
  const [deviceDetails, setDeviceDetails] = useState<
    Record<string, DeviceDetail>
  >({});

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
        if (active)
          setOverviewError(
            nextError instanceof Error ? nextError.message : "总览数据加载失败",
          );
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
    void Promise.all(
      topology.map(
        async (node) => [node.id, await getDeviceDetail(node.id)] as const,
      ),
    ).then((entries) => {
      if (!active) return;
      setDeviceDetails(
        entries.reduce<Record<string, DeviceDetail>>(
          (details, [id, detail]) => {
            if (detail) details[id] = detail;
            return details;
          },
          {},
        ),
      );
    });
    return () => {
      active = false;
    };
  }, [topology]);
  useEffect(
    () =>
      createBoundedInterval(() => {
        setLiveSummary((current) =>
          current ? applySummaryTick(current) : current,
        );
      }, 2_000),
    [],
  );
  useEffect(() => {
    if (!summary) return;
    return createBoundedInterval(() => {
      setOverview((current) =>
        current ? applyOverviewTrendTick(current, summary) : current,
      );
    }, 5_000);
  }, [summary]);
  useEffect(
    () =>
      createBoundedInterval(() => {
        setOverview((current) =>
          current ? applyOverviewAlarmTick(current) : current,
        );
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
  const topologyReady =
    topology.length > 0 && topology.every((node) => deviceDetails[node.id]);
  const retry = () => {
    void load(siteId);
    void getOverviewData(siteId)
      .then(setOverview)
      .catch(() => setOverviewError("总览数据加载失败"));
  };

  if (error || overviewError) {
    return (
      <main className="overview-page">
        <StateNotice
          type="error"
          description={error ?? overviewError}
          action={retry}
        />
      </main>
    );
  }

  return (
    <main className="overview-page" aria-label="综合能源总览">
      <div className="overview-layout">
        <div className="overview-left-column">
          <DashboardPanel
            className="overview-panel overview-panel--summary"
            title={<WidgetTitle>系统运行概览</WidgetTitle>}
            action={
              <span className="live-badge">
                <i />
                实时
              </span>
            }
          >
            {activeSummary ? (
              <OverviewMetricStrip summary={activeSummary} />
            ) : (
              <p className="overview-loading">
                {loading ? "正在连接园区数据…" : "等待园区数据"}
              </p>
            )}
          </DashboardPanel>

          <DashboardPanel
            className="overview-panel overview-panel--power"
            title={<WidgetTitle>功率与负荷</WidgetTitle>}
            action={<MoreLink to="/analytics/power" label="查看功率负荷分析" />}
          >
            <PowerLoadChart
              power={overview?.power24h ?? []}
              load={overview?.load24h ?? []}
              forecast={overview?.forecast24h ?? []}
            />
          </DashboardPanel>

          <DashboardPanel
            className="overview-panel overview-panel--devices"
            title={<WidgetTitle>设备状态</WidgetTitle>}
            action={<MoreLink to="/devices" label="查看全部设备" />}
          >
            <DeviceStatusPanel
              total={activeSummary?.totalDevices ?? 0}
              online={activeSummary?.onlineDevices ?? 0}
              warnings={
                activeSummary?.warningCount ?? activeSummary?.alarmCount ?? 0
              }
            />
          </DashboardPanel>
        </div>

        <div className="overview-center-column">
          <DashboardPanel
            className="overview-panel overview-panel--topology"
            title={<WidgetTitle>源网荷储协同</WidgetTitle>}
            action={
              <div className="topology-legend" aria-label="能源流图例">
                <span>
                  <i className="topology-legend__pv" />
                  光伏
                </span>
                <span>
                  <i className="topology-legend__storage" />
                  储能
                </span>
                <span>
                  <i className="topology-legend__grid" />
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
              <p className="overview-loading overview-loading--center">
                正在构建园区能源拓扑…
              </p>
            )}
          </DashboardPanel>
        </div>

        <div className="overview-right-column">
          <DashboardPanel
            className="overview-panel overview-panel--generation"
            title={<WidgetTitle>近 7 日发电量</WidgetTitle>}
            action={
              <MoreLink to="/analytics/generation" label="查看发电量分析" />
            }
          >
            <GenerationChart data={overview?.generation7d ?? []} />
          </DashboardPanel>

          <DashboardPanel
            className="overview-panel overview-panel--revenue"
            title={<WidgetTitle>运行收益</WidgetTitle>}
            action={<MoreLink to="/analytics/revenue" label="查看收益分析" />}
          >
            <RevenueChart
              data={overview?.revenue7d ?? []}
              composition={overview?.revenueComposition ?? []}
            />
          </DashboardPanel>

          <DashboardPanel
            className="overview-panel overview-panel--alarms"
            title={<WidgetTitle>实时告警</WidgetTitle>}
            action={
              <Link
                className="notification-link"
                to="/alarms?view=notifications"
                aria-label="查看告警通知"
              >
                <Bell size={15} />
                <span>{activeSummary?.alarmCount ?? 0}</span>
              </Link>
            }
          >
            <OverviewAlarmPanel alarms={overview?.alarms ?? []} />
          </DashboardPanel>
        </div>

        <section className="overview-dispatch-row">
          <DispatchOverview values={overview?.todayValues ?? []} />
        </section>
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
