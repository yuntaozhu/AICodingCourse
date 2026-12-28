## 本体知识编译摘要：ai-sports-coach

> **核心命题 (Thesis)**：把热爱的体育运动变成学 AI 的最佳入口：严格隔离确定性物理计算与教练语言建议，绝不让 AI 编造球速、坐标或伤病诊断。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  blob_or_swap["[核心问题] 数据静默损坏与人物跳变"]
  metric_calc["[因果机制] 透视标定与确定性力学算子"]
  sanity_check["[硬性约束] 物理越界与非空校验"]
  capture_fps["[边界参数] 视觉分析采样帧率"]
  metric_calc --x|"精确米制还原"| blob_or_swap
  sanity_check -.->|"拦截假指标传给 AI"| metric_calc
  capture_fps -->|"决定速度与轨迹精度"| metric_calc
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `blob_or_swap` | 核心问题 | 客观事实 (fact) | **数据静默损坏与人物跳变**：轨迹数组被存成 <BLOB> 字符串，或双人交错时 ID 突然互换。 |
| `metric_calc` | 因果机制 | 已验证经验 (verified_experience) | **透视标定与确定性力学算子**：用单应性变换把像素转成真实米制速度与 T 点控制率。 |
| `sanity_check` | 硬性约束 | 客观事实 (fact) | **物理越界与非空校验**：拦截速度为负、瞬移跳变与 <BLOB> 静默损坏数据。 |
| `capture_fps` | 边界参数 | 已验证经验 (verified_experience) | **视觉分析采样帧率**：高速球类挥拍瞬间的采样帧率决定轨迹连续性与算力消耗。 |

### 场景推演与反事实边界 (Scenarios)
- **数据库里轨迹存成了“<BLOB>”字符串，教练 AI 还在认真点评？**（`course-sports-blob-bug`）：还原真实壁球视觉教练项目中最隐蔽的数据静默损坏故障。；失效节点：`blob_or_swap`