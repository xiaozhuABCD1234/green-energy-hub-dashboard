import { useLocation } from "react-router-dom";
import { AppHeaderTools } from "./AppHeaderTools";
import { PageHeader } from "./PageHeader";

const pageTitles: Record<string, string> = {
  "/overview": "综合能源总览",
  "/operation": "运行监控",
  "/dispatch": "智能调控",
  "/devices": "设备管理",
  "/analytics": "数据分析",
  "/alarms": "告警管理",
  "/settings": "系统设置",
};

export function AppHeader() {
  const { pathname } = useLocation();
  const title = pathname.startsWith("/analytics/")
    ? "数据分析"
    : (pageTitles[pathname] ?? "页面未找到");

  return (
    <PageHeader
      title={title}
      className="app-header"
      actions={<AppHeaderTools />}
    />
  );
}
