# Git 工作流规范

团队约定「提交怎么写、分支怎么开、合并怎么管」，并用工具自动检查。核心 4 条：**提交有格式、分支有命名、合并走 PR、检查靠工具**。

## 1. 提交信息规范

采用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)，格式：

```
<type>(<scope>): <subject>
```

- `type` 必填，常用值：

| type       | 含义                     |
| ---------- | ------------------------ |
| `feat`     | 新功能                   |
| `fix`      | 缺陷修复                 |
| `docs`     | 文档变更                 |
| `style`    | 代码格式（不影响逻辑）   |
| `refactor` | 重构（既非新增也非修复） |
| `perf`     | 性能优化                 |
| `test`     | 测试相关                 |
| `build`    | 构建系统或依赖变更       |
| `ci`       | CI 配置变更              |
| `chore`    | 杂项维护                 |

- `scope` 可选，表示影响范围（如 `overview`、`edge`、`charts`）。
- `subject` 用一句话说清做什么，中英文均可，末尾不加句号。
- **一个提交只做一件事**。格式化和功能变更不要混在同一个提交里。

示例：

```
feat: 新增登录
fix(edge): 修复节点趋势图刷新越界
docs: 补充 API 对接说明
```

提交时 husky 的 `commit-msg` 钩子会用 commitlint 自动校验；CI 在 PR 上还会对全部提交再校验一遍。不符合格式的提交会被直接拒绝。

## 2. 分支策略

保持简单：`main` + 短生命周期功能分支。

- `main` 永远处于可发布状态，受保护、禁止直接 push。
- 动手前从最新 `main` 拉出功能分支。
- 通过 Pull Request 合并（要求 CI 通过），**合并后删除分支**。
- 分支存活时间尽量短（一般不超过几天），避免大而久的合并冲突。

## 3. 分支命名

统一格式：`<type>/<简短描述>`，小写、短横线分隔、不含中文。

```
feature/user-login
fix/order-error
chore/update-deps
```

本地 `pre-push` 钩子和 CI 的 `branch-name` 检查会校验命名。

## 4. 工具兜底

### 本地钩子（husky，`npm install` 时自动启用）

| 钩子         | 作用                                          |
| ------------ | --------------------------------------------- |
| `pre-commit` | lint-staged：只对本次改动跑 eslint + prettier |
| `commit-msg` | commitlint 校验提交信息                       |
| `pre-push`   | 禁止直接 push `main`；校验分支命名            |

### CI（GitHub Actions，`.github/workflows/ci.yml`）

- `quality-gate`：lint（零警告）、prettier 格式检查、TypeScript 构建、vitest 单测、Playwright 可视化测试。
- `commit-lint`：PR 中每个提交信息都过 commitlint。
- `branch-name`：PR 源分支命名校验。

### main 分支保护

远端仓库建立后，在 GitHub 仓库设置中开启（Settings → Branches → Add branch ruleset / protection rule）：

- Require a pull request before merging（禁止直接 push）；
- Require status checks to pass：勾选 `quality-gate`、`commit-lint`、`branch-name`。

### 逃生通道

`--no-verify` 可跳过钩子，仅限两种场景：首次把 `main` 推送到新远端；经团队确认的紧急修复。其余情况请走 PR。
