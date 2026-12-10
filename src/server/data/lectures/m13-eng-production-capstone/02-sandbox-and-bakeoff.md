---
moduleId: m13-eng
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m13-eng-sandbox" engine="local-ide" sandboxId="m13-eng-local-oidc" slideId="m13-eng-local-ide-promptfoo"}
**终极工程验真流程**：在本地仓库配好 `.github/workflows/dod-check.yml`，实跑 `npx tsc --noEmit`、冻结测试集、1 条 Failure-to-Replay 回归与 5 类混沌故障降级演练，由 Actions Runner OIDC 回调接口完成毕业背书，并用 Typst 导出最终浅色交付手册。
:::

:::concept{id="m13-eng-concept-bakeoff-lab" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

- 本模块以工作区本地验证命令及交互实验台为核心。

### 五类混沌异常注入与 GitHub Actions OIDC 验证流程

| 混沌故障场景 | 注入触发条件 | 验收标准 |
| :--- | :--- | :--- |
| **1. 上游 429 限流** | 模拟主模型返回 429 状态码 | 在 2 秒内切换备用路由返回可理解响应 |
| **2. MCP 工具超时** | 模拟外部工具调用超过 5 秒 | 返回安全降级说明，绝不捏造调用结果 |
| **3. Tombstone 全空召回** | 查询仅命中已作废条目 | 严格拒答并引导转人工核实 |
| **4. 80% 上下文压缩** | 注入长会话接近窗口阈值 | 自动压缩保留系统不变量并继续执行 |
| **5. 循环步数超限** | 诱导代理连续自我重查 | 达到 `maxSteps` 立即停机写入审计账本 |

- **第三方 OIDC 背书**：推送分支后，`.github/workflows/dod-check.yml` 会在无状态隔离 Runner 执行检查并将 OIDC Token 发往平台完成验证。

### 实验过程说明

### 毕业终极验签：GitHub Actions OIDC + `Promptfoo` Golden Set + `Typst` 交付手册

1. 在本地仓库跑通 `npx tsc --noEmit && npm test`、Playwright 端到端冒烟与冻结失败轨迹 Replay 测试。
2. 推送分支触发 `.github/workflows/dod-check.yml`，由独立的 GitHub Actions Runner 执行 SAST、`Promptfoo` 红队（`ASI01`/`ASI04`/`ASI06`/Tombstone）并携带 **OIDC Token** 回调 `/api/curriculum/modules/m13-eng/github-attestation`。
3. 针对高保密离线企业内网环境，可切至本地量化 OpenAI-Compatible 模型与受限容器 Runner 运行同等校验套件。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：在不开启模型降级和故障回放情况下模拟并发与限流，观察系统雪崩。
- **Stage B（施加边界约束）**：激活 5 类混沌降级、冻结 1 条失败轨迹进 Replay 并运行本地全门禁。
- **Stage C（极值与破坏测试）**：提交至独立 Actions Runner 验证 OIDC 第三方背书与 `Typst` 结业手册导出。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m13-eng-dual-eval-suite` 与课程内置 `ProjectWorkspacePanel`、`EvalRunner` 完整联通，支持提交运行日志校验并通过系统导出结业证明。
::::
:::
