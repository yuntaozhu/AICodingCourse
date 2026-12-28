## 本体知识编译摘要：runtime-kb-acl

> **核心命题 (Thesis)**：企业知识库必须靠检索前 ACL 权限预过滤、过期文档硬淘汰与无出处拒答三条铁律，才能真正投入生产。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  post_filter_leak["[核心问题] 越权检索与过期制度混入"]
  acl_prefilter["[硬性约束] 查询前 ACL 预过滤"]
  tombstone_rule["[因果机制] 版本淘汰与出处溯源"]
  refusal_confidence["[边界参数] 有据作答置信门槛"]
  acl_prefilter --x|"物理隔离权限"| post_filter_leak
  tombstone_rule --x|"拦截过期制度"| post_filter_leak
  refusal_confidence -.->|"低于阈值强制拒答"| tombstone_rule
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `post_filter_leak` | 核心问题 | 客观事实 (fact) | **越权检索与过期制度混入**：先向量召回再让提示词过滤，极易泄露保密数据或引用废止文件。 |
| `acl_prefilter` | 硬性约束 | 客观事实 (fact) | **查询前 ACL 预过滤**：在数据库层先锁定 tenantId、角色权限与 active 状态。 |
| `tombstone_rule` | 因果机制 | 已验证经验 (verified_experience) | **版本淘汰与出处溯源**：旧版制度打上淘汰标记，每条结论必带原文锚点。 |
| `refusal_confidence` | 边界参数 | 已验证经验 (verified_experience) | **有据作答置信门槛**：低于门槛或缺少有效权限出处时直接触发拒答。 |

### 场景推演与反事实边界 (Scenarios)
- **去年已作废的报销旧规，为什么还是被客服 AI 答出来了？**（`course-kb-deprecated-policy`）：识别知识库缺少 Tombstone 淘汰标记的常见事故。；失效节点：`tombstone_rule`