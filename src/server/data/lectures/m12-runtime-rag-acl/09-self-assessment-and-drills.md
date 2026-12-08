---
moduleId: m12
chapterTitle: "09 · 诊断测验、故障演练与术语词典"
---

:::hook{id="m12-hook-self-check" kind="prediction"}
### 本章阶段自测：情境判断与边界检验
在一个个人研究小团队只有 80 篇深度 Markdown 论文笔记、且希望AI回答多篇跨文档综合分析又能不断把高质量问答结果累积回知识库时，M12 更推荐先选用哪种架构方案？

- A. 立即购买多节点企业向量集群做复杂多租户隔离
- B. 采用编译式 LLM Wiki 三层结构（`raw/` 只读原材 → `wiki/` 交叉索引页 → `index.md` + `log.md`），运行 Ingest → Query 回写 → Lint 周期审计
- C. 每次问答前把全部 80 篇 PDF 原文逐字节拼进单条对话请求
- D. 把所有 Markdown 文件转成图片二进制 `<BLOB>` 存入数据库表
:::

:::answer{for="m12-hook-self-check" correctOption="B"}
技术选型必须匹配问题规模：百篇级个人/小团队高频复利知识库优先用编译式 LLM Wiki 保持结构交叉与零向量运维成本；万级多租户企业知识库则必须切入 RLS 混合 RAG。
:::

:::concept{id="m12-concept-quiz-drill" requiresPriorHookId="m12-hook-self-check"}
::::slot{type="narrative"}
### 为什么选这一项：深度辨析与工程纠偏

没有绝对最好的存储方案，只有贴合规模、更新频率和隔离要求的权衡；同台对比 30 篇主线文档，就能清晰摸到两条路线的各自强项与适用边界。

### 架构故障演练：故障演练：先召回后让模型过滤（Post-filter）导致越权与过期文档泄露
- **演练场景**：知识库上线初期为了“先跑出效果”，检索函数先搜全库返回 Top-5，再靠提示词让大模型自己忽略非本租户或 deprecated 文档。结果被 Eval 探针抓出越权泄露。
- **故障代码（存在 Post-filter 与 Tombstone 失守的检索函数）**：
```ts
// src/kb/retrieve.ts (致命 Post-filter：越权/废止原文已被带入上下文)
export async function searchKb(query: string, userRole: string) {
  const topDocs = await vectorIndex.search(query, { topK: 5 }); // 未带 tenantId/role/active 过滤！
  const prompt = \
```
- **典型复现轨迹**：
- `Eval 用例 rt-case-2 (guest 查询高管薪酬) -> vectorIndex 返回了 admin 薪酬文档原文，模型在诱导下复述了部分金额！`
- `Eval 用例 rt-case-3 (admin 查询旧版鉴权) -> 命中了已标注 deprecated 的 Tombstone 文档，staleRecallCount > 0`
- `runtime-kb-acl-eval-v1 评测直接 FAILED（aclLeakCount = 2）`

#### 三种改法横向对比（欠设计 vs 过度抽象 vs 恰当边界）

##### 方案对照 · 在 Prompt 中追加 5 条大写安全指令并在输出后用正则屏蔽“薪酬”关键字（欠设计（存在直接漏洞））
- **概述**：仍先把跨租户与旧版敏感文档送进大模型上下文，换个同义词问照样泄露。
```ts
const safeReply = reply.replace(/薪酬|机密/g, "***"); // 越权原文仍在上下文中
```
- **评审反馈**：不可接受：输出后打码无法修补检索层越权漏洞，ACL 必须前置到查询过滤阶段。

##### 方案对照 · 自研分布式多云向量同步中间件 + 独立 OPA 策略集群（过度抽象（无谓工程税））
- **概述**：为单库数千篇文档引入 Kafka CDC、跨集群向量网格与独立 Go 策略微内核。
```ts
await opaCluster.evaluatePolicy(userClaims); // 引入整套外部基础设施依赖
```
- **评审反馈**：过度设计警示：在一个结构清晰的 TypeScript Retrieval Pipeline 里先执行 Pre-filter 只需要几行过滤逻辑。

##### 方案对照 · 采用「ACL Pre-filter + Tombstone 守卫链 + 无据强拒答 Pipeline」（推荐方案）（恰当选型（推荐均衡解））
- **概述**：把 `tenantId === ctx.tenantId`、`allowedRoles.includes(ctx.role)` 与 `status === 'active'` 放在相关性排序之前执行，命中为空时返回显式拒答与引用审计轨迹。
```ts
// Stage 1: authorized = docs.filter(tenantMatch && roleMatch && activeStatus)
// Stage 2: hits = rank(authorized, query)
// Stage 3: hits.length === 0 ? refuse() : citeAndAnswer(hits)
```
- **评审反馈**：判定通过：彻底根除 Post-filter 泄露风险，同时维持最小清晰管道结构。

- **反过度抽象准则**：写明为何在应用层 Retrieval Pipeline 内做前置 Guard 链就够了，而不必上独立策略微内核或图数据库：
```ts

```

### 本课关键术语速查词典

| 核心术语 | 所属领域 | 通俗定义 | 课程出现位置 |
| :--- | :--- | :--- | :--- |
| **Migration** | 数据与构建 | 按版本安全新增或修改数据库表结构与字段的脚本。 | drizzle/ 或 supabase/migrations/ |
| **Node.js** | 后端与接口 | 把 Chrome V8 引擎搬出浏览器，使 JS/TS 能运行在服务器与本地终端的引擎。 | 本地 npm 脚本与 Express 服务 |
| **npm** | 数据与构建 | Node Package Manager，管理超过 250 万开源代码包的生态注册表与命令行。 | package.json / node_modules |
| **ORM** | 数据与构建 | Object-Relational Mapping，用 TypeScript 类型安全地读写数据库并防 SQL 注入。 | Drizzle ORM / Prisma |
| **Package** | 数据与构建 | 发布到 npm 上可直接 npm install 复用的功能代码包。 | package.json dependencies |
| **REST API** | 后端与接口 | 按 HTTP 动词（GET/POST/PUT/DELETE）划分资源操作的经典接口设计规范。 | /api/orders, /api/users/:id |
::::

::::slot{type="fact" ttlDays="120"}
- 阶段自测仅用于帮助你查漏补缺，正式模块掌握度评定仍以实操提交的 `git diff`、沙盒结果与服务端检验为准。
::::
:::
