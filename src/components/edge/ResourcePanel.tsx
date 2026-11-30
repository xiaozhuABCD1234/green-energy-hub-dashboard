import { Activity, Network, Thermometer, Zap } from 'lucide-react';
import type { EdgeNodeDetail } from '../../types';
import { DashboardPanel } from '../common';
import { cn } from '../../utils/cn';

interface GaugeDatum {
  label: string;
  value: number;
  helper: string;
  data: number[];
  tone: 'cyan' | 'purple' | 'green' | 'blue';
}

const toneStroke: Record<GaugeDatum['tone'], string> = {
  blue: 'gauge-tone-blue',
  purple: 'gauge-tone-purple',
  green: 'gauge-tone-green',
  cyan: 'gauge-tone-cyan',
};

const toneSparkline: Record<GaugeDatum['tone'], string> = {
  blue: 'gauge-tone-cyan',
  purple: 'gauge-tone-purple',
  green: 'gauge-tone-green',
  cyan: 'gauge-tone-cyan',
};

function ResourceGauge({ label, value, helper, data, tone }: GaugeDatum) {
  return (
    <article
      className={cn(
        'edge-gauge grid content-start justify-items-center gap-[2px] rounded-[10px] border border-border bg-surface-raised px-2.5 pb-2.5 pt-3.5',
      )}
      aria-label={`${label} ${value}% ${helper}`}
    >
      <div className="relative grid size-[94px] place-items-center">
        <svg viewBox="0 0 42 42" aria-hidden="true" className="absolute inset-0 size-full -rotate-90">
          <circle className="gauge-track" cx="21" cy="21" r="15.92" fill="none" strokeWidth="2" />
          <circle
            className={cn(toneStroke[tone], 'rounded-full')}
            cx="21"
            cy="21"
            r="15.92"
            pathLength="100"
            strokeDasharray={`${value} ${100 - value}`}
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <strong className="relative text-[22px] font-[680] text-text">{value.toFixed(1)}%</strong>
      </div>
      <h3 className="m-0 mt-[5px] text-[13px] text-text">{label}</h3>
      <p className="m-0 max-w-full truncate text-[12px] text-text-secondary">{helper}</p>
      <EdgeSparkline label={label} data={data} tone={tone} />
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

function EdgeSparkline({ label, data, tone }: { label: string; data: number[]; tone: GaugeDatum['tone'] }) {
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
      className="mt-[7px] block h-[38px] w-full overflow-visible"
      viewBox="0 0 160 42"
      role="img"
      aria-label={`${label}细线趋势，${recent.length} 个数据点，最新 ${recent.at(-1) ?? '无数据'}`}
      preserveAspectRatio="none"
    >
      <line x1="2" y1="39" x2="158" y2="39" className="spark-baseline" strokeWidth="1" />
      <polyline
        points={points}
        fill="none"
        strokeWidth="1.5"
        className={cn(toneSparkline[tone], '[vector-effect:non-scaling-stroke]')}
      />
    </svg>
  );
}

function RuntimeCard({ label, value, note, data, icon }: RuntimeCardProps) {
  const Icon = icon === 'temperature' ? Thermometer : icon === 'power' ? Zap : Network;
  return (
    <article className="min-w-0 rounded-lg border border-border bg-surface-raised p-2.5">
      <div className="flex items-start gap-2">
        <Icon size={15} className="mt-0.5 shrink-0 text-info" />
        <div className="min-w-0">
          <span className="block text-[12px] text-text-secondary">{label}</span>
          <strong
            className={cn(
              'my-0.5 block font-[650] text-text',
              icon === 'network' ? 'text-[13px] leading-[1.4]' : 'text-[16px]',
            )}
          >
            {value}
          </strong>
          <small className="block text-[12px] text-success">{note}</small>
        </div>
      </div>
      <EdgeSparkline label={`${label}运行`} data={data} tone={icon === 'network' ? 'green' : 'cyan'} />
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
      className="edge-panel edge-resource-panel rounded-lg border border-border bg-surface p-[18px] shadow-panel"
      headerClassName="min-h-[42px] mb-4 pb-3 border-b border-border"
      title={<h2 className="m-0 whitespace-nowrap text-[18px] font-[650] text-text">核心算力状态</h2>}
      action={
        <span className="inline-flex items-center gap-1.5 text-[12px] text-success">
          <i className="size-[7px] rounded-full bg-success" />
          实时采样
        </span>
      }
    >
      <div className="grid grid-cols-[minmax(0,2.2fr)_minmax(300px,0.9fr)] gap-4 max-[1199px]:grid-cols-1">
        <div className="grid grid-cols-4 gap-3 max-[1023px]:grid-cols-2">
          {gauges.map((gauge) => (
            <ResourceGauge key={gauge.label} {...gauge} />
          ))}
        </div>
        <aside className="rounded-[10px] border border-border bg-surface-raised p-[13px]">
          <div className="flex min-h-[28px] items-center gap-[7px] text-[13px] font-[620] text-text">
            <Activity size={15} className="text-info" />
            <span>节点运行态势</span>
          </div>
          <div className="mt-2 grid gap-2 max-[1199px]:grid-cols-3 max-[1023px]:grid-cols-1">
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
