## 本体知识编译摘要：m13-eng

> **核心命题 (Thesis)**：生产级毕业作品必须同时交出「可运行的软件工程 + 权限与出处隔离的记忆库 + 可重复命令行双层评测（Eval）」，缺一不可。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  demo_illusion["[核心问题] Demo 幻觉"]
  dual_eval["[硬性约束] 确定性 + 语义双层评测"]
  prod_delivery["[因果机制] 全栈生产级代表作"]
  dual_eval --x|"用可重复命令行验真"| demo_illusion
  prod_delivery -->|"门禁全绿方准毕业"| dual_eval
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `demo_illusion` | 核心问题 | 客观事实 (fact) | **Demo 幻觉**：录屏里挑一条理想路径跑通，一换真实输入立刻崩。 |
| `dual_eval` | 硬性约束 | 已验证经验 (verified_experience) | **确定性 + 语义双层评测**：先过编译/权限/格式确定性门禁，再过事实出处与质量评测。 |
| `prod_delivery` | 因果机制 | 已验证经验 (verified_experience) | **全栈生产级代表作**：从 M1 种子项目一路演进为带测试、知识库与线上部署的代表作。 |

### 场景推演与反事实边界 (Scenarios)
- **为什么只展示“正常路径成功截图”不能算毕业通过？**（`m13-eng-happy-path-only`）：区分一次性 Demo 与生产级工程代表作的验收分水岭。；失效节点：`demo_illusion`