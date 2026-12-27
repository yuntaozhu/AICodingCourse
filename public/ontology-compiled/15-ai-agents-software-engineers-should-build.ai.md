## 本体知识编译摘要：真正能进生产的 15 个 AI Agent：从工具调用到评测沙盒的五层实战路线

> **核心命题 (Thesis)**：会调大模型接口只能做出聊天演示；围绕模型搭建工具边界、状态持久化、客观评测与隔离沙盒，才是把能力变成生产系统的五层分水岭。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  q_prod_gap["[核心问题] 聊天演示为何难进生产"]
  c_five_levels["[核心主张] 五层递进工程阶梯"]
  m_tool_loop["[因果机制] 有界工具调用循环"]
  c_eval_first["[核心主张] 先建评测再扩多 Agent"]
  c_sandbox_gate["[硬性约束] 沙盒隔离与零生产密钥"]
  m_self_correct["[因果机制] 有界自我修正与熔断"]
  p_max_attempts["[边界参数] 最大重试上限 MAX"]
  c_top3_order["[核心主张] 优先攻克三项底座"]
  q_prod_gap -->|"需要有界循环"| m_tool_loop
  q_prod_gap -->|"要求先建评测"| c_eval_first
  m_tool_loop -->|"构成 Level 1 基础"| c_five_levels
  c_eval_first -->|"明确落地顺序"| c_top3_order
  c_sandbox_gate -.->|"锁定爆炸半径"| c_five_levels
  p_max_attempts -.->|"触发熔断"| m_self_correct
  m_self_correct -->|"依赖结构化校验"| c_eval_first
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `q_prod_gap` | 核心问题 | 客观事实 (fact) | **聊天演示为何难进生产**：单次请求响应无法解决工具误用、记忆过期、权限越界与崩溃恢复。 |
| `c_five_levels` | 核心主张 | 已验证经验 (verified_experience) | **五层递进工程阶梯**：前两层解决接入数据与工具，后三层解决规划协同、评测与安全隔离。 |
| `m_tool_loop` | 因果机制 | 客观事实 (fact) | **有界工具调用循环**：先不用 LangChain 手写一次循环，看清参数校验与步数上限。 |
| `c_eval_first` | 核心主张 | 已验证经验 (verified_experience) | **先建评测再扩多 Agent**：多 Agent 会放大延迟与费用，必须用固定题集对比单模型基线。 |
| `c_sandbox_gate` | 硬性约束 | 客观事实 (fact) | **沙盒隔离与零生产密钥**：用独立 Git worktree 或容器限制目录、网络与超时，剥离生产密钥。 |
| `m_self_correct` | 因果机制 | 已验证经验 (verified_experience) | **有界自我修正与熔断**：回喂结构化校验错误而非泛泛重试，达到 MAX_ATTEMPTS=3 交人工。 |
| `p_max_attempts` | 边界参数 | 已验证经验 (verified_experience) | **最大重试上限 MAX**：控制 AI 自动改错的最大尝试次数，避免无休止烧 Token 或改坏周边代码。 |
| `c_top3_order` | 核心主张 | 已验证经验 (verified_experience) | **优先攻克三项底座**：先搭 AI Coding、评测平台与安全沙盒底座，最后再碰多 Agent 协同。 |

### 场景推演与反事实边界 (Scenarios)
- **生产推荐：先评测与沙盒**（`baseline_prod`）：先手写工具循环，再补齐评测平台与 Git worktree 沙盒，MAX_ATTEMPTS=3 触发人工接手。
- **踩坑反例：第一天直接堆多 Agent**（`multi_agent_rush`）：跳过单 Agent 工具循环与评测基线直接上多角色协同，重复检索与状态冲突导致准确率不升反降。；失效节点：`c_eval_first`、`m_self_correct`