## 本体知识编译摘要：Agent 记忆：写入要过门禁，决策要可取代，过期事实必须忘掉

> **核心命题 (Thesis)**：生产级 Agent 记忆不能只做「只增不减的写入」，必须配备写入门禁、决策取代链（Supersede）与 TTL 过期淘汰。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  q_mem_poison["[核心问题] 陈旧记忆污染新决策"]
  guard_write_gate["[硬性约束] Write Gate 写入门禁"]
  mech_supersede["[因果机制] 决策取代链与 TTL"]
  q_mem_poison -->|"倒逼入库拦截"| guard_write_gate
  guard_write_gate -->|"配合版本演化与淘汰"| mech_supersede
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `q_mem_poison` | 核心问题 | 客观事实 (fact) | **陈旧记忆污染新决策**：只写不删导致半年前的临时方案和最新架构规范同时被召回，模型左右互搏。 |
| `guard_write_gate` | 硬性约束 | 已验证经验 (verified_experience) | **Write Gate 写入门禁**：写入长期记忆前校验来源可信度，外部网页与临时日志禁止直接升格为长期规则。 |
| `mech_supersede` | 因果机制 | 已验证经验 (verified_experience) | **决策取代链与 TTL**：新结论写入时显式标记取代旧记录，并为时效性事实设置过期淘汰窗口。 |

### 场景推演与反事实边界 (Scenarios)
- **写入门禁 + 取代链（推荐）**（`gated_memory`）：严控入库来源、新决策取代旧决策、过期事实定时清理，记忆越用越准。
- **只增不减的向量追加**（`append_only`）：所有对话碎片直接塞进向量库，几个月后召回结果充满矛盾过时信息。；失效节点：`q_mem_poison`