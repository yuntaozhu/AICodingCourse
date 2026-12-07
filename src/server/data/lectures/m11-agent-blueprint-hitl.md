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
estimatedReadingMinutes: 20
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
    slideLabel: "HITL 人工审批矩阵与决策树"
  - sectionId: "sec-5-reverse"
    slideId: "m11-pm-review-reverse"
    slideLabel: "EU AI Act Art.14 蓝图签收"
---

## 1. 先验撞击：3 步表单能办完的事，为什么硬上多轮 Agent 会翻车？ {#sec-1-hook}

:::hook{id="m11-hook-over-agentic" slideId="m11-over-agentic-hook" kind="prediction"}
### 先猜后看：过度自主的报销与工单系统
**企业知识与工单协同工作台** 需要加一个“费用报销与工单分类分流”功能，原本只要 3 步固定流程（分类、校验票据字段、入库审批队列）。团队却直接上线了全自主多轮 ReAct Agent，顺便花三周去微调小模型来替代写规则，还不设人工审批开关。结果上线后平均耗时 18 秒、Token 成本翻了 20 倍，而且把未审核的报销单直接写入了财务表。

以下哪一项是立项前最应该先判定的架构选择题？
- A. 选择哪种前端 UI 图标库
- B. 判断该场景应采用确定性 Workflow 编排还是动态自主 Agent，并先走 Prompt/RAG 而非盲目微调
- C. 把 ReAct 最大循环次数从 10 轮增加到 30 轮
:::

:::answer{for="m11-hook-over-agentic" correctOption="B"}
自主性是用更高的延迟、费用与不可预测性换来的。能用代码固定编排的流程绝对不要交给自由 ReAct 循环；要注入时效性业务制度也应当选 RAG/上下文工程而不是花三周做微调。
:::

## 2. Anthropic 五模式、选型阶梯与双 PRD 规格 {#sec-2-principle}

:::concept{id="m11-concept-blueprint" slideId="m11-workflow-vs-agent" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
好的 Agent 产品在写第一行提示词前，先把三张表定下来：**第一张表是 Workflow vs Agent 决策树**——凡是步骤固定可枚举的流程，优先用 Prompt Chaining、Routing、Parallelization、Orchestrator-Workers 或 Evaluator-Optimizer 这五种可控编排；**第二张表是 Data PRD**——把每份数据源的敏感分级、租户过滤键和废止周期写清楚；**第三张表是 Prompt PRD 与 HITL 审批表**——给所有只读工具和写入工具划边界，高风险写操作必须挂人工确认与急停开关。
::::

::::slot{type="fact" ttlDays="90" bookIds="building-apps-ai-agents,ai-agents-in-action,ai-engineering-chip-huyen,generative-ai-design-patterns"}
- **Anthropic《Building Effective Agents》**：区分代码编排的 5 种确定性 Workflow 与模型驱动自主 Agent；遵循最小自主权限（OWASP `ASI02`）原则。
- **模型定制选型阶梯（源自 `rohitg00 Phase 10/11`）**：Prompt / 上下文工程 → RAG 注入时效事实 → Structured Outputs 约束输出格式 → SFT / LoRA（仅用于教特定格式与风格，不用于背动态知识） → DPO 偏好调优。
- **EU AI Act Article 14 & OWASP `ASI09`**：高风险人工监督必须防止“自动化偏见（盲信全绿建议）”，并配备一键中断与安全兜底通道。
- **原典溯源**：`[building-apps-ai-agents P.28–46]` 对 Supervisor-Worker 与路由模式的对比；`[ai-engineering-chip-huyen P.188–205]` 对微调与 RAG 成本的衡量。
::::

::::slot{type="primer" audience="pm"}
**零代码 PM 桥接卡（白话对照）**：把 Context Window 想象成“会议桌面积”，把 MCP 看作“系统借用外部工具的授权插头”，把 A2A 看作“两个独立数字员工之间转交任务的工单”，把 RAG 看作“先查权限档案柜再开口回答”。不需要会写框架代码，也能把 Data PRD 和人工审批规则签清楚。
::::

::::slot{type="extension" audience="ai-coach"}
**平行案例分支（`Case 07` 运动医学免责门）**：涉及到肌肉拉伤建议或强度阈值调整时，必须强制划入高风险 HITL 审签边界并附带安全免责提示。
::::
:::

:::sandbox{id="m11-sandbox-pilot" engine="deterministic" sandboxId="m11-pilot-studio" slideId="m11-pilot-and-parsons"}
**同台对抗实验 2（Routing Workflow vs 自由 ReAct）**：在设计模式推演台中切换「确定性路由（3 步固定流程）」与「无界 ReAct 自由探索」，对比两者在 100 次报销分类请求下的耗时、Token 花费与越权写入事故率。
:::

## 3. 双文档规格演进 Diff {#sec-3-contract}

:::scrollycode{id="m11-scrolly-prd" slideId="m11-dual-prd-diff" exportableRuleSlug="m11-dual-prd-blueprint"}
### 从口头许愿文档到强类型 `AgentBlueprintSpec`

::::step{id="step-vague-prd" file="before.ts" lines="1-5"}
模糊需求只写“智能帮用户查资料并自动执行业务操作”，既没有划分 MCP 工具和 A2A 跨代理边界，也没有设置步数上限或人工审批节点。
::::

::::step{id="step-strict-prd" file="after.ts" lines="6-22"}
完整规格显式指定 Workflow 形态、知识注入策略（拒绝盲目微调）、只读/写工具拆分与 HITL 审批门。
::::

```ts twoslash file=before.ts
export const vagueAgentPrd = {
  goal: "Let AI read all docs and automatically approve refunds.",
  maxSteps: 99,
  hitlEnabled: false,
};
```

```ts twoslash file=after.ts
export interface AgentBlueprintSpec {
  workflowPattern: "routing" | "chaining" | "orchestrator_workers";
  knowledgeStrategy: "prompt" | "rag" | "lora_style_only";
  protocolBoundary: "mcp-tool" | "a2a-delegation";
  readOnlyTools: string[];
  hitlRequiredTools: string[];
  maxSteps: number;
  citationRequired: true;
  emergencyStopEnabled: true;
}

export const ticketTriageBlueprint: AgentBlueprintSpec = {
  workflowPattern: "routing",
  knowledgeStrategy: "rag",
  protocolBoundary: "mcp-tool",
  readOnlyTools: ["search_kb_with_rls", "read_ticket"],
  hitlRequiredTools: ["approve_refund", "update_tenant_billing"],
  maxSteps: 4,
  citationRequired: true,
  emergencyStopEnabled: true,
};
```
:::

## 4. 反例剖析与审批清单重排 {#sec-4-lab}

:::misconception{id="m11-misc-finetune-facts" severity="high" mcpGuardrail="涉及时效性知识必须优先采用检索增强而非微调；所有资金与状态变更类写操作必须列入 hitlRequiredTools 并设置急停开关" antiPattern="禁止用 SFT 微调向模型塞入高频变更的企业制度，禁止将金额或写库操作置于无人工审批的自由循环中"}
**只写 Prompt 不写 Data PRD 与盲目微调**：试图用微调把每日更新的报销制度塞进权重，上线两周后制度微调就会全部过期且难以追溯；而把 A2A 跨代理委派和本地 MCP 工具混在一起，会让权限一路放大失控。

```ts twoslash file=misconception.ts
// @errors: 2322
type FactInjectionMethod = "rag_with_rls" | "llm_wiki_markdown";
const badChoice: FactInjectionMethod = "sft_finetune_daily_policy";
void badChoice;
```
:::

:::parsons{id="m11-parsons-hitl" title="按蓝图规划与人工审批设计顺序排列以下动作（含 2 个干扰项）"}
1. `判定任务能否用 Routing / Chaining 等确定性 Workflow 替代自由 Agent`
2. `划分知识更新策略为 RAG 或编译式 Wiki，确定不盲目微调模型`
3. `编写 Data PRD 明确数据源 PII 分级、tenant_id 键与废止策略`
4. `编写 Prompt PRD 划分 MCP 只读工具与 A2A 委派边界，为写工具挂载 HITL 与急停`
#distractor `无论场景复杂与否，默认启用最大 30 轮的全自主 ReAct 循环`
#distractor `规定金额低于一万元的财务退款由 AI 跳过人工确认直接转账`
:::

## 5. 反教 AI 与教师演示台本 {#sec-5-reverse}

:::reverse-teach{id="m11-rt-pm-review" slideId="m11-pm-review-reverse" mode="spec-fix" audience="pm"}
**蓝图纠偏**：下面是一份缺少写操作审批门、缺少拒答兜底且没有人工急停机制的客服 Agent 规格草稿，请按 EU AI Act Article 14 补全 4 条不可妥协的验收条款：
```json
{"step":1,"agent_name":"auto-refund-bot","tools":["read_kb","execute_refund"],"max_steps":20}
{"step":2,"failure":"Executed refund without human signoff and hallucinated missing policy clause."}
```
:::

:::teacher{id="m11-teacher-script" duration="90m" only="instructor"}
### 教师演示：带零代码 PM 45 分钟交付双 PRD
1. **Step 1（0–15m）**：用“餐厅点菜固定菜单 vs 未知探索”解释 Workflow 与 Agent 的本质区别，破除“全自主才算高级”的误解。
2. **Step 2（15–30m）**：现场投影 `rohitg00` 选型阶梯，说明什么时候改 Prompt、什么时候上 RAG、什么时候才值得用 LoRA。
3. **Step 3（30–45m）**：指导非技术 PM 学员填完一张包含 Data PRD、HITL 审批表和急停开关的蓝图，作为下节课研发对接依据。
:::
