## 本体知识编译摘要：visual-video-aesthetics

> **核心命题 (Thesis)**：用结构化分镜脚本、离散设计参数与音画时长自动校验取代“抽卡出片”，让一个人也能稳定产出电影级科普视频与高质感界面。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  gacha_drift["[核心问题] 抽卡漂移与音画错位"]
  code_timeline["[因果机制] 代码驱动分镜与离散参数"]
  av_sync_gate["[硬性约束] 音画时长校验门禁"]
  av_drift_tolerance_ms["[边界参数] 音画允许漂移阈值"]
  code_timeline --x|"确定性可控渲染"| gacha_drift
  av_sync_gate -.->|"防 1.5 秒漂移"| code_timeline
  av_drift_tolerance_ms -->|"量化时间轴门禁线"| av_sync_gate
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `gacha_drift` | 核心问题 | 已验证经验 (verified_experience) | **抽卡漂移与音画错位**：文生视频改一个字整段重抽，剪辑后字幕和配音慢了 1.5 秒。 |
| `code_timeline` | 因果机制 | 已验证经验 (verified_experience) | **代码驱动分镜与离散参数**：用 JSON 分镜控制镜头时长、色板与字阶，改文案一键重渲染。 |
| `av_sync_gate` | 硬性约束 | 客观事实 (fact) | **音画时长校验门禁**：合成前自动比对配音长度与画面帧数，超出阈值立即阻断。 |
| `av_drift_tolerance_ms` | 边界参数 | 已验证经验 (verified_experience) | **音画允许漂移阈值**：控制单段配音与对应画面帧数之间的最大时间差。 |

### 场景推演与反事实边界 (Scenarios)
- **改了一句配音台词，整条视频后面全部音画不同步？**（`course-video-1500ms-drift`）：用代码时间轴与时长校验门禁根治手动剪辑的连锁错位。；失效节点：`av_sync_gate`