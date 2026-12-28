## 本体知识编译摘要：ai-research-decision

> **核心命题 (Thesis)**：无论是人文社科治学还是企业经营研判，核心都在于“原典出处必达 + 因果四问去伪 + 事前验尸压测”，拒绝漂亮但空洞的假综述。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  fake_citation["[核心问题] 编造出处与伪因果"]
  evidence_ledger["[因果机制] 证据账本与原典谱系"]
  causality_gate["[硬性约束] 红灯区审校与事前验尸"]
  min_independent_sources["[边界参数] 关键结论交叉印证源数"]
  evidence_ledger --x|"原文溯源拦截编造"| fake_citation
  causality_gate -.->|"区分相关与因果"| evidence_ledger
  min_independent_sources -->|"设定交叉核验门槛"| causality_gate
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `fake_citation` | 核心问题 | 客观事实 (fact) | **编造出处与伪因果**：AI 写得头头是道，但页码是编的，或把巧合当成因果规律。 |
| `evidence_ledger` | 因果机制 | 已验证经验 (verified_experience) | **证据账本与原典谱系**：每条论断绑定可回查的原文页码与版本，分离事实与推论。 |
| `causality_gate` | 硬性约束 | 已验证经验 (verified_experience) | **红灯区审校与事前验尸**：只人工深审关键转折与高风险结论，用反例质询逼出真因。 |
| `min_independent_sources` | 边界参数 | 已验证经验 (verified_experience) | **关键结论交叉印证源数**：规定每个核心判断至少需要几份独立一手出处支撑。 |

### 场景推演与反事实边界 (Scenarios)
- **AI 综述引用了某经典著作第 142 页，翻开书却根本没有这句话？**（`course-research-ghost-page`）：用证据账本与原文核验脚本杜绝学术与商业报告里的幽灵引文。；失效节点：`fake_citation`