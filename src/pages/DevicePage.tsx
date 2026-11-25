import { useEffect, useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import {
  DashboardPanel,
  Drawer,
  SectionTitle,
  StatusTag,
} from "../components/common";
import { getDeviceDetail } from "../services";
import { useDashboardStore } from "../store";
import type { DeviceDetail } from "../types";

const statusFilters = ["all", "online", "warning", "offline", "fault"] as const;
type StatusFilter = (typeof statusFilters)[number];

const normalizeStatusFilter = (value: string | null): StatusFilter =>
  statusFilters.includes(value as StatusFilter)
    ? (value as StatusFilter)
    : "all";

export function DevicePage() {
  const { siteId, topology, loading, load } = useDashboardStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = normalizeStatusFilter(searchParams.get("status"));
  const [detail, setDetail] = useState<DeviceDetail>();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    void load(siteId);
  }, [load, siteId]);

  const filteredDevices = useMemo(
    () =>
      topology.filter(
        (device) =>
          statusFilter === "all" || String(device.status) === statusFilter,
      ),
    [statusFilter, topology],
  );

  const changeStatusFilter = (nextStatus: StatusFilter) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextStatus === "all") nextParams.delete("status");
    else nextParams.set("status", nextStatus);
    setSearchParams(nextParams);
  };

  const openDetail = async (deviceId: string) => {
    setDetail(await getDeviceDetail(deviceId));
    setDrawerOpen(true);
  };

  return (
    <main className="auxiliary-page">
      <SectionTitle
        as="h1"
        title="设备管理"
        subtitle="设备台账、状态筛选与遥测详情"
      />
      <DashboardPanel
        className="auxiliary-panel auxiliary-card"
        title={<h2>设备台账</h2>}
        action={
          <label className="filter-control auxiliary-toolbar">
            设备状态筛选
            <select
              aria-label="设备状态筛选"
              value={statusFilter}
              onChange={(event) =>
                changeStatusFilter(event.target.value as StatusFilter)
              }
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
        <div className="data-table-wrap">
          <table className="data-table">
            <caption className="visually-hidden">设备台账</caption>
            <thead>
              <tr>
                <th>设备名称</th>
                <th>类型</th>
                <th>设备编号</th>
                <th>状态</th>
                <th>当前值</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredDevices.map((device) => (
                <tr key={device.id}>
                  <td>{device.name}</td>
                  <td>{device.kind.toUpperCase()}</td>
                  <td>{device.id}</td>
                  <td>
                    <StatusTag status={device.status} />
                  </td>
                  <td>
                    {device.value ?? "—"} {device.unit ?? ""}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="table-action"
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
                  <td colSpan={6} className="empty-cell">
                    当前筛选条件下没有设备
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </DashboardPanel>

      <Drawer
        open={drawerOpen}
        title="设备详情"
        onClose={() => setDrawerOpen(false)}
      >
        {detail && (
          <div className="detail-stack">
            <div className="detail-identity">
              <div>
                <span>{detail.kind.toUpperCase()}</span>
                <h3>{detail.name}</h3>
                <p>
                  {detail.manufacturer} · {detail.model}
                </p>
              </div>
              <StatusTag status={detail.status} />
            </div>
            <dl className="detail-grid">
              <div>
                <dt>实时功率</dt>
                <dd>{detail.measurements.powerKw} kW</dd>
              </div>
              <div>
                <dt>电压</dt>
                <dd>{detail.measurements.voltageV} V</dd>
              </div>
              <div>
                <dt>电流</dt>
                <dd>{detail.measurements.currentA} A</dd>
              </div>
              <div>
                <dt>温度</dt>
                <dd>{detail.measurements.temperatureC} ℃</dd>
              </div>
              <div>
                <dt>通信协议</dt>
                <dd>{detail.communications.protocol}</dd>
              </div>
              <div>
                <dt>固件版本</dt>
                <dd>{detail.firmwareVersion}</dd>
              </div>
            </dl>
            <p className="data-provenance">
              以上为本地模拟遥测，不代表真实设备状态。
            </p>
          </div>
        )}
      </Drawer>
    </main>
  );
}
