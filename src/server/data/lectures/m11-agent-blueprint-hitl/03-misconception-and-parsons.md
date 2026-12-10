---
moduleId: m11
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m11-misc-finetune-facts" severity="high" mcpGuardrail="涉及时效性知识必须优先采用检索增强而非微调。所有资金与状态变更类写操作必须列入 hitlRequiredTools 并设置急停开关" antiPattern="禁止用 SFT 微调向模型塞入高频变更的企业制度，禁止将金额或写库操作置于无人工审批的自由循环中"}
**只写 Prompt 不写 Data PRD 与盲目微调**：试图用微调把每日更新的报销制度塞进权重，上线两周后制度微调就会全部过期且难以追溯。而把 A2A 跨代理委派和本地 MCP 工具混在一起，会让权限一路放大失控。

```ts twoslash file=misconception.ts
// @errors: 2322
type FactInjectionMethod = "rag_with_rls" | "llm_wiki_markdown";
const badChoice: FactInjectionMethod = "sft_finetune_daily_policy";
void badChoice;
```
:::

:::misconception{id="m11-misc-a2a-vs-mcp-and-ft" slideId="m11-pilot-and-parsons" severity="critical" mcpGuardrail="写操作与跨系统 A2A 委派必须收窄子任务权限并在执行前触发 HITL 人类确认。动态政策优先走 RAG/Wiki 而非微调权重" antiPattern="禁止只提交 Prompt 文案而缺少 Data PRD 敏感分级，禁止把所有业务流程一律替换为自由循环 ReAct Agent"}
**把微调当百科 + 缺急停 HITL 开关**：模型微调擅长教特定输出风格和领域语法，却不适合记忆每周改动的公司规章。而让没有任何确认按钮的 Agent 直接触发对外发送或财务入账，则是线上事故的直接诱因。

```ts twoslash file=misconception-2.ts
// @errors: 2322
interface HitlPolicy { allowAutoRefund: false; hasEmergencyStop: true }
const illegalPolicy: HitlPolicy = { allowAutoRefund: true, hasEmergencyStop: false };
void illegalPolicy;
```
:::

:::concept{id="m11-concept-triage-guide" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：把本该用确定性脚本+表单处理的标准审批强行做成自主 Agent，结果延迟翻倍还经常漏字段。
- **看似正常实则危险**：PRD 写满 5 页功能介绍，却只字未提“实习生能否检索到薪酬文档”“旧制度更新后怎么作废”。
- **上下文或工具失灵**：在 PRD 中允许 Agent 一次性挂载 12 个跨部门读写工具而不设步数上限和确认门禁。
- **止损处置规则**：严格套用 kb-m11-agent-prd-blueprint 模板并核查 HITL 对照表四象限。

**临床分诊三问（出现异常时依次核对）**：
1. 如果把该任务里的 LLM 推理换成固定决策流，能否覆盖 80% 主流程？
2. 文档过期作废与跨角色隔离在 Data PRD 中写明由哪几个元数据字段执行了吗？

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么先判定 Workflow vs Agent 再分配 MCP/A2A 与工具？** 先确定是不是真的需要动态自主环，能省掉 80% 不必要的复杂度与调试代价。
- **为什么 Data PRD 必须定义在写工具接入之前？** 若先接工具后补隐私分级，敏感客户 PII 早在测试期就已流进外部请求日志。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m11-agent-prd-blueprint` 规定：只提交 Prompt 文案而缺少 Data PRD 敏感分级与 HITL 审批表的设计文档，不允许进入研发排期。
::::
:::

:::parsons{id="m11-parsons-hitl" title="按蓝图规划与人工审批设计顺序排列以下动作（含 2 个干扰项）"}
1. `判定任务能否用 Routing / Chaining 等确定性 Workflow 替代自由 Agent`
2. `划分知识更新策略为 RAG 或编译式 Wiki，确定不盲目微调模型`
3. `编写 Data PRD 明确数据源 PII 分级、tenant_id 键与废止策略`
4. `编写 Prompt PRD 划分 MCP 只读工具与 A2A 委派边界，为写工具挂载 HITL 与急停`
#distractor `无论场景复杂与否，默认启用最大 30 轮的全自主 ReAct 循环`
#distractor `规定金额低于一万元的财务退款由 AI 跳过人工确认直接转账`
:::

:::parsons{id="m11-parsons-hitl-matrix" title="扩展练习：高风险写操作触发人工审批（HITL）前后的系统执行顺序（含 2 项干扰）"}
1. `模型识别用户意图并调用只读工具检索关联单据与合规限制`
2. `构建包含待改字段、影响摘要与过期时间的结构化写操作预览卡`
3. `强制挂起运行状态等待授权人工审阅并点击确认（支持一键急停拒绝）`
4. `校验人类审批令牌与幂等键后执行持久化写入并记录审计追踪`
#distractor `只要用户口头催促紧急就由模型自动替管理员签字审批`
#distractor `金额小于 5000 元的外部打款或删库动作全部跳过审批直接生效`
:::
