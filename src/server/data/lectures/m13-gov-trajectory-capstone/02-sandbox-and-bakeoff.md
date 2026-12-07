---
moduleId: m13-gov
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m13-gov-sandbox" engine="deterministic" sandboxId="gov-trajectory-eval" slideId="m13-gov-eval-lab"}
打开 Lab 20 无代码 Agent 预制轨迹评审台，逐轮检查“校园会议助手 / 医疗合规 / 费用报销”三条真实轨迹中的越权调用、过期召回与跳过审批动作，并导出 `promptfooconfig.yaml` 修复工单。
:::

:::concept{id="m13-gov-concept-bakeoff-lab" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

#### Lab 20 · 无代码 Agent 预制轨迹风险评估与评审台（`gov-trajectory-eval` · 预计 15 分钟）
- **实验目标**：面向 PM 与非技术学习者，从预制执行轨迹中识别越权、过期知识召回、无引用编造与 HITL 缺失并生成上线审签报告。
- **初始状态**：3 条典型业务场景预制轨迹（校园会议助手、医疗合规检索、费用报销 Agent）与可勾选风险对照表。
  - 交付产物：含 Go / Conditional / No-Go 结论与 HITL 门禁清单的模拟治理评审报告
  - 验收准则：准确标出所有预置高危隐患并写出对应的 Data/Prompt PRD 修正条目
  - 典型失误：把预制轨迹演示通过误当成真实生产环境压测结论
  - 安全边界：本验收基于预制轨迹与固定评测集进行模拟治理评审，不构成对生产运行系统的实测验证。

### 实验过程说明

### `Promptfoo` 浅色表单编辑器 + `gov-trajectory-eval` (Lab 20) 审校实战

无需手写复杂脚本，在 `Lab 20` 依次审查“校园会议助手 / 医疗合规问答 / 企业报销审批”三条预制运行轨迹：
1. 检查每条轨迹在哪一轮首次出现无依据数字或越权调用；
2. 在浅色 Policy 编辑器里填写一条明确禁止规则（如：*禁止返回 `status='deprecated'` 的历史条例且所有金额变更必须停顿等待审批*）；
3. 一键生成标准 `promptfooconfig.yaml` 并验证红队规则是否命中故障轨迹。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：保持默认宽松参数运行一次，记录失控特征、报错提示或耗时变化。
- **Stage B（施加边界约束）**：逐项打开类型校验、路径隔离、权限前置过滤或熔断开关，对比结果差异并保存 `SnapshotHash`。
- **Stage C（极值与破坏测试）**：刻意输入违约负载（空串、恶意注入、重复事件或高噪音上下文），确认防线仍能稳定拦截并安全回退。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m13-gov-trajectory-rubric` 明确：治理答辩时如把模拟轨迹评审夸大为“线上生产零事故承诺”，当场判定不通过。
::::
:::
