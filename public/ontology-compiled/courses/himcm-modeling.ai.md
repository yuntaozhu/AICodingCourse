## 本体知识编译摘要：himcm-modeling

> **核心命题 (Thesis)**：借助标准建模脚手架、10 年真题知识库与敏感性自动化测试，普通高中生也能用 AI 平权参与国际数模竞赛并守住科学严谨性。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  blank_page_panic["[核心问题] 赛题开局无从下手"]
  modeling_scaffold["[因果机制] 真题脚手架与三轮推演"]
  sensitivity_gate["[硬性约束] 敏感性与稳健性检验"]
  monte_carlo_runs["[边界参数] 敏感性随机扰动次数"]
  modeling_scaffold --x|"快速落地基线模型"| blank_page_panic
  sensitivity_gate -.->|"验证结论稳健性"| modeling_scaffold
  monte_carlo_runs -->|"量化置信区间收敛度"| sensitivity_gate
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `blank_page_panic` | 核心问题 | 已验证经验 (verified_experience) | **赛题开局无从下手**：英文长赛题 + 脏数据清洗 + 不会调库，前两天耗在配环境里。 |
| `modeling_scaffold` | 因果机制 | 已验证经验 (verified_experience) | **真题脚手架与三轮推演**：复用历年模型框架，用 AI 快速实现多方案对比求解。 |
| `sensitivity_gate` | 硬性约束 | 客观事实 (fact) | **敏感性与稳健性检验**：强制跑通参数扰动实验，确保结论不因微小改动而崩塌。 |
| `monte_carlo_runs` | 边界参数 | 已验证经验 (verified_experience) | **敏感性随机扰动次数**：通过多次随机抽样检验模型排名与最优解是否稳定。 |

### 场景推演与反事实边界 (Scenarios)
- **AI 直接画了一张漂亮拟合图，评委一眼看出是假曲线？**（`course-himcm-fake-chart`）：防止只用示例假数据画图、未跑真实赛题数据的致命失误。；失效节点：`sensitivity_gate`