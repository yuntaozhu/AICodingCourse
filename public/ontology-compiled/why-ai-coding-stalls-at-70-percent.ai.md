## 本体知识编译摘要：为什么大多数 AI Coding 项目在第 70% 失控？从聊天编程转向边界与门禁工程

> **核心命题 (Thesis)**：AI Coding 做到 70% 突然越改越乱，核心原因不是模型变笨，而是缺少目录白名单、确定性验收门禁（DoD）与双层知识库沉淀。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  symptom_70_stall["[核心问题] 做完 70% 后越改越乱"]
  cause_no_scope["[核心问题] 未锁死文件修改范围"]
  guard_scope_whitelist["[硬性约束] 先定目录白名单再动手"]
  guard_dod_gate["[硬性约束] 用测试与构建红灯卡死 DoD"]
  mech_double_kb["[因果机制] 双层知识库防重复踩坑"]
  cause_no_scope -->|"引发级联破坏"| symptom_70_stall
  guard_scope_whitelist -.->|"锁死修改半径"| cause_no_scope
  guard_dod_gate -.->|"拦截半成品退出"| symptom_70_stall
  mech_double_kb -->|"固化长期纪律"| guard_dod_gate
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `symptom_70_stall` | 核心问题 | 客观事实 (fact) | **做完 70% 后越改越乱**：前半程飞快，到联调阶段 AI 开始顺手改坏已写好的模块，修一个 Bug 冒出两个新 Bug。 |
| `cause_no_scope` | 核心问题 | 客观事实 (fact) | **未锁死文件修改范围**：对话流里没写清 In/Out of Scope，AI 默认顺手重写上下文之外的共用文件。 |
| `guard_scope_whitelist` | 硬性约束 | 已验证经验 (verified_experience) | **先定目录白名单再动手**：每次任务前显式写清允许改动的 2–3 个文件与禁止触碰区，超出范围立即拒绝。 |
| `guard_dod_gate` | 硬性约束 | 已验证经验 (verified_experience) | **用测试与构建红灯卡死 DoD**：聊天里的「差不多好了」不算完成，必须跑通 typecheck、单测与构建才算过关。 |
| `mech_double_kb` | 因果机制 | 已验证经验 (verified_experience) | **双层知识库防重复踩坑**：每次踩坑把避坑规则写回仓级 .mdc 或个人 Vault，让下一轮对话接在确定性规则之上。 |

### 场景推演与反事实边界 (Scenarios)
- **三道门禁护航（推荐）**（`prod_gates`）：Plan 锁白名单 → 改完跑 typecheck 与单测 → 踩坑规则写进 .mdc，70% 后依然可控收敛。
- **全靠对话流硬改**（`vibe_yolo`）：不写白名单、不跑测试全靠肉眼看，越到后期返工率越高。；失效节点：`symptom_70_stall`