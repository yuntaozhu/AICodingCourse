## 本体知识编译摘要：像 Google 一样构建 AI Agent：从单 Prompt 到多 Agent 团队的二十步工程秩序

> **核心命题 (Thesis)**：构建生产级多 Agent 团队不能一上来就堆角色，必须按「单 Agent 工具闭环 → 安全隔离 → 评测基线 → 多 Agent 编排」的顺序逐级递进。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  step_single_loop["[因果机制] 1. 跑通单 Agent 循环"]
  step_guard_sandbox["[硬性约束] 2. 加沙盒与权限门禁"]
  step_eval_set["[硬性约束] 3. 建固定评测题集"]
  step_multi_agent["[因果机制] 4. 再扩展多角色编排"]
  step_single_loop -->|"先能跑再锁安全"| step_guard_sandbox
  step_guard_sandbox -->|"安全后建评测基线"| step_eval_set
  step_eval_set -->|"达标后再扩多角色"| step_multi_agent
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `step_single_loop` | 因果机制 | 客观事实 (fact) | **1. 跑通单 Agent 循环**：先用最简工具集跑通「思考 → 调工具 → 观察结果 → 终止」，不急着套复杂框架。 |
| `step_guard_sandbox` | 硬性约束 | 客观事实 (fact) | **2. 加沙盒与权限门禁**：危险操作必须经过人工审批或隔离沙盒，绝不直接暴露生产密钥。 |
| `step_eval_set` | 硬性约束 | 已验证经验 (verified_experience) | **3. 建固定评测题集**：没有固定题集对照，就无法判断换模型或改提示词到底变好了还是变坏了。 |
| `step_multi_agent` | 因果机制 | 已验证经验 (verified_experience) | **4. 再扩展多角色编排**：前三步稳固后，再按职责拆分为协调者、执行者与核查者。 |

### 场景推演与反事实边界 (Scenarios)
- **按四阶顺序推进（推荐）**（`ordered_20`）：单体可控、沙盒兜底、评测量化、最后才做多 Agent 协同。
- **跳过评测直接上多 Agent**（`jump_multi`）：多个 Agent 互相传递未经核验的猜测，错误被级联放大且无法定位责任节点。；失效节点：`step_multi_agent`