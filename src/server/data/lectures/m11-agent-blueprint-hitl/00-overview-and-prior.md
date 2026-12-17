---
moduleId: m11
moduleCode: M11
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "building-apps-ai-agents"
    pages: [28, 46]
  - bookId: "ai-agents-in-action"
    pages: [54, 70]
  - bookId: "ai-engineering-chip-huyen"
    pages: [188, 205]
  - bookId: "generative-ai-design-patterns"
    pages: [80, 95]
title: "Agent 产品蓝图与 HITL 治理：Workflow 五模式、双 PRD 与选型阶梯"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - reverse_teaching
sandboxIds: ["m11-pilot-studio"]
slideDeckRef: "Module11"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m11-over-agentic-hook"
    slideLabel: "3 步路由硬上多轮 ReAct 惨案"
  - sectionId: "sec-2-principle"
    slideId: "m11-workflow-vs-agent"
    slideLabel: "Anthropic 五模式与选型阶梯"
  - sectionId: "sec-3-contract"
    slideId: "m11-dual-prd-diff"
    slideLabel: "Data PRD + Prompt PRD 与 A2A 边界"
  - sectionId: "sec-4-lab"
    slideId: "m11-pilot-and-parsons"
    slideLabel: "HITL 人工审批对照表与决策树"
  - sectionId: "sec-5-reverse"
    slideId: "m11-pm-review-reverse"
    slideLabel: "EU AI Act Art.14 蓝图签收"
---

# M11 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **③决策与审批**。无代码也守主权；预制蓝图诚实边界。
> - 人必须拍板：选型阶梯（勿过度 Agent）；HITL / EU Art.14 签收；蓝图≠已上线系统
> - 可跑验真：`签收表字段齐全` · `Pilot 决策树走通`
> - 外脑写回：`agent-blueprint-signoff.md`、`_source-kb/m11/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m11/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m11/official/res-promptfoo.md` · `m11/repos/microsoft_ai-agents-for-beginners.md` · `m11/repos/rohitg00_ai-engineering-from-scratch.md` · `m11/repos/GeneArnold_AI-Agent-Engineering-Course.md`


> **模块核心问题**：不提前编写复杂 Agent 代码，如何输出一份让业务、风控与研发共同签收的 Agent 产品蓝图？

:::hook{id="m11-hook-over-agentic" slideId="m11-over-agentic-hook" kind="prediction"}
### 先猜后看：过度自主的报销与工单系统
**企业知识与工单协同工作台** 需要加一个“费用报销与工单分类分流”功能，原本只要 3 步固定流程（分类、校验票据字段、入库审批队列）。团队却直接上线了全自主多轮 ReAct Agent，顺便花三周去微调小模型来替代写规则，还不设人工审批开关。结果上线后平均耗时 18 秒、Token 成本翻了 20 倍，而且把未审核的报销单直接写入了财务表。

以下哪一项是立项前最应该先判定的架构选择题？
- A. 选择哪种前端 UI 图标库
- B. 判断该场景应采用确定性 Workflow 编排还是动态自主 Agent，并先走 Prompt/RAG 而非盲目微调
- C. 把 ReAct 最大循环次数从 10 轮增加到 30 轮
:::

:::answer{for="m11-hook-over-agentic" correctOption="B"}
自主性是用更高的延迟、费用与不可预测性换来的。能用代码固定编排的流程绝对不要交给自由 ReAct 循环。要注入时效性业务制度也应当选 RAG/上下文工程而不是花三周做微调。
:::

:::concept{id="m11-concept-blueprint" slideId="m11-workflow-vs-agent" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
好的 Agent 产品在写第一行提示词前，先把三张表定下来：**第一张表是 Workflow vs Agent 决策树**——凡是步骤固定可枚举的流程，优先用 Prompt Chaining、Routing、Parallelization、Orchestrator-Workers 或 Evaluator-Optimizer 这五种可控编排。**第二张表是 Data PRD**——把每份数据源的敏感分级、租户过滤键和废止周期写清楚。**第三张表是 Prompt PRD 与 HITL 审批表**——给所有只读工具和写入工具划边界，高风险写操作必须挂人工确认与急停开关。
::::

::::slot{type="fact" ttlDays="90" bookIds="building-apps-ai-agents,ai-agents-in-action,ai-engineering-chip-huyen,generative-ai-design-patterns"}
- **Anthropic《Building Effective Agents》**：区分代码编排的 5 种确定性 Workflow 与模型驱动自主 Agent。遵循最小自主权限（OWASP `ASI02`）原则。
- **模型定制选型阶梯（源自 `rohitg00 Phase 10/11`）**：Prompt / 上下文工程 → RAG 注入时效事实 → Structured Outputs 约束输出格式 → SFT / LoRA（仅用于教特定格式与风格，不用于背动态知识） → DPO 偏好调优。
- **EU AI Act Article 14 & OWASP `ASI09`**：高风险人工监督必须防止“自动化偏见（盲信全绿建议）”，并配备一键中断与安全兜底通道。
- **原典溯源**：`[building-apps-ai-agents P.28–46]` 对 Supervisor-Worker 与路由模式的对比。`[ai-engineering-chip-huyen P.188–205]` 对微调与 RAG 成本的衡量。
::::

::::slot{type="primer" audience="pm"}
**零代码 PM 桥接卡（白话对照）**：把 Context Window 想象成“会议桌面积”，把 MCP 看作“系统借用外部工具的授权插头”，把 A2A 看作“两个独立数字员工之间转交任务的工单”，把 RAG 看作“先查权限档案柜再开口回答”。不需要会写框架代码，也能把 Data PRD 和人工审批规则签清楚。
::::

::::slot{type="extension" audience="ai-coach"}
**平行案例分支（`Case 07` 运动医学免责门）**：涉及到肌肉拉伤建议或强度阈值调整时，必须强制划入高风险 HITL 审签边界并附带安全免责提示。
::::
:::

:::concept{id="m11-concept-human-ai-boundary" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：`M11` 开启 Track 3 运行时业务 Agent 产品设计与治理之路。重点回答“什么时候绝不该上多轮 ReAct Agent”“怎样通过 Data PRD + Prompt PRD + HITL 审批表把风险关进蓝图”，直接为 `M12` 运行时知识库与 `M13-Gov` 合规签收定下规则。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- Agent 系统双文档蓝图：Workflow vs Agent 判定卡 + Data PRD + Prompt PRD + HITL 审批对照表（AGENT_PRODUCT_BLUEPRINT.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **产品立项规格** | 写清楚确定性表单字段、状态流转与接口报错文案即可。 | Agent 引入不确定推理与工具调用，必须新增 Data PRD（权限与时效）与 Prompt PRD（工具预算与拒答/人工接管）。 |
| **架构复杂性判断** | 按流程步骤画固定流程图。 | 极易盲目追求“全自主 Agent”导致可控性丧失，必须用决策树先看能否用确定性 Workflow 收口。 |
| **跨职能协同分工** | PM 出 PRD 后研发写完再测试。 | PM 可用双 PRD 与模拟风险对照表先做规范校验（衔接 M13-Gov），再与工程实现（M12）严格解耦分工。 |

- **瓶颈转移结论**：产品设计瓶颈从“漏画界面弹窗”变成“漏设知识库权限边界、版本淘汰与 HITL 人工接管点”。

### 人机裁决分工边界

- **人类裁决**：业务场景是否必须由自主 Agent 解决，还是固定工作流更稳妥
- **人类裁决**：数据源敏感等级、tenantId/role 隔离键与过期失效阈值
- **人类裁决**：写操作 HITL 审批门禁与置信度不足时的拒答/转人工规则
- **AI 起草**：根据业务场景起草 Data PRD / Prompt PRD 初稿并补全常见异常场景清单
- **AI 起草**：列出可能触发工具误调或越权的对抗提问示例供 PM 审核
- **人机协同节奏**：人判定是否用 Agent -> 人锁定敏感数据源与 HITL 红线 -> AI 协助扩展双 PRD 与边界案例 -> 产研共审签收交接。

**禁止外包给 AI 自主拍板的事项**：
- 判断流程到底该用固定 Workflow 还是自主 Agent 的风险收益权衡
- 写死哪些高风险动作绝不允许自动放行（HITL 签字责任界定）
::::

::::slot{type="fact" ttlDays="120"}
- **Anthropic《Building Effective Agents》**：自主性是延迟、Token 成本与失控风险的权衡。能用确定性 Workflow 编排完成的任务，不要贸然改为自由循环 Agent。
- **模型定制选型阶梯（`rohitg00 Phase 10/11`）**：提示词与上下文规划 → RAG 注入动态知识 → Structured Outputs 约束格式 → SFT/LoRA 教风格语法 → DPO 偏好调优。
::::
:::
