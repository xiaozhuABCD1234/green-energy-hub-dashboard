import { useEffect, useState } from 'react';
import { Droplets, MapPin, Thermometer } from 'lucide-react';
import { useParams } from 'react-router-dom';
import {
  BusinessTaskBand,
  EdgeDrawers,
  EdgeHeader,
  EdgeTrendGrid,
  InferenceModelPanel,
  NodeSidebar,
  ResourcePanel,
} from '../components/edge';
import { StateNotice } from '../components/common';
import { applyEdgeMetricTick, applyEdgeNodeTick, getEdgeNode } from '../services';
import type { BusinessTask, EdgeNodeDetail, ModelDeployment } from '../types';
import { formatDateTime } from '../utils/format';
import { createBoundedInterval } from '../utils/liveUpdate';

export function EdgeNodePage() {
  const { nodeId = 'edge-01' } = useParams<{ nodeId: string }>();
  const [node, setNode] = useState<EdgeNodeDetail>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [refreshSeconds, setRefreshSeconds] = useState(5);
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h'>('1h');
  const [selectedModel, setSelectedModel] = useState<ModelDeployment>();
  const [selectedBusinessTask, setSelectedBusinessTask] = useState<BusinessTask>();
  const [healthOpen, setHealthOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const activeNodeId = node?.id;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(undefined);
    void getEdgeNode(nodeId)
      .then((result) => {
        if (!active) return;
        if (!result) {
          setError(`未找到边缘节点 ${nodeId}`);
          return;
        }
        setNode(result);
      })
      .catch((nextError: unknown) => {
        if (active) setError(nextError instanceof Error ? nextError.message : '边缘节点数据加载失败');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [nodeId]);

  useEffect(() => {
    if (!activeNodeId) return;
    return createBoundedInterval(() => {
      setNode((current) => (current ? applyEdgeMetricTick(current) : current));
    }, 2_000);
  }, [activeNodeId]);

  useEffect(() => {
    if (!activeNodeId) return;
    return createBoundedInterval(() => {
      setNode((current) => (current ? applyEdgeNodeTick(current) : current));
    }, refreshSeconds * 1_000);
  }, [activeNodeId, refreshSeconds]);

  if (loading)
    return (
      <main className="edge-node-page min-h-screen w-full bg-bg text-text">
        <p className="edge-loading" role="status">
          正在连接边缘节点…
        </p>
      </main>
    );
  if (error || !node)
    return (
      <main className="edge-node-page">
        <StateNotice type="error" description={error ?? '边缘节点不可用'} />
      </main>
    );

  const alarmCount = node.health.components.filter((component) => component.status !== 'healthy').length;

  return (
    <main className="edge-node-page" aria-label={`${node.name} 边缘AI算力节点监控`}>
      <div className="edge-page-shell px-6 pb-6 pt-5 max-[1023px]:p-4 max-[639px]:px-3">
        <EdgeHeader
          nodeId={node.id}
          nodeName={node.name}
          platform={node.system.platform}
          alarmCount={alarmCount}
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
          refreshSeconds={refreshSeconds}
          onRefreshSecondsChange={setRefreshSeconds}
          onSettings={() => setSettingsOpen(true)}
        />

        <section className="edge-resource-section mt-4">
          <ResourcePanel node={node} />
        </section>
        <div className="edge-content-grid mt-4 grid grid-cols-[minmax(0,2fr)_minmax(280px,0.85fr)] items-start gap-4 max-[1439px]:grid-cols-1">
          <InferenceModelPanel node={node} onSelectModel={setSelectedModel} />
          <NodeSidebar node={node} alarmCount={alarmCount} onOpenHealth={() => setHealthOpen(true)} />
        </div>
        <BusinessTaskBand tasks={node.businessTasks} onSelectTask={setSelectedBusinessTask} />
        <EdgeTrendGrid trends={node.trends} updatedAt={node.lastUpdated} timeRange={timeRange} />

        <footer className="edge-status-bar mt-4 flex min-h-[42px] flex-wrap items-center gap-4 rounded-[9px] border border-border bg-surface-raised px-[13px] py-[9px] text-[12px] text-text-secondary">
          <span className="inline-flex items-center gap-[5px]">
            <MapPin size={14} className="text-info" />
            {node.location}
          </span>
          <span className="inline-flex items-center gap-[5px]">
            <Thermometer size={14} className="text-info" />
            环境 {node.environment.temperatureC}°C
          </span>
          <span className="inline-flex items-center gap-[5px]">
            <Droplets size={14} className="text-info" />
            湿度 {node.environment.humidityPercent}%
          </span>
          <span className="ml-auto inline-flex items-center gap-[5px] max-[639px]:ml-0 max-[639px]:w-full">
            数据更新于 {formatDateTime(node.lastUpdated, { seconds: true })}
          </span>
        </footer>
      </div>

      <EdgeDrawers
        node={node}
        selectedModel={selectedModel}
        selectedBusinessTask={selectedBusinessTask}
        healthOpen={healthOpen}
        settingsOpen={settingsOpen}
        onCloseModel={() => setSelectedModel(undefined)}
        onCloseBusinessTask={() => setSelectedBusinessTask(undefined)}
        onCloseHealth={() => setHealthOpen(false)}
        onCloseSettings={() => setSettingsOpen(false)}
      />
    </main>
  );
}
