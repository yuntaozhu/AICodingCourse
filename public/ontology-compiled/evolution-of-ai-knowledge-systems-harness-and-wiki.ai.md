## 本体知识编译摘要：AI 知识系统的演进全景：从专家系统、上下文工程到 Harness 与 LLM Wiki

> **核心命题 (Thesis)**：AI 知识系统正从「把一切塞进向量库」演进为「确定性外围护栏（Harness）+ 构建期预编译 Wiki」，把推理留给模型，把秩序留给工程。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  q_context_rot["[核心问题] 上下文腐烂与失忆"]
  mech_context_eng["[因果机制] 上下文工程与卸载"]
  mech_llm_wiki["[因果机制] 构建期预编译 Wiki"]
  guard_harness["[硬性约束] 外围 Harness 护栏"]
  q_context_rot -->|"催生窗口预算控制"| mech_context_eng
  mech_context_eng -->|"推动语料预编译"| mech_llm_wiki
  guard_harness -.->|"约束生成与校验边界"| mech_llm_wiki
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `q_context_rot` | 核心问题 | 客观事实 (fact) | **上下文腐烂与失忆**：窗口越塞越满导致模型注意力稀释、推理退化，每次对话都像从零开始。 |
| `mech_context_eng` | 因果机制 | 已验证经验 (verified_experience) | **上下文工程与卸载**：按阶段动态拼装窗口，大体积观察结果先落盘再按需回读。 |
| `mech_llm_wiki` | 因果机制 | 已验证经验 (verified_experience) | **构建期预编译 Wiki**：把稳定语料提前编译为带目录与双链的 Markdown Wiki，避免每次提问现场拼接。 |
| `guard_harness` | 硬性约束 | 客观事实 (fact) | **外围 Harness 护栏**：模型只负责提议动作，停机条件、权限校验与预算熔断永远写在代码里。 |

### 场景推演与反事实边界 (Scenarios)
- **Harness + 预编译 Wiki**（`harness_wiki`）：稳定知识预编译、动态证据按需检、执行边界代码锁死，兼顾速度与准确率。