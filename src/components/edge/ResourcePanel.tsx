import { Activity, Network, Thermometer, Zap } from 'lucide-react';
import type { EdgeNodeDetail } from '../../types';
import { DashboardPanel } from '../common';

interface GaugeDatum {
  label: string;
  value: number;
  helper: string;
  data: number[];
  tone: 'cyan' | 'purple' | 'green' | 'blue';
}

function ResourceGauge({ label, value, helper, data, tone }: GaugeDatum) {
  return (
    <article className={`edge-gauge edge-gauge--${tone}`} aria-label={`${label} ${value}% ${helper}`}>
      <div className="edge-gauge__ring">
        <svg viewBox="0 0 42 42" aria-hidden="true">
          <circle className="edge-gauge__track" cx="21" cy="21" r="15.92" />
          <circle
            className="edge-gauge__value"
            cx="21"
            cy="21"
            r="15.92"
            pathLength="100"
            strokeDasharray={`${value} ${100 - value}`}
          />
        </svg>
        <strong>{value.toFixed(1)}%</strong>
      </div>
      <h3>{label}</h3>
      <p>{helper}</p>
      <EdgeSparkline label={label} data={data} />
    </article>
  );
}

interface RuntimeCardProps {
  label: string;
  value: string;
  note: string;
  data: number[];
  icon: 'temperature' | 'power' | 'network';
}

function EdgeSparkline({ label, data }: { label: string; data: number[] }) {
  const recent = data.slice(-20);
  const minimum = Math.min(...recent);
  const maximum = Math.max(...recent);
  const range = Math.max(1, maximum - minimum);
  const points = recent
    .map((value, index) => {
      const x = recent.length <= 1 ? 2 : 2 + index * (156 / (recent.length - 1));
      const y = 38 - ((value - minimum) / range) * 34;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      className="edge-runtime-sparkline"
      viewBox="0 0 160 42"
      role="img"
      aria-label={`${label}细线趋势，${recent.length} 个数据点，最新 ${recent.at(-1) ?? '无数据'}`}
      preserveAspectRatio="none"
    >
      <line x1="2" y1="39" x2="158" y2="39" />
      <polyline points={points} />
    </svg>
  );
}

function RuntimeCard({ label, value, note, data, icon }: RuntimeCardProps) {
  const Icon = icon === 'temperature' ? Thermometer : icon === 'power' ? Zap : Network;
  return (
    <article className="edge-runtime-card">
      <div className="edge-runtime-card__value">
        <Icon size={15} />
        <div>
          <span>{label}</span>
          <strong>{value}</strong>
          <small>{note}</small>
        </div>
      </div>
      <EdgeSparkline label={`${label}运行`} data={data} />
    </article>
  );
}

export function ResourcePanel({ node }: { node: EdgeNodeDetail }) {
  const { resources, runtime, trends } = node;
  const gauges: GaugeDatum[] = [
    {
      label: 'CPU利用率',
      value: resources.cpuPercent,
      helper: `${resources.cpuEquivalentCores} / ${resources.cpuTotalCores} 核`,
      data: trends.cpuPercent,
      tone: 'blue',
    },
    {
      label: 'NPU利用率',
      value: resources.npuPercent,
      helper: resources.npuModel,
      data: trends.npuPercent,
      tone: 'purple',
    },
    {
      label: '内存占用',
      value: resources.memoryPercent,
      helper: `${resources.memoryUsedGb} / ${resources.memoryTotalGb} GB`,
      data: trends.memoryPercent,
      tone: 'green',
    },
    {
      label: '存储占用',
      value: resources.storagePercent,
      helper: `${resources.storageUsedGb} / ${resources.storageTotalGb} GB`,
      data: trends.storagePercent,
      tone: 'cyan',
    },
  ];

  return (
    <DashboardPanel
      className="edge-panel edge-resource-panel"
      title={<h2>核心算力状态</h2>}
      action={
        <span className="edge-live-mark">
          <i />
          实时采样
        </span>
      }
    >
      <div className="edge-resource-layout">
        <div className="edge-gauge-grid">
          {gauges.map((gauge) => (
            <ResourceGauge key={gauge.label} {...gauge} />
          ))}
        </div>
        <aside className="edge-runtime-block">
          <div className="edge-runtime-title">
            <Activity size={15} />
            <span>节点运行态势</span>
          </div>
          <div className="edge-runtime-grid">
            <RuntimeCard
              label="芯片温度"
              value={`${runtime.temperatureC}°C`}
              note="温控正常"
              data={trends.temperatureC}
              icon="temperature"
            />
            <RuntimeCard
              label="实时功耗"
              value={`${runtime.powerWatts} W`}
              note="能效稳定"
              data={trends.powerWatts}
              icon="power"
            />
            <RuntimeCard
              label="网络吞吐"
              value={`上行 ${runtime.uplinkMbps} Mbps / 下行 ${runtime.downlinkMbps} Mbps`}
              note="链路在线"
              data={trends.networkMbps}
              icon="network"
            />
          </div>
        </aside>
      </div>
    </DashboardPanel>
  );
}
