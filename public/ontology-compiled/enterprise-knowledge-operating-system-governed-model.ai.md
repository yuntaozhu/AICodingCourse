## 本体知识编译摘要：从 AI 知识库到企业知识操作系统：面向治理的七层控制面与 SLO 模型

> **核心命题 (Thesis)**：企业知识库要升级为可治理的操作系统，必须把身份权限、版本废止、证据溯源与服务等级（SLO）做成七层控制面，而不是堆砌更多向量切片。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  q_silo["[核心问题] 部门知识孤岛与越权"]
  mech_seven_layers["[因果机制] 七层治理控制面"]
  guard_acl_tombstone["[硬性约束] 权限前置与废止硬剔除"]
  guard_slo["[硬性约束] 定义可测量的知识 SLO"]
  q_silo -->|"倒逼分层治理"| mech_seven_layers
  guard_acl_tombstone -->|"守住安全与时效底线"| mech_seven_layers
  guard_slo -.->|"量化验收每层质量"| mech_seven_layers
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `q_silo` | 核心问题 | 客观事实 (fact) | **部门知识孤岛与越权**：各部门自建知识库导致口径打架，权限失控时低密级员工可能搜出高密级内容。 |
| `mech_seven_layers` | 因果机制 | 已验证经验 (verified_experience) | **七层治理控制面**：从摄取校验、身份权限、版本废止到审计可观测，逐层把规则写进代码。 |
| `guard_acl_tombstone` | 硬性约束 | 客观事实 (fact) | **权限前置与废止硬剔除**：查询前先下推租户与密级过滤，废止文档通过墓碑字段硬排除出默认视图。 |
| `guard_slo` | 硬性约束 | 已验证经验 (verified_experience) | **定义可测量的知识 SLO**：用引用准确率、拒答率与更新延迟三个硬指标验收系统，而不是看演示效果。 |

### 场景推演与反事实边界 (Scenarios)
- **七层控制面治理（推荐）**（`governed_os`）：先立权限前置与废止墓碑，再接入 SLO 监控，多部门共用同一套可信口径。
- **只靠提示词声明以新版为准**（`no_tombstone`）：旧版报销或合规文档未做硬剔除，模型仍会召回过期条款误导业务方。；失效节点：`guard_acl_tombstone`