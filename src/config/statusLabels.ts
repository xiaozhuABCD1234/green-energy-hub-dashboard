import type { AlarmLevel, DeviceStatus, HealthStatus, ModelStatus, TaskPriority, TaskStatus } from '../types';
import type { OverviewAlarm } from '../types';

/**
 * 全站唯一状态文案字典：同一业务概念在所有页面用词一致。
 * 修改文案只改这里，不要在组件内另写局部映射。
 */
export const deviceStatusLabels: Record<DeviceStatus, string> = {
  online: '在线',
  warning: '告警',
  offline: '离线',
  fault: '故障',
};

export const healthStatusLabels: Record<HealthStatus, string> = {
  healthy: '健康',
  warning: '告警',
  critical: '严重',
};

export const taskStatusLabels: Record<TaskStatus, string> = {
  running: '运行中',
  queued: '排队中',
  completed: '已完成',
  failed: '失败',
  idle: '待机中',
};

export const modelStatusLabels: Record<ModelStatus, string> = {
  running: '运行中',
  waiting: '待更新',
  updating: '待更新',
  stopped: '已停止',
};

export const alarmLevelLabels: Record<AlarmLevel, string> = {
  info: '提示',
  warning: '告警',
  critical: '严重',
};

export const alarmStatusLabels: Record<OverviewAlarm['status'], string> = {
  active: '待处理',
  acknowledged: '处理中',
  resolved: '已恢复',
};

export const taskPriorityLabels: Record<TaskPriority, string> = {
  high: '高',
  medium: '中',
  low: '低',
};
