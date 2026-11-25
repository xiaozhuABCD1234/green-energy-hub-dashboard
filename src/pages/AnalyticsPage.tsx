import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BarTrendChart, TrendLineChart } from "../components/charts";
import { DashboardPanel, MetricCard, SectionTitle } from "../components/common";
import { getOverviewData } from "../services";
import { useDashboardStore } from "../store";
import type { OverviewData } from "../types";

type AnalyticsSection = "generation" | "power" | "revenue";

const isSection = (value: string | undefined): value is AnalyticsSection =>
  value === "generation" || value === "power" || value === "revenue";

export function AnalyticsPage() {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const siteId = useDashboardStore((state) => state.siteId);
  const [data, setData] = useState<OverviewData>();
  const activeSection: AnalyticsSection = isSection(section)
    ? section
    : "generation";

  useEffect(() => {
    let active = true;
    void getOverviewData(siteId).then((nextData) => {
      if (active) setData(nextData);
    });
    return () => {
      active = false;
    };
  }, [siteId]);

  const selectSection = (nextSection: AnalyticsSection) =>
    navigate(`/analytics/${nextSection}`);

  return (
    <main className="auxiliary-page">
      <SectionTitle
        as="h1"
        title="数据分析"
        subtitle="发电、负荷与收益数据对比"
      />
      <DashboardPanel
        className="auxiliary-panel auxiliary-card"
        title={<h2>能源数据分析</h2>}
      >
        <div
          className="analytics-tabs"
          role="tablist"
          aria-label="数据分析维度"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "generation"}
            onClick={() => selectSection("generation")}
          >
            发电分析
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "power"}
            onClick={() => selectSection("power")}
          >
            功率与负荷
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "revenue"}
            onClick={() => selectSection("revenue")}
          >
            收益分析
          </button>
        </div>

        {activeSection === "generation" && (
          <div className="analytics-content" role="tabpanel">
            <div className="analytics-metrics">
              <MetricCard
                label="今日发电量"
                value={
                  data?.todayValues
                    .find((item) => item.id === "generation")
                    ?.value.toFixed(1) ?? "—"
                }
                unit="kWh"
                tone="positive"
              />
              <MetricCard
                label="装机容量"
                value={data?.assets.pvCapacityMw ?? "—"}
                unit="MW"
              />
              <MetricCard
                label="辐照度"
                value={data?.environment.irradianceWm2 ?? "—"}
                unit="W/m²"
              />
            </div>
            <BarTrendChart
              data={data?.generation7d ?? []}
              title="近 7 日发电量"
              height={320}
              unit="kWh"
            />
          </div>
        )}
        {activeSection === "power" && (
          <div className="analytics-content" role="tabpanel">
            <div className="chart-pair">
              <div>
                <h3>光伏功率</h3>
                <TrendLineChart
                  data={data?.power24h ?? []}
                  title="光伏功率"
                  height={280}
                  unit="kW"
                />
              </div>
              <div>
                <h3>负荷功率</h3>
                <TrendLineChart
                  data={data?.load24h ?? []}
                  title="负荷功率"
                  height={280}
                  unit="kW"
                />
              </div>
            </div>
          </div>
        )}
        {activeSection === "revenue" && (
          <div className="analytics-content" role="tabpanel">
            <div className="analytics-metrics">
              <MetricCard
                label="今日收益"
                value={
                  data?.todayValues
                    .find((item) => item.id === "revenue")
                    ?.value.toLocaleString("zh-CN") ?? "—"
                }
                unit="元"
                tone="positive"
              />
              <MetricCard
                label="绿电收益占比"
                value={data?.revenueComposition[0]?.value ?? "—"}
                unit="%"
              />
              <MetricCard
                label="碳收益占比"
                value={data?.revenueComposition[2]?.value ?? "—"}
                unit="%"
              />
            </div>
            <BarTrendChart
              data={data?.revenue7d ?? []}
              title="近 7 日收益"
              height={320}
              unit="元"
            />
          </div>
        )}
      </DashboardPanel>
    </main>
  );
}
