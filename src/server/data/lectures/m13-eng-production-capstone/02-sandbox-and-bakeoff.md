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

### 实验过程说明

### 毕业终极验签：GitHub Actions OIDC + `Promptfoo` Golden Set + `Typst` 交付手册

1. 在本地仓库跑通 `npx tsc --noEmit && npm test`、Playwright 端到端冒烟与冻结失败轨迹 Replay 测试；
2. 推送分支触发 `.github/workflows/dod-check.yml`，由独立的 GitHub Actions Runner 执行 SAST、`Promptfoo` 红队（`ASI01`/`ASI04`/`ASI06`/Tombstone）并携带 **OIDC Token** 回调 `/api/curriculum/modules/m13-eng/github-attestation`；
3. 针对高保密离线企业内网环境，可切至本地量化 OpenAI-Compatible 模型与受限容器 Runner 运行同等校验套件。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：保持默认宽松参数运行一次，记录失控特征、报错提示或耗时变化。
- **Stage B（施加边界约束）**：逐项打开类型校验、路径隔离、权限前置过滤或熔断开关，对比结果差异并保存 `SnapshotHash`。
- **Stage C（极值与破坏测试）**：刻意输入违约负载（空串、恶意注入、重复事件或高噪音上下文），确认防线仍能稳定拦截并安全回退。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m13-eng-dual-eval-suite` 与课程内置 `ProjectWorkspacePanel`、`EvalRunner` 完整联通，支持提交运行日志校验并通过系统导出结业证明。
::::
:::
