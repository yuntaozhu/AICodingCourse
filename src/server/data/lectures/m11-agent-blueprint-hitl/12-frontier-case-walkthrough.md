---
moduleId: m11
chapterTitle: "12 · 前沿实战：带不可逆熔断闸门的起草 Agent"
---

:::concept{id="m11-concept-frontier-case" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 本课前沿开发案例：《带“不可逆熔断闸门”的商业合同与交易指令起草 Agent》

#### 一、探讨议题
自主智能体的权力边界在哪里？本案通过 Workflow vs Agent 判定树、Data/Prompt 双 PRD 与 HITL 审批态，确保外部动作在人签字前执行次数严格为 0。

#### 二、三步本地跟跑指令
1. 填写 Workflow vs Agent 选型卡，裁剪非必要的自主循环。
2. 编写包含敏感度、权限过滤键与预算熔断的 Data/Prompt 双 PRD。
3. 构建「草稿 → 人工审批 → 执行」三态界面并验证拦截测试。

#### 三、下课带走产出与验收命令
- **产出物**：双 PRD 蓝图 + 三态人工审批原型。
- **验收命令**：未点击确认前外部发送/下单执行次数为 `0`。
::::
:::

:::teacher{id="m11-case-script" duration="12m" only="instructor"}
### M11 课堂实操要点
- 演示把固定审批流硬做成自由多轮 Agent 导致的循环烧钱与误发事故，随后加上人工拍板闸门。
:::
