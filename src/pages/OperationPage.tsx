import { useEffect, useState } from 'react';
import { Activity, Radio, Thermometer, Zap } from 'lucide-react';
import { DashboardPanel, SectionTitle, StatusTag } from '../components/common';
import { TrendLineChart } from '../components/charts';
import { getDeviceDetail } from '../services';
import { useDashboardStore } from '../store';
import type { DeviceDetail } from '../types';
import { cn } from '../utils/cn';
import { createBoundedInterval } from '../utils/liveUpdate';

export function OperationPage() {
  const { siteId, topology, loading, load, refreshSeconds } = useDashboardStore();
  const [selectedId, setSelectedId] = useState<string>();
  const [detail, setDetail] = useState<DeviceDetail>();

  useEffect(() => {
    void load(siteId);
  }, [load, siteId]);

  useEffect(() => {
    if (!topology.some((device) => device.id === selectedId)) setSelectedId(topology[0]?.id);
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
    const stopPolling = createBoundedInterval(refreshDetail, refreshSeconds * 1_000);
    return () => {
      active = false;
      stopPolling();
    };
  }, [refreshSeconds, selectedId]);

  return (
    <main className="auxiliary-page min-h-full px-6 pb-7 pt-5 text-text max-lg:px-4">
      <div className="mb-4">
        <SectionTitle title="运行监控" subtitle="场站设备遥测与历史趋势 · 展示数据为本地模拟数据" />
      </div>
      <div className="grid grid-cols-[minmax(300px,0.72fr)_minmax(0,1.7fr)] gap-4 max-[1439px]:grid-cols-[minmax(280px,0.72fr)_minmax(0,1.4fr)] max-lg:grid-cols-1">
        <DashboardPanel
          className="auxiliary-panel rounded-md bg-surface"
          headerClassName="min-h-[40px] mb-4 pb-3 border-b border-border"
          title={<h2 className="m-0 text-[18px] font-[650] text-text">设备运行列表</h2>}
          action={
            <span className="live-badge inline-flex items-center gap-1.5 text-[12px] text-success">
              <i className="size-1.5 rounded-full bg-success" />每 {refreshSeconds} 秒更新
            </span>
          }
        >
          {loading && topology.length === 0 ? (
            <p role="status">正在加载设备数据…</p>
          ) : (
            <ul
              className="device-list m-0 grid max-h-[calc(100dvh-220px)] list-none overflow-auto p-0 max-lg:max-h-[400px]"
              aria-label="设备运行列表"
            >
              {topology.map((device) => (
                <li className="device-list__entry border-b border-border" key={device.id}>
                  <button
                    type="button"
                    className={cn(
                      'device-list__item flex min-h-[56px] w-full items-center justify-between gap-3 px-1 py-2.5 text-left text-text',
                      device.id === selectedId ? 'is-selected bg-primary-soft' : 'hover:bg-primary-soft',
                    )}
                    onClick={() => setSelectedId(device.id)}
                  >
                    <span className="grid gap-1">
                      <strong>{device.name}</strong>
                      <small className="text-[12px] text-text-muted">
                        {device.kind.toUpperCase()} · {device.id}
                      </small>
                    </span>
                    <span className="grid justify-items-end [font-variant-numeric:tabular-nums]">
                      {device.value ?? '—'} {device.unit ?? ''}
                      <StatusTag status={device.status} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanel>

        <DashboardPanel
          className="auxiliary-panel rounded-md bg-surface"
          headerClassName="min-h-[40px] mb-4 pb-3 border-b border-border"
          title={<h2 className="m-0 text-[18px] font-[650] text-text">{detail?.name ?? '设备'}运行趋势</h2>}
        >
          <div className="operation-metrics mb-4 grid grid-cols-4 gap-3 max-[680px]:grid-cols-2 max-lg:grid-cols-4 max-sm:grid-cols-2">
            {(
              [
                { Icon: Zap, label: '实时功率', value: `${detail?.measurements.powerKw ?? '—'} kW` },
                { Icon: Activity, label: '电流', value: `${detail?.measurements.currentA ?? '—'} A` },
                { Icon: Thermometer, label: '温度', value: `${detail?.measurements.temperatureC ?? '—'} ℃` },
                {
                  Icon: Radio,
                  label: '通信',
                  value: detail?.communications.connected ? '连接正常' : '连接中断',
                },
              ] as const
            ).map(({ Icon, label, value }) => (
              <span
                key={label}
                className="grid grid-cols-[auto_1fr] items-center gap-x-[7px] gap-y-[3px] rounded-sm border border-border bg-surface-raised p-3"
              >
                <Icon size={16} className="row-span-2 text-primary" />
                <small className="text-[12px] text-text-secondary">{label}</small>
                <strong className="text-[13px]">{value}</strong>
              </span>
            ))}
          </div>
          <TrendLineChart
            data={detail?.trend24h ?? []}
            title={`${detail?.name ?? '设备'}功率`}
            height={300}
            unit="kW"
          />
        </DashboardPanel>
      </div>
    </main>
  );
}
