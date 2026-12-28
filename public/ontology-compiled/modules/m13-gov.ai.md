## 本体知识编译摘要：m13-gov

> **核心命题 (Thesis)**：非技术负责人与产品经理不手写生产后端，也能用“数据规格 + 提示词契约 + 人工审批清单”完成高质量 AI 产品交接与治理验收。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  ambiguous_handoff["[核心问题] 口头交接需求"]
  gov_blueprint["[因果机制] 可交接治理蓝图"]
  honest_boundary["[硬性约束] 模拟与实测诚实边界"]
  gov_blueprint --x|"用规格替代口头猜测"| ambiguous_handoff
  honest_boundary -.->|"诚实标注验证范围"| gov_blueprint
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `ambiguous_handoff` | 核心问题 | 已验证经验 (verified_experience) | **口头交接需求**：只给几句模糊想法让研发自由发挥，上线后发现风控与权限全漏。 |
| `gov_blueprint` | 因果机制 | 已验证经验 (verified_experience) | **可交接治理蓝图**：包含数据边界、人工审批点、拒答规则与异常降级预案。 |
| `honest_boundary` | 硬性约束 | 客观事实 (fact) | **模拟与实测诚实边界**：明确区分治理沙盘模拟评审与真实生产系统实测验收。 |

### 场景推演与反事实边界 (Scenarios)
- **沙盘演练全绿，能直接对外宣称“已通过生产实测”吗？**（`m13-gov-overclaim`）：明确无代码治理毕业设计的能力边界与交付诚实原则。；失效节点：`honest_boundary`