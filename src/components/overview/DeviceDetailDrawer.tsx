import { formatDateTime } from '../../utils/format';

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog, Drawer, StatusTag } from '../common';
import { TrendLineChart } from '../charts';
import { simulateDispatch } from '../../services';
import type { DeviceDetail, DispatchRequest } from '../../types';

interface DeviceDetailDrawerProps {
  open: boolean;
  deviceId?: string;
  detail?: DeviceDetail;
  displayName?: string;
  onClose: () => void;
  onRecord: (record: Awaited<ReturnType<typeof simulateDispatch>>) => void;
}

export function DeviceDetailDrawer({
  open,
  deviceId,
  detail,
  displayName,
  onClose,
  onRecord,
}: DeviceDetailDrawerProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [dispatching, setDispatching] = useState(false);
  const [result, setResult] = useState<string>();
  const [strategy, setStrategy] = useState('削峰填谷');
  const [validMinutes, setValidMinutes] = useState(30);

  const title = `${displayName ?? detail?.name ?? '设备'}详情`;
  const request = useMemo<DispatchRequest | undefined>(
    () =>
      deviceId
        ? {
            deviceId,
            deviceName: displayName ?? detail?.name ?? deviceId,
            strategy,
            validMinutes,
          }
        : undefined,
    [detail?.name, deviceId, displayName, strategy, validMinutes],
  );

  const confirmDispatch = async () => {
    if (!request || dispatching) return;
    setDispatching(true);
    try {
      const record = await simulateDispatch(request);
      onRecord(record);
      setResult(`模拟记录已生成：${record.strategy} · ${record.validMinutes} 分钟`);
      setConfirmOpen(false);
    } catch (error: unknown) {
      setResult(error instanceof Error ? error.message : '模拟下发失败');
    } finally {
      setDispatching(false);
    }
  };

  return (
    <>
      <Drawer open={open} title={title} onClose={onClose}>
        <div className="device-drawer__body grid gap-4 text-[13px] text-text">
          {!detail && <p role="alert">暂无该设备详情，请稍后重试。</p>}
          {detail && (
            <>
              <section className="device-identity flex items-start justify-between gap-3 rounded-sm border border-border bg-surface-raised p-3">
                <div className="grid gap-1">
                  <span className="text-[12px] text-primary">设备身份</span>
                  <strong className="text-[18px]">{displayName ?? detail.name}</strong>
                  <small className="text-[12px] text-text-secondary">
                    {detail.id} · {detail.manufacturer}
                  </small>
                </div>
                <StatusTag status={detail.status} />
              </section>

              <section className="device-drawer__section">
                <h3 className="m-0 mb-2 text-[14px] text-text">实时测量</h3>
                <div className="measurement-grid grid grid-cols-3 gap-2">
                  <article className="rounded-sm border border-border bg-surface-raised p-2.5">
                    <span className="block text-[12px] text-text-secondary">有功功率</span>
                    <strong>{detail.measurements.powerKw}</strong>
                    <small>kW</small>
                  </article>
                  <article className="rounded-sm border border-border bg-surface-raised p-2.5">
                    <span className="block text-[12px] text-text-secondary">直流电压</span>
                    <strong>{detail.measurements.voltageV}</strong>
                    <small>V</small>
                  </article>
                  <article className="rounded-sm border border-border bg-surface-raised p-2.5">
                    <span className="block text-[12px] text-text-secondary">电流</span>
                    <strong>{detail.measurements.currentA}</strong>
                    <small>A</small>
                  </article>
                  <article className="rounded-sm border border-border bg-surface-raised p-2.5">
                    <span className="block text-[12px] text-text-secondary">设备温度</span>
                    <strong>{detail.measurements.temperatureC}</strong>
                    <small>℃</small>
                  </article>
                  {detail.measurements.socPercent !== undefined && (
                    <article className="rounded-sm border border-border bg-surface-raised p-2.5">
                      <span className="block text-[12px] text-text-secondary">SOC</span>
                      <strong>{detail.measurements.socPercent}</strong>
                      <small>%</small>
                    </article>
                  )}
                  {detail.kind === 'inverter' && detail.value !== undefined && detail.unit === '%' && (
                    <article className="rounded-sm border border-border bg-surface-raised p-2.5">
                      <span className="block text-[12px] text-text-secondary">转换效率</span>
                      <strong>{detail.value}</strong>
                      <small>{detail.unit}</small>
                    </article>
                  )}
                </div>
              </section>

              <section className="device-drawer__section device-drawer__trend rounded-sm border border-border bg-surface-raised p-2.5">
                <h3>24h 运行摘要</h3>
                <TrendLineChart
                  data={detail.trend24h}
                  title={`${displayName ?? detail.name}功率`}
                  unit="kW"
                  height={112}
                />
              </section>

              <section className="device-drawer__section">
                <h3 className="m-0 mb-2 text-[14px] text-text">设备告警</h3>
                {detail.alarms.length > 0 ? (
                  detail.alarms.map((alarm) => (
                    <article
                      className={`device-alarm device-alarm--${alarm.level} flex justify-between gap-2 border-l-2 border-warning bg-warning-soft p-2`}
                      key={alarm.id}
                    >
                      <strong>{alarm.message}</strong>
                      <time dateTime={alarm.occurredAt}>{formatDateTime(alarm.occurredAt)}</time>
                    </article>
                  ))
                ) : (
                  <p className="device-drawer__empty m-0 bg-surface-raised p-2 text-[12px] text-text-secondary">
                    当前无活动告警
                  </p>
                )}
              </section>

              <section className="device-drawer__section device-comms">
                <h3 className="m-0 mb-2 text-[14px] text-text">通信与固件</h3>
                <dl className="m-0 grid gap-px">
                  <div className="grid grid-cols-[100px_1fr] bg-surface-raised p-2">
                    <dt className="text-[12px] text-text-secondary">协议 / 地址</dt>
                    <dd className="m-0 text-[13px]">
                      {detail.communications.protocol} · {detail.communications.address}
                    </dd>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] bg-surface-raised p-2">
                    <dt className="text-[12px] text-text-secondary">链路质量</dt>
                    <dd className="m-0 text-[13px]">
                      {detail.communications.signalStrength}% · {detail.communications.connected ? '已连接' : '未连接'}
                    </dd>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] bg-surface-raised p-2">
                    <dt className="text-[12px] text-text-secondary">最后心跳</dt>
                    <dd className="m-0 text-[13px]">{formatDateTime(detail.communications.lastHeartbeat)}</dd>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] bg-surface-raised p-2">
                    <dt className="text-[12px] text-text-secondary">型号 / 固件</dt>
                    <dd className="m-0 text-[13px]">
                      {detail.model} · v{detail.firmwareVersion}
                    </dd>
                  </div>
                </dl>
              </section>

              {detail.edgeNodeId && (
                <Link
                  className="device-node-link inline-flex items-center justify-center rounded-sm border border-border bg-primary-soft px-3 py-[9px] text-primary no-underline"
                  to={`/edge-nodes/${detail.edgeNodeId}`}
                >
                  进入节点监控
                </Link>
              )}
            </>
          )}
          {deviceId && (
            <section className="device-drawer__section demo-controls rounded-sm border border-border bg-surface-raised p-3">
              <header className="flex items-center justify-between">
                <div>
                  <h3 className="m-0 mt-[2px] text-[14px] text-text">演示控制</h3>
                </div>
                <i className="not-italic rounded-[2px] border border-warning/40 px-1.5 py-[2px] text-[12px] text-warning">
                  仅模拟
                </i>
              </header>
              <div className="demo-controls__fields grid grid-cols-2 gap-2">
                <label className="grid gap-1 text-[12px] text-text-secondary">
                  调度策略
                  <select
                    value={strategy}
                    onChange={(event) => setStrategy(event.target.value)}
                    className="min-h-[36px] w-full rounded-sm border border-border bg-surface p-1.5 text-[13px] text-text"
                  >
                    <option>削峰填谷</option>
                    <option>光伏消纳优先</option>
                    <option>需量控制</option>
                  </select>
                </label>
                <label className="grid gap-1 text-[12px] text-text-secondary">
                  有效时长
                  <select
                    value={validMinutes}
                    onChange={(event) => setValidMinutes(Number(event.target.value))}
                    className="min-h-[36px] w-full rounded-sm border border-border bg-surface p-1.5 text-[13px] text-text"
                  >
                    <option value={15}>15 分钟</option>
                    <option value={30}>30 分钟</option>
                    <option value={60}>60 分钟</option>
                  </select>
                </label>
              </div>
              <button
                type="button"
                className="demo-controls__submit mt-[9px] min-h-[36px] w-full rounded-sm border border-primary-strong bg-primary-strong p-2 text-[13px] text-white"
                onClick={() => setConfirmOpen(true)}
              >
                模拟下发策略
              </button>
              {result && (
                <p className="demo-controls__result m-0 mt-2 text-[12px] text-success" role="status">
                  {result}
                </p>
              )}
            </section>
          )}
        </div>
      </Drawer>
      <ConfirmDialog
        open={confirmOpen}
        title="确认模拟下发"
        confirmLabel={dispatching ? '生成记录中…' : '确认模拟'}
        onCancel={() => !dispatching && setConfirmOpen(false)}
        onConfirm={() => {
          void confirmDispatch();
        }}
      >
        <p>
          <strong>演示模式</strong>
        </p>
        <dl className="confirm-summary my-3 grid gap-px overflow-hidden rounded-sm border border-border">
          <div>
            <dt>目标设备</dt>
            <dd>{request?.deviceName}</dd>
          </div>
          <div>
            <dt>调度策略</dt>
            <dd>{request?.strategy}</dd>
          </div>
          <div>
            <dt>有效时长</dt>
            <dd>{request?.validMinutes} 分钟</dd>
          </div>
        </dl>
        <p>
          当前系统<strong>未连接真实设备</strong>。确认后将等待约 1 秒，仅生成一条模拟下发记录，不会控制现场设备。
        </p>
      </ConfirmDialog>
    </>
  );
}
