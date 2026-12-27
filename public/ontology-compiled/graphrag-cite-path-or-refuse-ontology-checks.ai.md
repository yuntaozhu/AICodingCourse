## 本体知识编译摘要：GraphRAG 的硬规矩：有路径才作答；本体裁判先算误报再当门禁

> **核心命题 (Thesis)**：GraphRAG 问答必须坚持「有完整证据路径才作答，无路径即拒答（Cite-or-Refuse）」，并且本体裁判要先校准误报率再作为门禁。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  q_fake_bridge["[核心问题] 孤立实体凑出虚假推理"]
  guard_cite_or_refuse["[硬性约束] 有路径才作答门禁"]
  mech_judge_calibration["[因果机制] 本体裁判误报率校准"]
  q_fake_bridge -->|"倒逼路径硬校验"| guard_cite_or_refuse
  mech_judge_calibration -->|"避免过严误杀"| guard_cite_or_refuse
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `q_fake_bridge` | 核心问题 | 客观事实 (fact) | **孤立实体凑出虚假推理**：只凭检索摘要或孤立节点名强行脑补关系，回答看似流畅实则无中生有。 |
| `guard_cite_or_refuse` | 硬性约束 | 已验证经验 (verified_experience) | **有路径才作答门禁**：任何关系断言必须回溯到已打开的原文段落或完整跳数路径，否则代码强制拒答。 |
| `mech_judge_calibration` | 因果机制 | 已验证经验 (verified_experience) | **本体裁判误报率校准**：上线本体规则裁判前先在标注集上测算误报率，防止把正确回答误杀成拒答。 |

### 场景推演与反事实边界 (Scenarios)
- **路径门禁 + 误报校准（推荐）**（`calibrated_graphrag`）：有原文路径才回答，无路径诚实拒答，且裁判误报可控。