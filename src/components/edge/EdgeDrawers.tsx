import { formatDateTime } from '../../utils/format';

import { Drawer, StatusTag } from '../common';
import type { BusinessTask, EdgeNodeDetail, ModelDeployment } from '../../types';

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
        title={`${selectedModel?.name ?? ''} 模型详情`}
        onClose={onCloseModel}
        contentClassName="w-[min(470px,100vw)] shadow-[-20px_0_45px_rgba(2,10,26,0.55)]"
        headerClassName="bg-surface-raised"
      >
        {selectedModel && (
          <div className="edge-drawer-body grid gap-4 text-[13px] text-text">
            <div className="edge-drawer-identity grid gap-[5px] rounded-[9px] border border-border bg-surface-raised p-3.5">
              <strong className="text-[18px]">{selectedModel.name}</strong>
              <small>
                {selectedModel.version} · {selectedModel.framework}
              </small>
              <StatusTag status={selectedModel.status} />
            </div>
            <p className="text-[12px] leading-[1.65] text-text-secondary">{selectedModel.description}</p>
            <dl className="edge-drawer-data mt-3.5 grid gap-px [&>div]:grid [&>div]:grid-cols-[110px_minmax(0,1fr)] [&>div]:border-b [&>div]:border-border [&>div]:bg-surface-raised [&>div]:p-2.5 [&_dt]:text-[12px] [&_dt]:text-text-secondary [&_dd]:m-0 [&_dd]:text-[13px] [&_dd]:text-text">
              <div>
                <dt>输入特征</dt>
                <dd>{selectedModel.inputFeatures.join('、')}</dd>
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
                <dd>{formatDateTime(selectedModel.lastUpdated)}</dd>
              </div>
              <div>
                <dt>部署时间</dt>
                <dd>{formatDateTime(selectedModel.deployedAt)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Drawer>

      <Drawer
        open={Boolean(selectedBusinessTask)}
        title={`${selectedBusinessTask?.name ?? ''}业务详情`}
        onClose={onCloseBusinessTask}
      >
        {selectedBusinessTask && (
          <div className="edge-drawer-body grid gap-4 text-[13px] text-text">
            <div className="edge-drawer-identity grid gap-[5px] rounded-[9px] border border-border bg-surface-raised p-3.5">
              <strong className="text-[18px]">{selectedBusinessTask.name}</strong>
            </div>
            <p className="text-[12px] leading-[1.65] text-text-secondary">{selectedBusinessTask.description}</p>
            <dl className="edge-drawer-data mt-3.5 grid gap-px [&>div]:grid [&>div]:grid-cols-[110px_minmax(0,1fr)] [&>div]:border-b [&>div]:border-border [&>div]:bg-surface-raised [&>div]:p-2.5 [&_dt]:text-[12px] [&_dt]:text-text-secondary [&_dd]:m-0 [&_dd]:text-[13px] [&_dd]:text-text">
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
                <dd>{formatDateTime(selectedBusinessTask.updatedAt)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Drawer>

      <Drawer open={healthOpen} title="设备健康详情" onClose={onCloseHealth}>
        <div className="edge-drawer-body grid gap-4 text-[13px] text-text">
          <div className="edge-drawer-score flex min-h-[110px] items-baseline justify-center rounded-[9px] border border-success/40 bg-success-soft pt-5 text-success">
            <strong className="text-[44px]">{node.health.score}</strong>
            <span className="text-[14px]">/100</span>
            <small className="mb-[18px] ml-[9px] self-end text-[12px] text-text-secondary">综合健康评分</small>
          </div>
          <ul className="edge-health-detail-list mt-3.5 grid list-none gap-2 p-0">
            {node.health.components.map((component) => (
              <li key={component.id} className="rounded-lg border border-border bg-surface-raised p-[11px]">
                <div className="flex items-center justify-between">
                  <strong className="text-[12px]">{component.name}</strong>
                  <StatusTag status={component.status} />
                </div>
                <p className="text-[12px] text-text-secondary">{component.detail}</p>
                <span className="block h-[5px] overflow-hidden rounded-full bg-border">
                  <i className="block h-full bg-success" style={{ width: `${component.score}%` }} />
                </span>
                <small className="text-[12px] text-text-secondary">评分 {component.score}/100</small>
              </li>
            ))}
          </ul>
        </div>
      </Drawer>

      <Drawer open={settingsOpen} title="节点设置" onClose={onCloseSettings}>
        <div className="edge-drawer-body grid gap-4 text-[13px] text-text">
          <p className="edge-settings-note rounded-lg border border-warning/40 bg-warning-soft p-2.5 text-[12px] text-warning">
            当前页面连接共享模拟服务。设置项仅展示节点配置，不会下发真实设备。
          </p>
          <dl className="edge-drawer-data mt-3.5 grid gap-px [&>div]:grid [&>div]:grid-cols-[110px_minmax(0,1fr)] [&>div]:border-b [&>div]:border-border [&>div]:bg-surface-raised [&>div]:p-2.5 [&_dt]:text-[12px] [&_dt]:text-text-secondary [&_dd]:m-0 [&_dd]:text-[13px] [&_dd]:text-text">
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
