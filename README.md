# 绿电芯枢——多智能体光储协同调控平台

绿电芯枢是面向光伏、储能、园区负荷、并网点和边缘 AI 节点的实时运行驾驶舱。本仓库是纯前端演示工程：无需后端即可浏览完整 Mock 数据、动态图表、设备详情和模拟策略流程。

> 安全声明：当前工程未接入真实电力设备、保护系统或控制系统。所有策略下发均为演示模式，只生成本地模拟记录，不能用于真实设备控制。

## 技术栈

- React、TypeScript、Vite、React Router、Zustand
- Tailwind CSS v4、Radix UI（Dialog/AlertDialog/Popover/DropdownMenu/Tabs/RadioGroup）、Lucide React、原生 SVG
- ECharts（`echarts/core` 按需注册，独立懒加载 chunk）
- Vitest、Testing Library

## Git 工作流

提交信息采用 Conventional Commits（`feat:` / `fix:` …），分支统一 `feature/xxx`、`fix/xxx` 命名，一律通过 PR 合并进 `main`。husky 钩子与 CI 会自动校验，详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 环境与安装

需要 Node.js `20.19+` 或 `22.12+`。本次交付验证使用 Node.js `24.20.0`。

```bash
npm install
```

## 开发、构建与生产预览

```bash
# 启动开发环境
npm run dev

# 生成生产构建（输出到 dist/）
npm run build

# 在本机固定地址启动生产预览
npm run preview -- --host 127.0.0.1 --port 4173
```

根路径会自动跳转至 `/overview`。核心验收路由为：

- `/overview`：综合能源总览
- `/edge-nodes/edge-01`：边缘 AI 算力节点监控

## Mock 数据与真实 API 对接边界

- 场站、设备与总览数据：`src/mock/dashboard.ts`
- 边缘节点、任务、模型与趋势：`src/mock/edgeNodes.ts`
- Promise 服务接口：`src/services/dashboardService.ts`、`src/services/edgeNodeService.ts`
- 全局场站与刷新状态：`src/store/dashboardStore.ts`

系统指标按固定边界小幅变化，趋势按刷新周期追加点；所有波动均经过上下限钳制。Mock 数值仅用于产品演示，不代表现场实测。

接入真实 API 时，请保留 `src/types` 的公开数据契约，在 `src/services` 中替换 Mock 读取，并将返回值转换为现有领域类型。必须继续保留超时、错误态和请求序号保护。真实控制只能由具备认证、审计和权限隔离的后端完成，前端不得承载设备保护逻辑。

## 扩展说明

- Logo 使用 `public/favicon.svg` 与共享 Header 中的矢量标记；当前导航和品牌文案由 `AppSidebar` 维护。
- 颜色、字体、圆角与阴影令牌位于 `src/styles/index.css`（`@theme` 语义变量，高对比主题经 `[data-theme='contrast']` 覆盖）；全站导航与状态文案字典在 `src/config/navigation.ts`、`src/config/statusLabels.ts`。
- 新增设备类型时，扩展 `src/types/dashboard.ts` 的 `TopologyKind`、Mock 数据和总览 SVG 组件，并补充点击、详情抽屉与状态语义测试。
- 新增边缘节点时，在 `src/mock/edgeNodes.ts` 添加完整数据，并通过 `/edge-nodes/<nodeId>` 打开。Lite 节点必须使用真实的轻量 ARM/NPU 平台文案。

## 参考图使用原则

交付中提供的参考 PNG 只用于人工比较白色后台的视觉语言和信息密度。它们从未复制、嵌入、导入或作为 `src`、`public`、CSS 背景或运行时资产使用；页面内容均由 React、HTML、CSS、SVG 和 ECharts 独立绘制。
