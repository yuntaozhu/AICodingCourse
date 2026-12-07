---
moduleId: m8
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m8-sandbox-harness" engine="local-ide" sandboxId="agent-harness" slideId="m8-xyflow-and-local-worktree"}
结合 Lab 06 长程 Harness 推演台，并在本地 IDE 使用 `git worktree add ../wt-feature-a -b feat/a` 演练双分支隔离修改，随后上传轻量 `git diff --stat` 与 JSONL 运行轨迹。
:::

:::concept{id="m8-concept-bakeoff-lab" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

#### Lab 06 · Agent Harness 与 ACC 压缩（`agent-harness` · 预计 12 分钟）
- **实验目标**：演示长对话上下文膨胀时的注意力衰减与受控摘要压缩策略。
- **初始状态**：模拟长调用路径任务上下文负载滑块与压缩面板。
  - 交付产物：上下文压缩触发阈值与关键锚点保留策略
  - 验收准则：压缩后仍保留关键接口约束与待办列表
  - 典型失误：无差别截断导致 Agent 忘记最初的架构禁令
  - 安全边界：涉及多轮 Agent 状态持久化时需避免把敏感会话日志写入公开仓库。

### 实验过程说明

### `@xyflow/react` 状态机演练 + 本地真实 `git worktree` 隔离实操

1. 在 **L1 `agent-harness` (Lab 06)** 有向状态图中切换 4 个高危破坏开关，观察失控传播：
   - 用 Markdown 代替 JSON 账本 → 出现跳项虚报完成；
   - 关闭 ACC 上下文压缩 → 第 15 轮遗忘全局约束；
   - 取消 `Explore` 只读限制 → 调研过程中意外改写配置；
   - 断开 `prevRecordHash` → 跳过必跑验证仍显示全绿；
2. 在 **`local-ide` 实操**：基于主线仓库新建 2 个并行的 `git worktree add ../wt-a` 与 `../wt-b`，独立跑完验证并将轻量 `git diff --stat` 与 JSONL 轨迹提交到本站。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：保持默认宽松参数运行一次，记录失控特征、报错提示或耗时变化。
- **Stage B（施加边界约束）**：逐项打开类型校验、路径隔离、权限前置过滤或熔断开关，对比结果差异并保存 `SnapshotHash`。
- **Stage C（极值与破坏测试）**：刻意输入违约负载（空串、恶意注入、重复事件或高噪音上下文），确认防线仍能稳定拦截并安全回退。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m8-contract-worktree-convention` 与 `kb-m8-hypothesis-acc-threshold` 说明：日常课程练习仅需提交轻量 diff 与测试输出；真正第三方密码学执行背书在 M13-Eng 由 GitHub Actions OIDC 签发。
::::
:::
