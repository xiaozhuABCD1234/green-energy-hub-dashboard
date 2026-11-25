import { useEffect, useState } from "react";
import { Activity, Radio, Thermometer, Zap } from "lucide-react";
import { DashboardPanel, SectionTitle, StatusTag } from "../components/common";
import { TrendLineChart } from "../components/charts";
import { getDeviceDetail } from "../services";
import { useDashboardStore } from "../store";
import type { DeviceDetail } from "../types";
import { createBoundedInterval } from "../utils/liveUpdate";

export function OperationPage() {
  const { siteId, topology, loading, load, refreshSeconds } =
    useDashboardStore();
  const [selectedId, setSelectedId] = useState<string>();
  const [detail, setDetail] = useState<DeviceDetail>();

  useEffect(() => {
    void load(siteId);
  }, [load, siteId]);

  useEffect(() => {
    if (!topology.some((device) => device.id === selectedId))
      setSelectedId(topology[0]?.id);
  }, [selectedId, topology]);

  useEffect(() => {
    let active = true;
    if (!selectedId) {
      setDetail(undefined);
      return;
    }
    const refreshDetail = () => {
      void getDeviceDetail(selectedId).then((nextDetail) => {
        if (active) setDetail(nextDetail);
      });
    };
    refreshDetail();
    const stopPolling = createBoundedInterval(
      refreshDetail,
      refreshSeconds * 1_000,
    );
    return () => {
      active = false;
      stopPolling();
    };
  }, [refreshSeconds, selectedId]);

  return (
    <main className="auxiliary-page">
      <SectionTitle
        as="h1"
        title="运行监控"
        subtitle="场站设备遥测与历史趋势 · 展示数据为本地模拟数据"
      />
      <div className="auxiliary-grid auxiliary-grid--split">
        <DashboardPanel
          className="auxiliary-panel auxiliary-card"
          title={<h2>设备运行列表</h2>}
          action={
            <span className="live-badge">
              <i />每 {refreshSeconds} 秒更新
            </span>
          }
        >
          {loading && topology.length === 0 ? (
            <p role="status">正在加载设备数据…</p>
          ) : (
            <ul className="device-list" aria-label="设备运行列表">
              {topology.map((device) => (
                <li className="device-list__entry" key={device.id}>
                  <button
                    type="button"
                    className={
                      device.id === selectedId
                        ? "device-list__item is-selected"
                        : "device-list__item"
                    }
                    onClick={() => setSelectedId(device.id)}
                  >
                    <span>
                      <strong>{device.name}</strong>
                      <small>
                        {device.kind.toUpperCase()} · {device.id}
                      </small>
                    </span>
                    <span>
                      {device.value ?? "—"} {device.unit ?? ""}
                      <StatusTag status={device.status} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanel>

        <DashboardPanel
          className="auxiliary-panel auxiliary-card auxiliary-panel--trend"
          title={<h2>{detail?.name ?? "设备"}运行趋势</h2>}
        >
          <div className="operation-metrics">
            <span>
              <Zap size={16} />
              <small>实时功率</small>
              <strong>{detail?.measurements.powerKw ?? "—"} kW</strong>
            </span>
            <span>
              <Activity size={16} />
              <small>电流</small>
              <strong>{detail?.measurements.currentA ?? "—"} A</strong>
            </span>
            <span>
              <Thermometer size={16} />
              <small>温度</small>
              <strong>{detail?.measurements.temperatureC ?? "—"} ℃</strong>
            </span>
            <span>
              <Radio size={16} />
              <small>通信</small>
              <strong>
                {detail?.communications.connected ? "连接正常" : "连接中断"}
              </strong>
            </span>
          </div>
          <TrendLineChart
            data={detail?.trend24h ?? []}
            title={`${detail?.name ?? "设备"}功率`}
            height={300}
            unit="kW"
          />
        </DashboardPanel>
      </div>
    </main>
  );
}
