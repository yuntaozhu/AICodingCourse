## 本体知识编译摘要：MCP 工具描述税：提示词还没读，窗口已被说明书吃掉

> **核心命题 (Thesis)**：在对话开始前就把几十个 MCP 工具的完整说明书塞进上下文，会直接吃掉大量 Token 并引发工具误选，必须采用按需懒加载。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  q_context_tax["[核心问题] 工具描述税吃空窗口"]
  q_wrong_tool["[核心问题] 相似工具引发误选死循环"]
  mech_lazy_load["[因果机制] 工具目录与按需懒加载"]
  guard_lean_schema["[硬性约束] 单工具参数少于 5 个"]
  q_context_tax -->|"稀释注意力导致误选"| q_wrong_tool
  mech_lazy_load -.->|"压低首轮 Token 开销"| q_context_tax
  guard_lean_schema -.->|"减少参数拼错"| q_wrong_tool
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `q_context_tax` | 核心问题 | 客观事实 (fact) | **工具描述税吃空窗口**：还没开始干活，几十个工具的 JSON Schema 已经占掉几万 Token。 |
| `q_wrong_tool` | 核心问题 | 客观事实 (fact) | **相似工具引发误选死循环**：参数繁多且命名相近的工具同时暴露时，模型更容易选错工具或传错参数。 |
| `mech_lazy_load` | 因果机制 | 已验证经验 (verified_experience) | **工具目录与按需懒加载**：首轮只暴露极简工具目录，确认任务意图后再按需加载对应工具的完整 Schema。 |
| `guard_lean_schema` | 硬性约束 | 已验证经验 (verified_experience) | **单工具参数少于 5 个**：保持参数扁平化与固定枚举，降低模型传参出错概率。 |

### 场景推演与反事实边界 (Scenarios)
- **目录路由 + 懒加载（推荐）**（`lazy_mcp`）：首轮轻量索引，按需拉取工具详情，既省 Token 又提高选工具准确率。
- **全量挂载 50 个 MCP 工具**（`eager_all`）：首轮上下文瞬间臃肿，响应变慢且模型频繁选错相似接口。；失效节点：`q_wrong_tool`