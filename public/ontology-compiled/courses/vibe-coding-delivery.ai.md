## 本体知识编译摘要：vibe-coding-delivery

> **核心命题 (Thesis)**：从文科零代码工作台到一人公司全栈应用，关键是用“定稿保护隔离区 + 四象限护栏 + 并行工作区”管住 AI 不乱改已定稿资产。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  canon_overwrite["[核心问题] 定稿被 AI 静默改坏"]
  canon_isolation["[硬性约束] 定稿区只读锁定"]
  vertical_slice["[因果机制] 端到端最小切片交付"]
  slice_max_files["[边界参数] 单轮切片改动文件上限"]
  canon_isolation --x|"拦截越权改稿"| canon_overwrite
  vertical_slice -->|"受控增量演进"| canon_isolation
  slice_max_files -.->|"控制单轮改动爆炸半径"| vertical_slice
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `canon_overwrite` | 核心问题 | 已验证经验 (verified_experience) | **定稿被 AI 静默改坏**：让 AI 顺手润色或修一个小 bug，结果把已签核的正文或核心接口改乱。 |
| `canon_isolation` | 硬性约束 | 已验证经验 (verified_experience) | **定稿区只读锁定**：把已定稿目录设为只读保护区，只允许生成评审意见与待确认补丁。 |
| `vertical_slice` | 因果机制 | 已验证经验 (verified_experience) | **端到端最小切片交付**：先跑通界面—校验—存档最小闭环，再逐步叠加二期功能。 |
| `slice_max_files` | 边界参数 | 已验证经验 (verified_experience) | **单轮切片改动文件上限**：限制 AI 单次任务允许改动的文件数量，防止大面积误伤旧功能。 |

### 场景推演与反事实边界 (Scenarios)
- **只让 AI 查错别字，结果整篇定稿的语气和核心论点全被改写？**（`course-vibe-canon-drift`）：针对文科与内容创作者最高发的“AI 顺手改写定稿”事故。；失效节点：`canon_overwrite`