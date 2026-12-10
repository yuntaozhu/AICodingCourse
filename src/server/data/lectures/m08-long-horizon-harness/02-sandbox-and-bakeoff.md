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

### ACC 压缩阈值（60% vs 80%）与 Worktree 物理隔离对比（Lab 06）

| 控制开关 | 第 15 轮状态 | 并发修改后果 |
| :--- | :--- | :--- |
| **Markdown 待办 + 单工作目录** | 遗忘第 1 轮禁令，模型擅自删改待办条目 | 两个代理交替保存彼此半成品，构建持续红灯 |
| **`feature_list.json` + ACC + `git worktree`** | 严格按 JSON 单项推进，60%–80% 自动压缩交接 | 双分支各自独立过检再顺序合并，零文件互相踩踏 |

- **本地目录隔离演练**：执行 `git worktree add ../wt-a -b feat/a` 后在独立目录跑完 `bash init.sh`，再运行 `git worktree remove ../wt-a` 清理现场。

### 实验过程说明

### `@xyflow/react` 状态机演练 + 本地真实 `git worktree` 隔离实操

1. 在 **L1 `agent-harness` (Lab 06)** 有向状态图中切换 4 个高危破坏开关，观察失控传播：
   - 用 Markdown 代替 JSON 账本 → 出现跳项虚报完成。
   - 关闭 ACC 上下文压缩 → 第 15 轮遗忘全局约束。
   - 取消 `Explore` 只读限制 → 调研过程中意外改写配置。
   - 断开 `prevRecordHash` → 跳过必跑验证仍显示全绿。
2. 在 **`local-ide` 实操**：基于主线仓库新建 2 个并行的 `git worktree add ../wt-a` 与 `../wt-b`，独立跑完验证并将轻量 `git diff --stat` 与 JSONL 轨迹提交到本站。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：关闭 ACC 压缩并用 Markdown 记录待办，演练到第 15 轮出现遗忘与跳项。
- **Stage B（施加边界约束）**：启用 `init.sh`、`feature_list.json` 与双 `git worktree` 物理隔离并发运行。
- **Stage C（极值与破坏测试）**：人为损坏其中一条哈希指针，确认审计校验立即发现日志篡改。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m8-contract-worktree-convention` 与 `kb-m8-hypothesis-acc-threshold` 说明：日常课程练习仅需提交轻量 diff 与测试输出。真正第三方密码学执行背书在 M13-Eng 由 GitHub Actions OIDC 签发。
::::
:::
