---
moduleId: m12
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m12-sandbox-pglite" engine="pglite" sandboxId="m12-pglite-rls-lab" widgetId="vector-dot-product" dimensions="6" slideId="m12-pglite-rls-lab"}
**同台对抗实验 3（`PGlite` 6 维基向量 + `RESTRICTIVE` RLS vs `LLM Wiki`）**：先用玻璃盒算清点积并关闭 RLS 抓出邻租户 `beta` 泄密与过期 `v1` 召回，再开启 `FORCE/RESTRICTIVE RLS` 见证 0 越权、0 过期，并对照 `LLM Wiki` 在跨文档综合作答中的表现。
```sql
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE kb_chunks (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'deprecated')),
  content TEXT NOT NULL,
  embedding vector(6) NOT NULL
);
ALTER TABLE kb_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE kb_chunks FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_strict_isolation ON kb_chunks AS RESTRICTIVE
  USING (tenant_id = nullif(current_setting('app.current_tenant_id', true), '') AND status = 'active');
```
:::

:::concept{id="m12-concept-bakeoff-lab" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

#### Lab 18 · 运行时 KB：ACL Pre-filter 与混合检索沙盘（`runtime-kb-rag` · 预计 15 分钟）
- **实验目标**：对照验证“检索前 ACL + status 过滤”与“先召回后 Prompt 掩盖”的安全差异、混合检索与 Tombstone 版本淘汰。
- **初始状态**：内置多租户医疗/数学/规章文档切片，含过期文档（deprecated）与跨租户敏感条款。
  - 交付产物：零越权检索验证截图或检索过滤契约清单
  - 验收准则：低权限角色 0 越权召回、deprecated 文档被 Tombstone 拦截、输出绑定精确 docId 引用
  - 典型失误：先召回 Top-K 后用 Prompt 约束保密导致原文泄露给模型与攻击者
  - 安全边界：教学模拟沙盘仅演示检索过滤逻辑，不等价于生产级向量库或 KMS 隔离部署。

#### Lab 19 · 运行时 Agent 工具循环与熔断沙盘（`agent-workflow-sim` · 预计 15 分钟）
- **实验目标**：对比 Workflow 与自主 Agent 步数/费用预算、工具白名单校验、人工确认门禁及工具故障回退。
- **初始状态**：可切换预设轨迹（受控合规、工具无限重试死循环、越权写库未审批）的执行流浏览器。
  - 交付产物：含 maxSteps 熔断与 HITL 挂起条件的运行时控制参数
  - 验收准则：验证死循环能在步数阈值内停机，写操作能挂起等待人工确认
  - 典型失误：无预算上限的反思循环耗尽配额或直接触发未授权写操作
  - 安全边界：所有工具执行均为本地确定性状态机模拟，不会真实修改外部系统。

### 6 维语义基向量心算验证（`vector-dot-product` + `PGlite` RLS）

- 课程故意采用 6 个直观可读维度：`[财务权限, 研发规范, 公开FAQ, 客户PII, 报销v2, 医疗合规]`，避免直接抛出 1536 维向量制造理解黑盒。
- **心算步骤**：设查询向量为 `[0.9, 0.1, 0.1, 0.0, 0.8, 0.0]`。邻租户 `beta` 的一条保密财务规定即使点积得分高达 `0.85`，如果没有数据库层 `AS RESTRICTIVE` RLS 策略在召回前执行硬过滤，该条记录依然会进入 Top-2 上下文窗引发越权泄露。

### 实验过程说明

### 同台对抗实验 3：`LLM Wiki` vs `PGlite RESTRICTIVE RLS` + 6 维可解释向量

在同一批 30 篇主线工单规范与制度文档上完成两组对比，彻底破除向量黑盒：

1. **6 维语义基向量心算（`vector-dot-product` 玻璃盒）**：手算 `[财务权限, 研发规范, 公开FAQ, 客户PII, 报销v2, 医疗合规]` 六个清晰维度上的点积得分，亲眼证实若无 RLS 前过滤，高相似度邻租户条款必进 Top-2。
2. **跨文档综合 vs 权限刚性**：在单人跨 5 篇制度归纳对比题中，`index.md + [[wikilinks]]` 往往给出更连贯的脉络总结。而在多租户并发过滤题中，`PGlite` `RESTRICTIVE RLS` 实现 **0 跨租户与 0 过期版本泄漏**。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：在未启用 RLS 的 `PGlite` 中运行 6 维向量查询，亲眼抓出邻租户 `beta` 越权命中。
- **Stage B（施加边界约束）**：开启 `FORCE` + `AS RESTRICTIVE` RLS 并结合 `status = 'active'`，验证零越权与零过期召回。
- **Stage C（极值与破坏测试）**：让模型输出包含未返回 ID `[doc-99]`，确认交集校验阻断输出并安全拒答。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m12-acl-prefilter-contract` 与 `kb-m12-hybrid-citation-grounding` 为运行时知识库上线的核心前置验收条目。
::::
:::
