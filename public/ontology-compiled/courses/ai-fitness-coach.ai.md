## 本体知识编译摘要：ai-fitness-coach

> **核心命题 (Thesis)**：把姿态识别、HRV 恢复曲线与三大供能系统（有氧/乳酸/ATP-CP）接进本地 AI 教练，在疲劳阈值到来前主动降载保护。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  overtraining_blindness["[核心问题] 凭感觉硬扛导致过度训练"]
  metabolic_monitor["[因果机制] 供能阈值与动作方差监测"]
  deload_switch["[硬性约束] 疲劳熔断降载开关"]
  acwr_ratio_pct["[边界参数] 急慢性训练负荷比（ACWR）"]
  metabolic_monitor --x|"量化识别疲劳前兆"| overtraining_blindness
  deload_switch -->|"触发恢复日保护"| metabolic_monitor
  acwr_ratio_pct -->|"设定负荷红线阈值"| deload_switch
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `overtraining_blindness` | 核心问题 | 已验证经验 (verified_experience) | **凭感觉硬扛导致过度训练**：忽略 HRV 下降与动作速度衰减，越练越累反而损伤专注力。 |
| `metabolic_monitor` | 因果机制 | 已验证经验 (verified_experience) | **供能阈值与动作方差监测**：结合 Zone 2 心率、速度衰减与关键点方差评估当前恢复状态。 |
| `deload_switch` | 硬性约束 | 已验证经验 (verified_experience) | **疲劳熔断降载开关**：连续 3 天恢复指数跌破基线时强制切换为低强度恢复日。 |
| `acwr_ratio_pct` | 边界参数 | 已验证经验 (verified_experience) | **急慢性训练负荷比（ACWR）**：本周急性负荷与过去 4 周慢性基线之比，用于预警伤病风险。 |

### 场景推演与反事实边界 (Scenarios)
- **连续熬夜后 HRV 暴跌，今天还该按计划冲大重量吗？**（`course-fitness-fatigue-override`）：演示生理指标熔断开关如何联动日常训练与认知负荷。；失效节点：`overtraining_blindness`