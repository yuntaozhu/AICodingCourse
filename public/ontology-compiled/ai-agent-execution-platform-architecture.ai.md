## 本体知识编译摘要：LLM 只管提建议，运行时才握方向盘：AI 智能体执行平台的三层工程架构

> **核心命题 (Thesis)**：大模型在执行平台中只负责「提议下一步」，而权限校验、预算上限、检查点持久化与人工审批恢复全部由确定性运行时控制。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  q_exec_risk["[核心问题] 长时 Agent 如何不失控"]
  c_llm_proposes["[核心主张] 模型只提议，运行时掌控制权"]
  m_checkpoint_loop["[因果机制] 每步检查点持久化"]
  c_hitl_pause["[硬性约束] 高危动作挂起等人工审批"]
  m_tool_sandbox["[因果机制] 容器/微虚机沙盒执行器"]
  p_max_iter["[边界参数] 单任务步数上限"]
  ev_exec_recovery["[实证数据] 执行平台可靠性核心指标"]
  q_exec_risk -->|"要求权责分离"| c_llm_proposes
  m_checkpoint_loop -->|"保障持久化恢复"| c_llm_proposes
  ev_exec_recovery -->|"实证可恢复性"| c_llm_proposes
  c_hitl_pause -->|"挂起并释放节点"| m_checkpoint_loop
  p_max_iter -.->|"强制步数熔断"| c_llm_proposes
  m_tool_sandbox -->|"隔离高危执行"| c_llm_proposes
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `q_exec_risk` | 核心问题 | 客观事实 (fact) | **长时 Agent 如何不失控**：Worker 随时可能崩溃、工具可能越权写库、循环可能失控烧光预算。 |
| `c_llm_proposes` | 核心主张 | 客观事实 (fact) | **模型只提议，运行时掌控制权**：工具白名单、Schema 校验、预算上限与终止条件全部放在确定性控制面。 |
| `m_checkpoint_loop` | 因果机制 | 客观事实 (fact) | **每步检查点持久化**：每次工具返回后立即落库状态快照，Worker 崩溃后可由其他节点无缝续跑。 |
| `c_hitl_pause` | 硬性约束 | 已验证经验 (verified_experience) | **高危动作挂起等人工审批**：发送邮件或外部写入触发 WAITING_FOR_APPROVAL，释放 Worker 不空占算力。 |
| `m_tool_sandbox` | 因果机制 | 客观事实 (fact) | **容器/微虚机沙盒执行器**：代码与浏览器操作跑在受限 CPU、内存与出口白名单的隔离环境。 |
| `p_max_iter` | 边界参数 | 已验证经验 (verified_experience) | **单任务步数上限**：限制单次执行最多调用几轮工具，防止规划器陷入无限推理循环。 |
| `ev_exec_recovery` | 实证数据 | 已验证经验 (verified_experience) | **执行平台可靠性核心指标**：引入检查点与工具授权门禁后，崩溃续跑成功率与越权拦截率显著提升。 |

### 场景推演与反事实边界 (Scenarios)
- **生产规范：持久检查点 + 异步审批**（`exec_durable`）：每次调用后落库状态，高危操作挂起释放 Worker，崩溃时由任意无状态节点接手。
- **踩坑反例：纯内存循环 + 同步阻塞**（`exec_in_memory`）：所有状态留在单进程内存，一旦进程重启或等待人类审批超时，整条长任务直接丢失重来。；失效节点：`m_checkpoint_loop`、`c_hitl_pause`