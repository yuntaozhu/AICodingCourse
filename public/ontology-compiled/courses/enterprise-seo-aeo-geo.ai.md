## 本体知识编译摘要：enterprise-seo-aeo-geo

> **核心命题 (Thesis)**：GEO 的本质不是写堆砌关键词的水文，而是把企业权威事实做成机器可读的结构化证据与本体节点，同时严守口径一致性与不夸大红线。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  brand_hallucination["[核心问题] 品牌事实口径冲突与幻觉"]
  schema_twin["[因果机制] 结构化双生视图（Schema & Markdown Twin）"]
  geo_audit_gate["[硬性约束] 引用出处与合规红线门禁"]
  eval_question_count["[边界参数] 固定评测问题集规模"]
  schema_twin --x|"提供权威机器可读源"| brand_hallucination
  geo_audit_gate -.->|"守住合规与口径一致"| schema_twin
  eval_question_count -->|"量化验证口径一致率"| geo_audit_gate
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `brand_hallucination` | 核心问题 | 客观事实 (fact) | **品牌事实口径冲突与幻觉**：官网、白皮书与历史公告价格参数不一致，导致 AI 引用错误结论。 |
| `schema_twin` | 因果机制 | 已验证经验 (verified_experience) | **结构化双生视图（Schema & Markdown Twin）**：为公开页面配套 JSON-LD 与纯净 Markdown 证据视图供机器精准抓取。 |
| `geo_audit_gate` | 硬性约束 | 客观事实 (fact) | **引用出处与合规红线门禁**：所有品牌陈述必须绑定公开权威 URL 与版本号，禁止夸大效果承诺。 |
| `eval_question_count` | 边界参数 | 已验证经验 (verified_experience) | **固定评测问题集规模**：每次发版前用来抽样核验 AI 回答一致性的基准问题数。 |

### 场景推演与反事实边界 (Scenarios)
- **官网改了新定价，AI 搜索引擎还在引用两年前的旧价格？**（`course-geo-price-conflict`）：用统一权威事实源与过期淘汰检测解决品牌信息漂移。；失效节点：`brand_hallucination`