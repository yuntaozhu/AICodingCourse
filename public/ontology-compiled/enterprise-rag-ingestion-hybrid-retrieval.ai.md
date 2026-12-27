## 本体知识编译摘要：企业级 RAG 为什么总在上线后翻车？从文档摄取到权限检索的全栈解法

> **核心命题 (Thesis)**：企业级 RAG 的难点不在调通大模型，而在离线摄取的 SHA-256 增量同步与五类存储解耦，以及在线检索的 ACL 权限前置过滤与双路召回重排。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  q_rag_fail["[核心问题] RAG 上线后为何翻车"]
  m_sha_ingest["[因果机制] SHA-256 差异重跑摄取"]
  c_five_stores["[核心主张] 五类存储产物各司其职"]
  c_acl_prefilter["[硬性约束] ACL 权限前置过滤"]
  m_hybrid_rrf["[因果机制] BM25 + 稠密双路召回"]
  p_rrf_k["[边界参数] RRF 平滑系数 k"]
  ev_rag_recall["[实证数据] 双路检索命中率对比"]
  q_rag_fail -->|"要求幂等更新"| m_sha_ingest
  m_sha_ingest -->|"驱动多库同步"| c_five_stores
  c_acl_prefilter -.->|"召回前过滤"| m_hybrid_rrf
  p_rrf_k -.->|"调节融合权重"| m_hybrid_rrf
  ev_rag_recall -->|"验证双路收益"| c_five_stores
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `q_rag_fail` | 核心问题 | 客观事实 (fact) | **RAG 上线后为何翻车**：把 RAG 简化成切块塞向量库，会导致权限越权、删文残留与专有名词漏召回。 |
| `m_sha_ingest` | 因果机制 | 客观事实 (fact) | **SHA-256 差异重跑摄取**：仅对新增或变更的文档切块重算向量，避免全量重建与状态漂移。 |
| `c_five_stores` | 核心主张 | 已验证经验 (verified_experience) | **五类存储产物各司其职**：对象存储、向量库、关系库、图谱与 BM25 倒排索引必须解耦同步。 |
| `c_acl_prefilter` | 硬性约束 | 客观事实 (fact) | **ACL 权限前置过滤**：权限标签必须在召回阶段下推到向量与 BM25 查询中，绝不事后截断。 |
| `m_hybrid_rrf` | 因果机制 | 客观事实 (fact) | **BM25 + 稠密双路召回**：用 RRF 融合精确关键词与语义向量，再经 Cross-Encoder 精排输出。 |
| `p_rrf_k` | 边界参数 | 已验证经验 (verified_experience) | **RRF 平滑系数 k**：调节头部高分排名与长尾召回片段在融合排序时的权重倾斜。 |
| `ev_rag_recall` | 实证数据 | 已验证经验 (verified_experience) | **双路检索命中率对比**：双路召回加精排在专业术语与长尾问题上明显高于纯向量检索。 |

### 场景推演与反事实边界 (Scenarios)
- **生产规范：ACL 前置 + 双路重排**（`rag_secure_hybrid`）：离线按 SHA-256 同步五类存储，在线先过滤用户权限再做 BM25+向量融合与重排。
- **踩坑反例：仅用纯向量库 + 后过滤**（`rag_naive_vector`）：缺少 BM25 导致工单号与 API 名称漏召回，事后过滤权限导致可用上下文数量骤减甚至为空。；失效节点：`c_acl_prefilter`、`m_hybrid_rrf`