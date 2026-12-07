---
moduleId: m12
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m12-misc-post-filter" severity="critical" mcpGuardrail="所有运行时 RAG 查询必须通过数据库 RESTRICTIVE RLS 强制限制 tenant_id 与 status='active'，事务内只用 set_config(..., true)，且回答引用必须在当轮返回 ID 集合内" antiPattern="禁止先全库向量召回再在 Prompt 里要求模型过滤租户权限，禁止在连接池执行非局部 SET，禁止信任未经集校验的引用编号"}
**`ASI06` 记忆投毒与先召回后过滤**：如果短期与长期跨会话记忆没有同步打上租户 RLS 锁，一条恶意文档不仅当轮套取隐私，还会污染后续会话的长期记忆检索结果。

```ts twoslash file=misconception.ts
// @errors: 2322
type FilterStage = "DB_PREFILTER_RESTRICTIVE_RLS";
const insecureFilter: FilterStage = "PROMPT_POST_FILTER";
void insecureFilter;
```
:::

:::concept{id="m12-concept-triage-guide" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：把开发知识库的一份全量 Markdown 导出文件塞进 System Prompt 当作线上产品知识库，无权限隔离也无法动态更新淘汰。
- **看似正常实则危险**：常规提问测试全部回答流利，但只要问旧政策条款或越权探测，立刻一本正经编造或泄露秘密。
- **上下文或工具失灵**：按固定 500 字符硬切分数学推导或合规前提-结论条款，导致“前提条件”和“适用禁令”被切进两个分块里各自失真。
- **止损处置规则**：严格遵守 kb-m12-acl-prefilter-contract 与 kb-m12-hybrid-citation-grounding，区分双调用路径 KB 边界。

**临床分诊三问（出现异常时依次核对）**：
1. 在请求打入 LLM 之前，无权和已废弃的数据切片有没有在数据源查询环节就被物理排除？
2. 外部工具异常或模型陷入自我反思循环时，系统会在第几步、花费多少钱时硬性熔断？
::::

::::slot{type="fact" ttlDays="90"}
- 若输出引用编号 `[doc-99]` 不在当轮数据库真实返回 ID 集合中，必须触发强拦截并回退为“当前授权资料不足，无法回答”。
::::
:::

:::parsons{id="m12-parsons-sql-tx" title="按真实数据库与 Agentic 引用校验因果顺序排列语句（含 2 个干扰项）"}
1. `BEGIN;`
2. `SELECT set_config('app.current_tenant_id', $1, true);`
3. `SELECT id, content FROM kb_chunks WHERE status = 'active' ORDER BY embedding <-> $2 LIMIT 5;`
4. `COMMIT;`
5. `verifyCitationsGrounded(modelOutput.citedIds, allowedDocIds)`
#distractor `SET app.current_tenant_id = 'acme';`
#distractor `SELECT id, content FROM kb_chunks ORDER BY embedding <-> $2 LIMIT 5;`
:::

:::parsons{id="m12-parsons-agentic-rag" title="扩展练习：Agentic RAG + 引用交集校验运行顺序（含 2 项干扰）"}
1. `判定本次问题是否需要检索外部知识，必要时重写为精准查询词`
2. `开启事务绑定局部 tenant_id 并执行带有 active 状态过滤的混合检索`
3. `评估召回片段充分性（不足则在预算内补检一次，超出 maxSteps 熔断）`
4. `校验生成结果中的全部 [docId] 属于当轮返回集合后输出给用户`
#distractor `检索结果不足时由大模型根据预训练印象直接补全一条合规条例`
#distractor `把所有租户文档混在同一向量索引里并用提示词禁止模型泄露`
:::
