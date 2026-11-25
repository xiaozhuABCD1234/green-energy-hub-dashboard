import type { ProductTier } from "../types";

export const content = {
  appName: "绿电芯枢",
  demoDeviceNotice: "演示模式：未连接真实设备，策略仅生成模拟下发记录。",
  metrics: [
    { key: "totalDevices", label: "设备总数", unit: "台" },
    { key: "onlineDevices", label: "在线设备", unit: "台" },
    { key: "alarmCount", label: "告警数量", unit: "条" },
    { key: "systemEfficiency", label: "系统效率", unit: "%" },
    { key: "forecastAccuracy", label: "预测准确率", unit: "%" },
    { key: "responseLatencyMs", label: "响应延时", unit: "ms" },
    { key: "todayRevenue", label: "今日运行收益", unit: "元" },
  ],
  tierLabels: {
    enterprise: "企业版",
    pro: "专业版",
    lite: "轻量版",
  } satisfies Record<ProductTier, string>,
} as const;
