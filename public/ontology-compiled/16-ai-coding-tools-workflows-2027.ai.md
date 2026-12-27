## 本体知识编译摘要：2027 年驱动开发者工作流的 16 款 AI Coding 工具与 8 款 PR 审校工具对照

> **核心命题 (Thesis)**：选 AI Coding 工具不要只看榜单跑分，而要先看你当前项目的权限约束、私有化需求与工作流衔接成本。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  constraint_private_deploy["[硬性约束] 需内网私有部署或源码不出域"]
  constraint_low_budget["[硬性约束] 个人低预算优先性价比"]
  opt_ide_native["[因果机制] IDE 原生流（Cursor）"]
  opt_cli_agent["[因果机制] 终端命令行 Agent"]
  opt_local_open["[因果机制] 开源插件 + 私有模型"]
  opt_ide_native --x|"云端托管默认不满足内网不出域"| constraint_private_deploy
  opt_cli_agent -.->|"高频多轮调用 Token 消耗较高"| constraint_low_budget
  opt_local_open -->|"原生支持自建内网端点"| constraint_private_deploy
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `constraint_private_deploy` | 硬性约束 | 客观事实 (fact) | **需内网私有部署或源码不出域**：金融、政企或涉密业务要求代码不能上传公网云端模型。 |
| `constraint_low_budget` | 硬性约束 | 客观事实 (fact) | **个人低预算优先性价比**：希望以较低月费覆盖日常主力开发与补全。 |
| `opt_ide_native` | 因果机制 | 已验证经验 (verified_experience) | **IDE 原生流（Cursor）**：上下文感知最强、改多文件顺手，适合全职日常主力开发，但依赖云端订阅。 |
| `opt_cli_agent` | 因果机制 | 已验证经验 (verified_experience) | **终端命令行 Agent**：适合自动化脚本、跑测试修 Bug 与接入 CI 流水线，不绑定特定编辑器。 |
| `opt_local_open` | 因果机制 | 已验证经验 (verified_experience) | **开源插件 + 私有模型**：可对接企业内网模型网关，满足代码不出域合规要求，但需自行维护模型底座。 |

### 场景推演与反事实边界 (Scenarios)
- **IDE 主力 + CLI 自动化（推荐）**（`balanced_stack`）：日常交互用 IDE 原生工具提效，批量重构与测试回归交给命令行 Agent 跑门禁。