import { useEffect, useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DashboardPanel, Drawer, SectionTitle, StatusTag } from '../components/common';
import { getDeviceDetail } from '../services';
import { useDashboardStore } from '../store';
import type { DeviceDetail } from '../types';

const statusFilters = ['all', 'online', 'warning', 'offline', 'fault'] as const;
type StatusFilter = (typeof statusFilters)[number];

const normalizeStatusFilter = (value: string | null): StatusFilter =>
  statusFilters.includes(value as StatusFilter) ? (value as StatusFilter) : 'all';

export function DevicePage() {
  const { siteId, topology, loading, load } = useDashboardStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = normalizeStatusFilter(searchParams.get('status'));
  const [detail, setDetail] = useState<DeviceDetail>();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    void load(siteId);
  }, [load, siteId]);

  const filteredDevices = useMemo(
    () => topology.filter((device) => statusFilter === 'all' || String(device.status) === statusFilter),
    [statusFilter, topology],
  );

  const changeStatusFilter = (nextStatus: StatusFilter) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextStatus === 'all') nextParams.delete('status');
    else nextParams.set('status', nextStatus);
    setSearchParams(nextParams);
  };

  const openDetail = async (deviceId: string) => {
    setDetail(await getDeviceDetail(deviceId));
    setDrawerOpen(true);
  };

  return (
    <main className="auxiliary-page min-h-full px-6 pb-7 pt-5 text-text max-lg:px-4">
      <div className="mb-4">
        <SectionTitle title="设备管理" subtitle="设备台账、状态筛选与遥测详情" />
      </div>
      <DashboardPanel
        className="auxiliary-panel rounded-md bg-surface"
        headerClassName="min-h-[40px] mb-4 pb-3 border-b border-border"
        title={<h2 className="m-0 text-[18px] font-[650] text-text">设备台账</h2>}
        action={
          <label className="inline-flex items-center gap-2 text-[13px] text-text-secondary">
            设备状态筛选
            <select
              aria-label="设备状态筛选"
              value={statusFilter}
              onChange={(event) => changeStatusFilter(event.target.value as StatusFilter)}
              className="min-h-[36px] rounded-sm border border-border bg-surface py-1.5 pl-2.5 pr-[30px] text-text"
            >
              <option value="all">全部状态</option>
              <option value="online">在线</option>
              <option value="warning">告警</option>
              <option value="offline">离线</option>
              <option value="fault">故障</option>
            </select>
          </label>
        }
      >
        <div className="data-table-wrap w-full overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-[13px]">
            <caption className="visually-hidden">设备台账</caption>
            <thead>
              <tr>
                <th className="whitespace-nowrap border-b border-border bg-surface-raised px-3 py-[11px] text-left font-semibold text-text-secondary">
                  设备名称
                </th>
                <th className="whitespace-nowrap border-b border-border bg-surface-raised px-3 py-[11px] text-left font-semibold text-text-secondary">
                  类型
                </th>
                <th className="whitespace-nowrap border-b border-border bg-surface-raised px-3 py-[11px] text-left font-semibold text-text-secondary">
                  设备编号
                </th>
                <th className="whitespace-nowrap border-b border-border bg-surface-raised px-3 py-[11px] text-left font-semibold text-text-secondary">
                  状态
                </th>
                <th className="whitespace-nowrap border-b border-border bg-surface-raised px-3 py-[11px] text-left font-semibold text-text-secondary">
                  当前值
                </th>
                <th className="whitespace-nowrap border-b border-border bg-surface-raised px-3 py-[11px] text-left font-semibold text-text-secondary">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredDevices.map((device) => (
                <tr key={device.id} className="hover:bg-surface-raised">
                  <td className="border-b border-border p-3">{device.name}</td>
                  <td className="border-b border-border p-3">{device.kind.toUpperCase()}</td>
                  <td className="border-b border-border p-3">{device.id}</td>
                  <td className="border-b border-border p-3">
                    <StatusTag status={device.status} />
                  </td>
                  <td className="border-b border-border p-3">
                    {device.value ?? '—'} {device.unit ?? ''}
                  </td>
                  <td className="border-b border-border p-3">
                    <button
                      type="button"
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-sm border border-border bg-white px-[9px] py-[5px] text-primary"
                      aria-label={`查看${device.name}详情`}
                      onClick={() => void openDetail(device.id)}
                    >
                      <Eye size={14} />
                      详情
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && filteredDevices.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-7 text-center text-text-secondary">
                    当前筛选条件下没有设备
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </DashboardPanel>

      <Drawer open={drawerOpen} title="设备详情" onClose={() => setDrawerOpen(false)}>
        {detail && (
          <div className="grid gap-4 text-[13px] text-text">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[12px] text-primary">{detail.kind.toUpperCase()}</span>
                <h3 className="my-1 text-[18px]">{detail.name}</h3>
                <p className="m-0 text-[12px] text-text-secondary">
                  {detail.manufacturer} · {detail.model}
                </p>
              </div>
              <StatusTag status={detail.status} />
            </div>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border max-[680px]:grid-cols-1">
              {(
                [
                  ['实时功率', `${detail.measurements.powerKw} kW`],
                  ['电压', `${detail.measurements.voltageV} V`],
                  ['电流', `${detail.measurements.currentA} A`],
                  ['温度', `${detail.measurements.temperatureC} ℃`],
                  ['通信协议', detail.communications.protocol],
                  ['固件版本', detail.firmwareVersion],
                ] as const
              ).map(([label, content]) => (
                <div key={label} className="bg-surface-raised p-2.5">
                  <dt className="text-[12px] text-text-secondary">{label}</dt>
                  <dd className="m-0 mt-[5px] text-[13px]">{content}</dd>
                </div>
              ))}
            </dl>
            <p className="demo-disclaimer rounded-sm border border-[#f5dfb8] bg-warning-soft px-3 py-2.5 text-[12px] leading-[1.6] text-[#8a5910]">
              以上为本地模拟遥测，不代表真实设备状态。
            </p>
          </div>
        )}
      </Drawer>
    </main>
  );
}
