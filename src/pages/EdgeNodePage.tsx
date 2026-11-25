import { useEffect, useState } from "react";
import { Droplets, MapPin, Thermometer } from "lucide-react";
import { useParams } from "react-router-dom";
import {
  BusinessTaskBand,
  EdgeDrawers,
  EdgeHeader,
  EdgeTrendGrid,
  InferenceModelPanel,
  NodeSidebar,
  ResourcePanel,
} from "../components/edge";
import { StateNotice } from "../components/common";
import {
  applyEdgeMetricTick,
  applyEdgeNodeTick,
  getEdgeNode,
} from "../services";
import type { BusinessTask, EdgeNodeDetail, ModelDeployment } from "../types";
import { createBoundedInterval } from "../utils/liveUpdate";
import "../styles/edge.scss";

const formatUpdatedTime = (value: string): string => {
  const date = new Date(value);
  const pad = (part: number): string => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

export function EdgeNodePage() {
  const { nodeId = "edge-01" } = useParams<{ nodeId: string }>();
  const [node, setNode] = useState<EdgeNodeDetail>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [refreshSeconds, setRefreshSeconds] = useState(5);
  const [timeRange, setTimeRange] = useState<"1h" | "6h" | "24h">("1h");
  const [selectedModel, setSelectedModel] = useState<ModelDeployment>();
  const [selectedBusinessTask, setSelectedBusinessTask] =
    useState<BusinessTask>();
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
        if (active)
          setError(
            nextError instanceof Error
              ? nextError.message
              : "边缘节点数据加载失败",
          );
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
      <main className="edge-node-page">
        <p className="edge-loading" role="status">
          正在连接边缘节点…
        </p>
      </main>
    );
  if (error || !node)
    return (
      <main className="edge-node-page">
        <StateNotice type="error" description={error ?? "边缘节点不可用"} />
      </main>
    );

  const alarmCount = node.health.components.filter(
    (component) => component.status !== "healthy",
  ).length;

  return (
    <main
      className="edge-node-page"
      aria-label={`${node.name} 边缘AI算力节点监控`}
    >
      <div className="edge-page-shell">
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

        <section className="edge-resource-section">
          <ResourcePanel node={node} />
        </section>
        <div className="edge-content-grid">
          <InferenceModelPanel node={node} onSelectModel={setSelectedModel} />
          <NodeSidebar
            node={node}
            alarmCount={alarmCount}
            onOpenHealth={() => setHealthOpen(true)}
          />
        </div>
        <BusinessTaskBand
          tasks={node.businessTasks}
          onSelectTask={setSelectedBusinessTask}
        />
        <EdgeTrendGrid
          trends={node.trends}
          updatedAt={node.lastUpdated}
          timeRange={timeRange}
        />

        <footer className="edge-status-bar">
          <span>
            <MapPin size={14} />
            {node.location}
          </span>
          <span>
            <Thermometer size={14} />
            环境 {node.environment.temperatureC}°C
          </span>
          <span>
            <Droplets size={14} />
            湿度 {node.environment.humidityPercent}%
          </span>
          <span>数据更新于 {formatUpdatedTime(node.lastUpdated)}</span>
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
