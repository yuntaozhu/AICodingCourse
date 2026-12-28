## 本体知识编译摘要：alphaos-quant-architect

> **核心命题 (Thesis)**：量化场景里 AI 写代码最致命的不是语法错，而是未来函数、T+1 算错与过拟合；必须用静态安全审计 + 样本外压力测试 + 本地模拟盘四重门禁护航。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  lookahead_trap["[核心问题] 未来函数与回测暴赚幻觉"]
  static_quant_audit["[硬性约束] 静态安全审计与规则锁"]
  oos_stress_test["[因果机制] 样本外与蒙特卡洛压力测试"]
  max_drawdown_pct["[边界参数] 单日最大回撤熔断线"]
  static_quant_audit --x|"代码级拦截未来函数"| lookahead_trap
  oos_stress_test -->|"合规源码方进压测"| static_quant_audit
  max_drawdown_pct -.->|"锁定压测尾部风控线"| oos_stress_test
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `lookahead_trap` | 核心问题 | 客观事实 (fact) | **未来函数与回测暴赚幻觉**：策略偷偷使用了未收盘数据，回测曲线笔直向上，一上实盘立刻亏损。 |
| `static_quant_audit` | 硬性约束 | 已验证经验 (verified_experience) | **静态安全审计与规则锁**：规则文件与审计脚本强制拦截未来函数、缺腿下单与无止损逻辑。 |
| `oos_stress_test` | 因果机制 | 已验证经验 (verified_experience) | **样本外与蒙特卡洛压力测试**：70/30 样本外切分与多路径回撤压测，剔除过拟合伪策略。 |
| `max_drawdown_pct` | 边界参数 | 已验证经验 (verified_experience) | **单日最大回撤熔断线**：实盘或模拟盘触发单日回撤阈值后强制降仓或停机。 |

### 场景推演与反事实边界 (Scenarios)
- **回测年化 180% 的策略，为什么实盘第一周就亏光？**（`course-quant-shift-zero`）：抓出大模型写量化策略时最高发的 Shift=0 未来函数偷看错误。；失效节点：`lookahead_trap`