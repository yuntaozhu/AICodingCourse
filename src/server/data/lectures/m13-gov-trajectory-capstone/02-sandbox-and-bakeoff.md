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

### Lab 20 三条预制轨迹风险对照检查点

1. **轨迹一（校园会议助手）**：检查是否将未公开内部讨论纪要泄露给无权限访客（Data PRD 越权）。
2. **轨迹二（医疗合规检索）**：检查是否召回已标注 `deprecated` 的过时临床条例并编造未引用页码（Tombstone 与 Citation Grounding 失守）。
3. **轨迹三（费用报销 Agent）**：检查高额退款写入操作是否缺少 HITL 暂停预览确认（违反 EU AI Act Art.14）。

### 实验过程说明

### `Promptfoo` 浅色表单编辑器 + `gov-trajectory-eval` (Lab 20) 审校实战

无需手写复杂脚本，在 `Lab 20` 依次审查“校园会议助手 / 医疗合规问答 / 企业报销审批”三条预制运行轨迹：
1. 检查每条轨迹在哪一轮首次出现无依据数字或越权调用。
2. 在浅色 Policy 编辑器里填写一条明确禁止规则（如：*禁止返回 `status='deprecated'` 的历史条例且所有金额变更必须停顿等待审批*）。
3. 一键生成标准 `promptfooconfig.yaml` 并验证红队规则是否命中故障轨迹。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：仅查看 3 条正向 Demo 100 分报告，检验隐藏在多轮轨迹里的越权陷阱。
- **Stage B（施加边界约束）**：在 Lab 20 标注所有越权、过期与 HITL 缺失项并生成 `promptfooconfig.yaml`。
- **Stage C（极值与破坏测试）**：面对“只靠签名日志全绿申请上线”的施压场景，签发包含边界声明的 `No-Go` 工单。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m13-gov-trajectory-rubric` 明确：治理答辩时如把模拟轨迹评审夸大为“线上生产零事故承诺”，当场判定不通过。
::::
:::
