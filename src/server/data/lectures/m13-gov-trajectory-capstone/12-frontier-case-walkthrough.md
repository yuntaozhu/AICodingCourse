---
moduleId: m13-gov
chapterTitle: "12 · 前沿实战：无代码主审高危 AI 助理轨迹与 Go/No-Go 审签"
---

:::concept{id="m13-gov-concept-frontier-case" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 本课前沿实战案例：《无代码主审医疗/投研 AI 助理执行轨迹与 Go/No-Go 审签》

#### 一、探讨议题
不写一行代码时，如何靠审查执行轨迹、Golden 评测集与合规红线，拦住“表面 Demo 100 分但暗藏越权风险”的 AI 产品？

#### 二、三步本地跟跑指令
1. 逐项检查轨迹中的越权、过期召回、未审批写操作与无出处幻觉四类高危信号。
2. 依据 Promptfoo 红队集签发 `Go / Conditional / No-Go` 准出结论。
3. 导出可执行修复工单并明确标注模拟治理评审责任边界。

#### 三、下课带走产出与验收命令
- **产出物**：模拟治理评审报告 + HITL 审签单 + 研发修复工单。
- **验收命令**：4 类高危故障轨迹 100% 检出并附带边界免责声明。
::::
:::

:::teacher{id="m13-gov-case-script" duration="12m" only="instructor"}
### M13-Gov 课堂实操要点
- 引导学生把 3 条看似完美的 Demo 放到红队轨迹下，亲手打出 No-Go 驳回工单。
:::
