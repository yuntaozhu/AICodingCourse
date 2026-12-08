---
moduleId: m12
chapterTitle: "01 · 主线仓库演化与代码对照"
---

:::scrollycode{id="m12-scrolly-rls" slideId="m12-rag-sql-loop-diff" exportableRuleSlug="m12-rls-prefilter-citation"}
### 从全局 `SET` 裸查到事务内局部 `set_config` + 引用集交集检验

::::step{id="step-leak" file="before.ts" lines="1-4"}
错误代码既用了字符串拼接全局 `SET` 污染连接池，也没有过滤 `deprecated` 旧文档，更没有校对大模型输出的引用编号。
::::

::::step{id="step-rls-safe" file="after.ts" lines="8-22"}
安全版本将会话租户绑定限定在单事务 `set_config(..., true)`，并把返回 `docId` 组成白名单用于拦截幻觉引用。
::::

```ts twoslash file=before.ts
export async function queryKbUnsafe(db: { query: (sql: string, p?: unknown[]) => Promise<any[]> }, tenantId: string, vec: string) {
  await db.query(`SET app.current_tenant_id = '${tenantId}'`);
  return db.query("SELECT id, content FROM kb_chunks ORDER BY embedding <-> $1 LIMIT 5", [vec]);
}
```

```ts twoslash file=after.ts
export interface KbChunkRow {
  id: string;
  content: string;
}

export function verifyCitationsGrounded(citedIds: string[], allowedDocIds: Set<string>): boolean {
  return citedIds.length > 0 && citedIds.every((id) => allowedDocIds.has(id));
}

export async function queryKbSafe(
  runTx: <T>(fn: (q: (sql: string, p?: unknown[]) => Promise<KbChunkRow[]>) => Promise<T>) => Promise<T>,
  tenantId: string,
  vec: string
) {
  return runTx(async (query) => {
    await query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantId]);
    const rows = await query(
      "SELECT id, content FROM kb_chunks WHERE status = 'active' ORDER BY embedding <-> $1 LIMIT 5",
      [vec]
    );
    return { rows, allowedDocIds: new Set(rows.map((r) => r.id)) };
  });
}
```
:::

:::concept{id="m12-concept-arch-mechanics" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 控制流与信任边界架构图

```text
[百篇级个人知识] ──► [编译式 LLM Wiki: raw/ -> wiki/ -> index.md + log.md]
[万级企业多租户] ──► [BEGIN -> set_config LOCAL -> FORCE RESTRICTIVE RLS]
                                │
                                ▼
[Agentic 充分性判定 (<=4步)] ──► [[docId] 结果集交集校验] ──► [有据可依输出 / 诚实拒答]
```

### 两条知识库路线选型：编译式 `LLM Wiki` vs 企业多租户 `RLS 混合 RAG`

并不是所有知识问答都要搭建昂贵的分布式向量检索平台。针对 `workspace-ticket-kb` 的不同演进阶段：

| 维度 | 路线 A：编译式 `LLM Wiki`（Decoding AI 模式） | 路线 B：PostgreSQL `RESTRICTIVE RLS` 混合 RAG |
| :--- | :--- | :--- |
| **适用规模** | 百篇级个人/团队核心研究与教研知识 | 万级文档、高频增删改、严格多租户企业运行时 |
| **目录结构** | `raw/`（只读原材）→ `wiki/`（`[[wikilinks]]`）→ `index.md` + `log.md` | 关系表元数据 + 向量切片 + `RESTRICTIVE` RLS 策略 |
| **知识演进** | Ingest 编入 → Query 高质量结论回写 → 周期 `Lint` 排错 | 定时切片 + `Tombstone` 标记下线旧版（`status='deprecated'`） |

#### 三层记忆架构划分（源自 MS AI Agents Lesson 13）
1. **Document KB**：企业制度、工单历史与权威 PDF 文档；
2. **Short-Term Memory (Scratchpad)**：当前会话临时推理草稿，结束即释放或归档；
3. **Long-Term Memory**：跨会话留存偏好，入库前必须绑定所属 `tenant_id` 并防注入过滤。

#### 为什么同时需要 `LLM Wiki` 与 `RESTRICTIVE RLS` 两条路？
- 在几十到几百篇高度凝练的知识笔记场景下，Markdown + `index.md` + `[[wikilinks]]` 零运维且能通过写回不断成长；
- 一旦进入多人协作、多企业客户隔离、高频版本淘汰的生产环境，只有关系数据库事务配合 `FORCE ROW LEVEL SECURITY` 才能给出不可伪造的数据隔离保证。
::::

::::slot{type="fact" ttlDays="90"}
- **PostgreSQL `RESTRICTIVE` RLS + 连接池铁律**：单单 `ENABLE ROW LEVEL SECURITY` 不足以防止表所有者绕过，必须补上 `FORCE ROW LEVEL SECURITY`，并在事务内部调用 `set_config('app.current_tenant_id', $1, true)`。
::::
:::

:::scrollycode{id="m12-scrolly-wiki-schema" title="扩展对照：放任 AI 直接改原始资料 vs 三层隔离 LLM Wiki AGENTS.md 契约"}
::::step{id="step-wiki-mess" file="wiki-before.md" lines="1-4"}
无规范时，Agent 会直接修改原始文章内容，且问答新发现从来不回写目录，长期后到处是死链和过期结论。
::::
::::step{id="step-wiki-schema" file="wiki-after.md" lines="1-12"}
通过 Schema 规则锁死 raw/ 只读权限，要求每次编入同步更新 index.md 与 log.md，并周期运行 Lint 检查。
::::
```md file=wiki-before.md
# 知识库说明
你随便把新文档改写后放进文件夹就行，回答问题时自己搜一下全盘文件。
```
```md file=wiki-after.md
# AGENTS.md · LLM Wiki Schema
1. `raw/` 目录完全只读，禁止任何 Agent 覆盖或改写原始资料。
2. **Ingest**：新资料先写摘要页到 `wiki/` 并补齐 `[[wikilinks]]`，同步刷新 `index.md` 单行目录与追加 `log.md`。
3. **Query 复利**：优先通过 `index.md` 定位页面；高质量综合分析需作为新衍生卡片写回 `wiki/`。
4. **Lint 巡检**：周期扫描矛盾断言、Tombstone 过期文档与无人引用的孤立页。
```
:::

:::scrollycode{id="m12-scrolly-citation-guard" title="扩展实战 3：输出出口校验模型引用的 [docId] 真实存在"}
::::step{id="step-unverified-cite" file="cite-before.ts" lines="1-4"}
直接把模型生成的带方括号编号回答发给用户，一旦模型编造 [doc-99]，前端点不开甚至误导财务决策。
::::
::::step{id="step-set-intersection" file="cite-after.ts" lines="1-14"}
提取回复中全部引用 ID，与数据库当轮返回集合逐一求交集，发现伪造引用立刻降级为拒答提示。
::::
```ts twoslash file=cite-before.ts
// ❌ 仅信任模型表面生成的编号格式，未对照检索返回值核验
export function publishAnswerUnsafe(answerText: string): string {
  return answerText;
}
```
```ts twoslash file=cite-after.ts
// ✅ Citation Grounding 交集校验：剔除任何不在当轮授权集内的幻觉引用
export function verifyCitationGrounding(answerText: string, retrievedIds: Set<string>): { ok: boolean; answer: string; ghostIds: string[] } {
  const cited = Array.from(answerText.matchAll(/\[(doc-[a-z0-9-]+)\]/gi)).map((m) => m[1]);
  const ghostIds = cited.filter((id) => !retrievedIds.has(id));
  if (cited.length === 0 || ghostIds.length > 0) {
    return { ok: false, answer: "当前授权资料依据不足或引用校验未通过，请转人工复核。", ghostIds };
  }
  return { ok: true, answer: answerText, ghostIds: [] };
}
```
:::
