## 本体知识编译摘要：youth-stem-maker

> **核心命题 (Thesis)**：不靠大模型心算蒙答案，而是用 AI 写确定性仿真代码把数理公式做成可拖滑块的交互实验，再把错题存进本地外脑。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  llm_mental_math["[核心问题] 大模型心算算错公式"]
  sim_script["[因果机制] 确定性仿真与滑块实验"]
  physics_guard["[硬性约束] 物理合理性测试锁"]
  sim_step_ms["[边界参数] 物理仿真时间步长"]
  sim_script --x|"代码计算替代心算"| llm_mental_math
  physics_guard -.->|"拦截越界假结果"| sim_script
  sim_step_ms -.->|"平衡仿真精度与帧率"| sim_script
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `llm_mental_math` | 核心问题 | 客观事实 (fact) | **大模型心算算错公式**：聊天框直接心算数值经常漏符号或算错物理边界。 |
| `sim_script` | 因果机制 | 已验证经验 (verified_experience) | **确定性仿真与滑块实验**：用脚本跑出精确轨迹与参数敏感性曲线，肉眼看懂规律。 |
| `physics_guard` | 硬性约束 | 客观事实 (fact) | **物理合理性测试锁**：自动拦截负数速度、概率大于 1 等违背常识的结果。 |
| `sim_step_ms` | 边界参数 | 已验证经验 (verified_experience) | **物理仿真时间步长**：步长过大会导致数值积分穿墙或能量不守恒，步长过小会拖慢页面交互。 |

### 场景推演与反事实边界 (Scenarios)
- **刹车仿真算出了“速度为 -18 m/s 倒车”？**（`course-stem-negative-speed`）：用确定性边界测试抓出 AI 生成公式里的隐藏物理错误。；失效节点：`physics_guard`