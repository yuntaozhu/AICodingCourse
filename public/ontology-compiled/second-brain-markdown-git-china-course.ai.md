## 本体知识编译摘要：15 分钟用 Markdown、Git 和 AI Agent 搭起第二大脑

> **核心命题 (Thesis)**：15 分钟用 Markdown、Git 与 AI Agent 搭起第二大脑，关键在于把可读文件与版本历史留在本地，不把知识锁死在私有应用里。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  step_markdown_vault["[因果机制] 1. 建 Markdown 仓"]
  step_git_history["[硬性约束] 第二步：接入 Git 版本追溯"]
  step_agent_rules["[因果机制] 3. 写 Agent 整理规范"]
  step_index_derive["[因果机制] 第四步：派生可替换检索索引"]
  step_markdown_vault -->|"先有文件再建快照"| step_git_history
  step_git_history -->|"保护 AI 整理安全"| step_agent_rules
  step_agent_rules -->|"产出可重建索引"| step_index_derive
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `step_markdown_vault` | 因果机制 | 客观事实 (fact) | **1. 建 Markdown 仓**：用纯文本目录按领域组织笔记，确保十年后不依赖任何特定软件也能直接打开。 |
| `step_git_history` | 硬性约束 | 已验证经验 (verified_experience) | **第二步：接入 Git 版本追溯**：每次 AI 整理或改写笔记前先有 Git 快照，改坏一键回滚，杜绝静默覆盖。 |
| `step_agent_rules` | 因果机制 | 已验证经验 (verified_experience) | **3. 写 Agent 整理规范**：在仓根目录放置简洁规则文件，约定标签命名、双链格式与禁止擅自删改原始记录。 |
| `step_index_derive` | 因果机制 | 已验证经验 (verified_experience) | **第四步：派生可替换检索索引**：向量库或图谱索引只作为外部派生层，随时可从 Markdown 源文件一键重建。 |

### 场景推演与反事实边界 (Scenarios)
- **本地文件 + Git 底座（推荐）**（`clean_playbook`）：Markdown 做事实底座、Git 保底回滚、Agent 负责整理与索引派生，长期演进零迁移成本。
- **不建 Git 直接让 AI 批量改写**（`no_git_overwrite`）：让 Agent 自动整理几百篇笔记却没有版本快照，一旦误删关键段落无法找回。；失效节点：`step_git_history`