## 本体知识编译摘要：ai-decision-making

> **核心命题 (Thesis)**：不要问单个模型“这个方案行不行”，而是用红蓝对抗沙盒逼出前提假设与失效条件，并在不可逆拍板前强制留出 30 秒人类确认闸门。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  sycophancy_bias["[核心问题] 单模型顺从偏见"]
  red_blue_arena["[因果机制] 红蓝对抗事前验尸"]
  signoff_gate["[硬性约束] 不可逆拍板闸门"]
  counter_argument_count["[边界参数] 红蓝对抗强制反例数"]
  red_blue_arena --x|"强制正反对抗去偏"| sycophancy_bias
  signoff_gate -.->|"拍板责任留给人类"| red_blue_arena
  counter_argument_count -->|"量化去偏质询深度"| red_blue_arena
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `sycophancy_bias` | 核心问题 | 客观事实 (fact) | **单模型顺从偏见**：聊天框倾向于迎合提问者预设，用漂亮话术掩盖致命风险。 |
| `red_blue_arena` | 因果机制 | 已验证经验 (verified_experience) | **红蓝对抗事前验尸**：隔离正反方角色，基于真实约束条件找出最可能的 3 个失败根因。 |
| `signoff_gate` | 硬性约束 | 客观事实 (fact) | **不可逆拍板闸门**：涉及资金、合同与对外发布前强制暂停，由人类签字确认。 |
| `counter_argument_count` | 边界参数 | 已验证经验 (verified_experience) | **红蓝对抗强制反例数**：要求反方 Agent 在拍板前必须找出至少几条可核验硬伤。 |

### 场景推演与反事实边界 (Scenarios)
- **把自己的商业计划书丢给 AI 评估，它夸了 800 字“极具前景”？**（`course-decision-echo-chamber`）：演示单模型迎合偏见与红蓝对抗推演的本质区别。；失效节点：`sycophancy_bias`