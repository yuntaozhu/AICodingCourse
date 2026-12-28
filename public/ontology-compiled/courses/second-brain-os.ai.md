## 本体知识编译摘要：second-brain-os

> **核心命题 (Thesis)**：把个人经验写进纯文本 Markdown 与 Git 仓库，用分层索引与去噪规则喂给 AI，才能让外脑在模型换代时持续复利。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  chat_reset["[核心问题] 聊天窗口关掉归零"]
  markdown_vault["[因果机制] 纯文本主权知识库"]
  write_gate["[硬性约束] 入库证伪门禁"]
  saliency_threshold["[边界参数] 入库显著性门槛"]
  markdown_vault --x|"跨模型继承记忆"| chat_reset
  write_gate -.->|"防脏数据污染"| markdown_vault
  saliency_threshold -->|"量化入库筛选标准"| write_gate
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `chat_reset` | 核心问题 | 客观事实 (fact) | **聊天窗口关掉归零**：提示词散落在网页历史里，换模型或换任务全部重新解释。 |
| `markdown_vault` | 因果机制 | 已验证经验 (verified_experience) | **纯文本主权知识库**：用本地 Markdown 文件夹 + Git 版本留痕构建可迁移记忆。 |
| `write_gate` | 硬性约束 | 已验证经验 (verified_experience) | **入库证伪门禁**：未经核验与无出处的 AI 总结禁止直接写入长期核心库。 |
| `saliency_threshold` | 边界参数 | 已验证经验 (verified_experience) | **入库显著性门槛**：只有经过实操验证且高于门槛分的笔记才准进入长期核心库。 |

### 场景推演与反事实边界 (Scenarios)
- **把笔记全存进封闭云端笔记软件，搬家时发生了什么？**（`course-sb-sass-lock`）：对比封闭数据库与本地 Markdown 仓库的迁移成本。；失效节点：`chat_reset`