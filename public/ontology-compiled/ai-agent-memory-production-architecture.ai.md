## 本体知识编译摘要：做 AI Agent 注意了：8 张图讲透生产级 Agent 记忆系统全栈设计

> **核心命题 (Thesis)**：对话历史不是工作记忆，长期记忆不是向量库，召回内容只是数据不是指令；生产级记忆系统必须分层存储、异步整合、严格隔离并对照实测。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  q_mem_chaos["[核心问题] 全塞进聊天记录为何失效"]
  c_layer_sep["[核心主张] 工作记忆与长期记忆分离"]
  m_async_consolidate["[因果机制] 轮次后异步抽取与整合"]
  c_data_not_prompt["[硬性约束] 召回记忆只作数据非指令"]
  c_tenant_iso["[硬性约束] 多租户与作用域硬隔离"]
  p_ttl_days["[边界参数] 情景记忆保留期 TTL"]
  ev_mem_ablation["[实证数据] 记忆方案对照任务准确率"]
  q_mem_chaos -->|"迫使职责分层"| c_layer_sep
  m_async_consolidate -->|"维持长期记忆纯度"| c_layer_sep
  ev_mem_ablation -->|"对照实测验证"| c_layer_sep
  c_data_not_prompt -.->|"防记忆投毒"| m_async_consolidate
  c_tenant_iso -.->|"锁定检索边界"| c_layer_sep
  p_ttl_days -.->|"控制遗忘节奏"| m_async_consolidate
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `q_mem_chaos` | 核心问题 | 客观事实 (fact) | **全塞进聊天记录为何失效**：上下文塞满冗余历史会稀释注意力，还会把过时决策和跨租户数据混在一起。 |
| `c_layer_sep` | 核心主张 | 客观事实 (fact) | **工作记忆与长期记忆分离**：短期工作记忆服务当前任务裁剪，长期记忆按语义、情景与程序分层持久化。 |
| `m_async_consolidate` | 因果机制 | 已验证经验 (verified_experience) | **轮次后异步抽取与整合**：不阻塞主回复延迟，在后台执行去重、重要度评分、冲突取代与过期淘汰。 |
| `c_data_not_prompt` | 硬性约束 | 客观事实 (fact) | **召回记忆只作数据非指令**：注入上下文时必须隔离系统指令与召回文本，防止记忆投毒劫持控制流。 |
| `c_tenant_iso` | 硬性约束 | 客观事实 (fact) | **多租户与作用域硬隔离**：每次检索必须强制绑定 tenant_id、user_id 与 agent_id 作用域。 |
| `p_ttl_days` | 边界参数 | 已验证经验 (verified_experience) | **情景记忆保留期 TTL**：决定普通交互情景在默认检索中保留多久，防止过时草稿长期干扰当前判断。 |
| `ev_mem_ablation` | 实证数据 | 已验证经验 (verified_experience) | **记忆方案对照任务准确率**：开启写入门禁与过期淘汰后，多轮任务准确性提升而额外 Token 开销受控。 |

### 场景推演与反事实边界 (Scenarios)
- **生产规范：分层 + 异步整合 + 隔离**（`mem_governed`）：主循环仅组装当前工作窗口，后台异步去重取代旧事实，检索强绑定租户作用域。
- **踩坑反例：只增不删全塞向量库**（`mem_append_only`）：新旧矛盾偏好同时召回，历史草稿长期占用上下文预算，导致跨租户泄漏与准确率下滑。；失效节点：`m_async_consolidate`、`c_tenant_iso`