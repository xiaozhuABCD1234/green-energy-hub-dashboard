import { Drawer, StatusTag } from "../common";
import type {
  BusinessTask,
  EdgeNodeDetail,
  ModelDeployment,
} from "../../types";

interface EdgeDrawersProps {
  node: EdgeNodeDetail;
  selectedModel?: ModelDeployment;
  selectedBusinessTask?: BusinessTask;
  healthOpen: boolean;
  settingsOpen: boolean;
  onCloseModel: () => void;
  onCloseBusinessTask: () => void;
  onCloseHealth: () => void;
  onCloseSettings: () => void;
}

export function EdgeDrawers({
  node,
  selectedModel,
  selectedBusinessTask,
  healthOpen,
  settingsOpen,
  onCloseModel,
  onCloseBusinessTask,
  onCloseHealth,
  onCloseSettings,
}: EdgeDrawersProps) {
  return (
    <>
      <Drawer
        open={Boolean(selectedModel)}
        title={`${selectedModel?.name ?? ""} 模型详情`}
        onClose={onCloseModel}
      >
        {selectedModel && (
          <div className="edge-drawer-body auxiliary-drawer-content">
            <div className="edge-drawer-identity">
              <strong>{selectedModel.name}</strong>
              <small>
                {selectedModel.version} · {selectedModel.framework}
              </small>
              <StatusTag status={selectedModel.status} />
            </div>
            <p>{selectedModel.description}</p>
            <dl className="edge-drawer-data">
              <div>
                <dt>输入特征</dt>
                <dd>{selectedModel.inputFeatures.join("、")}</dd>
              </div>
              <div>
                <dt>推理周期</dt>
                <dd>{selectedModel.inferenceIntervalSeconds} 秒</dd>
              </div>
              <div>
                <dt>模型精度</dt>
                <dd>{selectedModel.accuracyPercent}%</dd>
              </div>
              <div>
                <dt>模型大小</dt>
                <dd>{selectedModel.modelSizeMb} MB</dd>
              </div>
              <div>
                <dt>推理时延</dt>
                <dd>{selectedModel.latencyMs} ms</dd>
              </div>
              <div>
                <dt>模型更新时间</dt>
                <dd>
                  {selectedModel.lastUpdated.slice(0, 16).replace("T", " ")}
                </dd>
              </div>
              <div>
                <dt>部署时间</dt>
                <dd>
                  {new Date(selectedModel.deployedAt).toLocaleString("zh-CN", {
                    hour12: false,
                  })}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Drawer>

      <Drawer
        open={Boolean(selectedBusinessTask)}
        title={`${selectedBusinessTask?.name ?? ""}业务详情`}
        onClose={onCloseBusinessTask}
      >
        {selectedBusinessTask && (
          <div className="edge-drawer-body auxiliary-drawer-content">
            <div className="edge-drawer-identity">
              <strong>{selectedBusinessTask.name}</strong>
            </div>
            <p>{selectedBusinessTask.description}</p>
            <dl className="edge-drawer-data">
              <div>
                <dt>状态</dt>
                <dd>
                  <StatusTag status={selectedBusinessTask.status} />
                </dd>
              </div>
              <div>
                <dt>任务数</dt>
                <dd>{selectedBusinessTask.taskCount} 项</dd>
              </div>
              <div>
                <dt>完成进度</dt>
                <dd>{selectedBusinessTask.progressPercent}%</dd>
              </div>
              <div>
                <dt>更新时间</dt>
                <dd>
                  {selectedBusinessTask.updatedAt
                    .slice(0, 16)
                    .replace("T", " ")}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Drawer>

      <Drawer open={healthOpen} title="设备健康详情" onClose={onCloseHealth}>
        <div className="edge-drawer-body auxiliary-drawer-content">
          <div className="edge-drawer-score">
            <strong>{node.health.score}</strong>
            <span>/100</span>
            <small>综合健康评分</small>
          </div>
          <ul className="edge-health-detail-list">
            {node.health.components.map((component) => (
              <li key={component.id}>
                <div>
                  <strong>{component.name}</strong>
                  <StatusTag status={component.status} />
                </div>
                <p>{component.detail}</p>
                <span>
                  <i style={{ width: `${component.score}%` }} />
                </span>
                <small>评分 {component.score}/100</small>
              </li>
            ))}
          </ul>
        </div>
      </Drawer>

      <Drawer open={settingsOpen} title="节点设置" onClose={onCloseSettings}>
        <div className="edge-drawer-body auxiliary-drawer-content">
          <p className="edge-settings-note">
            当前页面连接共享模拟服务。设置项仅展示节点配置，不会下发真实设备。
          </p>
          <dl className="edge-drawer-data">
            <div>
              <dt>节点名称</dt>
              <dd>{node.name}</dd>
            </div>
            <div>
              <dt>计算平台</dt>
              <dd>{node.system.platform}</dd>
            </div>
            <div>
              <dt>IP 地址</dt>
              <dd>{node.system.ipAddress}</dd>
            </div>
            <div>
              <dt>部署位置</dt>
              <dd>{node.location}</dd>
            </div>
          </dl>
        </div>
      </Drawer>
    </>
  );
}
