---
moduleId: m11
chapterTitle: "01 · 主线仓库演化与代码对照"
---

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

:::concept{id="m11-concept-arch-mechanics" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 五大确定性 Workflow 模式、协议分界与双文档规格（Data PRD + Prompt PRD）

**零代码产品经理导读**：不需要自己写底层 Python/TS，只要看清下面三张核心边界表就能准确验收研发蓝图：

| 编排模式 | 工作机制 | 典型适用场景 |
| :--- | :--- | :--- |
| **Prompt Chaining / Routing** | 按步骤串行处理或先分类再分流到专用分支 | 报销单类型识别、工单分拣与结构化校验 |
| **Parallelization** | 独立多视角同时审查或投票聚合 | 安全审核与合规规则并行检验 |
| **Orchestrator-Workers** | 主管拆分未知子任务交给执行节点汇总 | 复杂长文档调查与多文件修改 |
| **Evaluator-Optimizer** | 生成节点产出 + 独立评判节点打分返工 | 翻译润色、测试补充与代码审校 |

#### 协议与双文档规格
- **MCP vs A2A 分界（MS Lesson 11）**：MCP 负责单智能体向下取用工具与数据；A2A 负责跨系统智能体之间传递任务契约并收窄各自权限；
- **Data PRD**：规定哪些数据进库、PII 敏感字段如何脱敏、以及过时文档如何触发 Tombstone 失效；
- **Prompt PRD**：规定只读工具白名单、最大步数、必带引用格式、低置信度拒答文案与写操作 HITL 审批门。
::::

::::slot{type="fact" ttlDays="90"}
- **EU AI Act Article 14 & OWASP `ASI02` / `ASI09`**：高风险系统必须保留随时中止运行的急停开关（Emergency Stop），并在批准资金/写库前防止人类因界面流畅产生自动化偏见。
::::
:::

:::scrollycode{id="m11-scrolly-customization-ladder" title="扩展对照：盲目微调塞入实时制度 vs 分层选型契约"}
::::step{id="step-wrong-ft" file="ladder-before.ts" lines="1-4"}
试图把每周更新的报销额度通过微调权重写死在模型内部，制度一变就要重训且无法追溯具体来源条文。
::::
::::step{id="step-right-ladder" file="ladder-after.ts" lines="1-11"}
用 Workflow 路由结构处理状态流转，用带权限与版本的 RAG/Wiki 挂载实时制度，仅在风格约束需要时考虑轻量适配。
::::
```ts twoslash file=ladder-before.ts
// ❌ 试图靠微调记忆高频变更的业务政策
export const badConfig = { useFineTuningForPolicyUpdates: true, allowWriteWithoutHitl: true };
```
```ts twoslash file=ladder-after.ts
// ✅ 分层配置：确定性 Workflow + 实时受控知识 + 写操作人工门禁
export interface AgentArchitectureChoice {
  orchestration: 'deterministic-routing' | 'orchestrator-workers' | 'bounded-agent';
  dynamicFactsSource: 'rls-rag' | 'compiled-wiki';
  styleAdaptation: 'prompt-rules' | 'sft-lora';
  hitlRequiredForWrite: true;
}
```
:::
