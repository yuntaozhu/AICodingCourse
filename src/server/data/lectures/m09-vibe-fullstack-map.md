---
moduleId: m9
moduleCode: M9
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "the-vibe-coders-handbook-2026"
    pages: [12, 28]
  - bookId: "database-internals"
    pages: [164, 172]
  - bookId: "building-genai-fastapi"
    pages: [22, 30]
title: "Vibe 全栈白盒图谱：三层信任边界、事务回滚与报错解码"
estimatedReadingMinutes: 20
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - causal_counterfactual
sandboxIds: ["vibe-stack-map", "arch-decision-sim", "m9-pglite-tx-lab"]
slideDeckRef: "Module9"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m9-vanishing-state-hook"
    slideLabel: "刷新丢数据与 CORS 401 事故"
  - sectionId: "sec-2-principle"
    slideId: "m9-three-tier-boundary"
    slideLabel: "UI / API / DB 三层边界与 Veracode 警报"
  - sectionId: "sec-3-contract"
    slideId: "m9-either-or-adr"
    slideLabel: "SET LOCAL 事务与五步报错解码"
  - sectionId: "sec-4-lab"
    slideId: "m9-pglite-tx-lab"
    slideLabel: "PGlite 事务 COMMIT vs ROLLBACK"
  - sectionId: "sec-5-reverse"
    slideId: "m9-whitebox-audit"
    slideLabel: "反绕过 CORS 与环境预检自查"
---

## 1. 先验撞击：点提交弹绿灯，为什么一刷新就全部消失？ {#sec-1-hook}

:::hook{id="m9-hook-vanishing-state" slideId="m9-vanishing-state-hook" kind="prediction"}
### 先猜后看：只活在浏览器内存里的工单系统
在把 **企业知识与工单协同工作台** 跑起来时，页面新建工单顺畅、列表也立刻多出一行；但按 `F5` 刷新页面后记录全空，同时开发者工具里出现 `401` 与 `CORS` 红字。如果让 AI 修这个问题，它给出方案：“把后端鉴权校验先注释掉，并在前端 `localStorage` 里存一份副本应付刷新”。

按照这套方案修改后，最先暴露的系统级隐患是什么？
- A. 前端页面加载变慢
- B. 所有用户都能无鉴权读取修改他人数据，且跨设备状态完全不同步
- C. 浏览器会在 `localStorage` 超过 1KB 时自动清理
:::

:::answer{for="m9-hook-vanishing-state" correctOption="B"}
`localStorage` 只是单台设备浏览器的本地缓存，不能当作多用户持久化底座；直接注释服务端鉴权更是把管理接口暴露给任意请求。遇到 `401` 和 `CORS` 时，应当沿 UI、API 与数据库三层定位断层，而不是拆掉门锁。
:::

## 2. 现代全栈三层架构与环境底座 {#sec-2-principle}

:::concept{id="m9-concept-three-tiers" slideId="m9-three-tier-boundary" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
不管外层换多少框架，现代 Web 应用永远只有三层职责：**浏览器展示层（UI）**负责交互与表单状态；**服务端信任层（API + Auth）**负责身份校验、入参检查与密钥调用；**持久化层（DB + Transaction）**负责多用户写入一致性与隔离。

遇到报错不要直接把整段红字复制给 AI 盲猜，而是先判层：`Network` 返回 `4xx` 归属客户端传参或鉴权头；`5xx` 查服务端日志与连接池；数据刷新丢失则查建表迁移是否已真正推到远端数据库。
::::

::::slot{type="fact" ttlDays="90" bookIds="the-vibe-coders-handbook-2026,database-internals,building-genai-fastapi"}
- **Either/Or 与协同选型**：例如关系型持久化在 `Drizzle` 与 `Prisma` 间二选一，而 `React + Zod + Express/FastAPI + Postgres` 则是协同流水线；混用两套 ORM 会造成连接池与事务割裂。
- **数据库连接池防串租户铁律**：在复用连接池环境下设置会话上下文变量，必须放在事务内使用局部命令 `SELECT set_config('app.current_tenant_id', $1, true)`，严禁使用连接级全局 `SET`。
- **原典溯源**：`[the-vibe-coders-handbook-2026 P.12–28]` 的餐厅三层类比与高频报错速查；`[database-internals P.164–172]` 对 ACID 原子回滚的讲解。
::::

::::slot{type="primer" audience="all"}
**AI 开发环境与网络基础（对应 `rohitg00 Phase 00` 与 `verify_setup`）**：以 `VITE_` 开头的环境变量会被打包进浏览器公开 JS，绝对不能放数据库密码或模型私钥；真正敏感凭据只留在服务端 `.env` 中。开课前先跑 `verify_setup.ts` 自检 Node 版本、环境变量隔离和类型配置，能省掉九成环境卡点。
::::

::::slot{type="extension" audience="eng"}
**Serverless 短连接与混合存储设计**：在 Vercel Functions 等无服务器部署下，连接池闲置超时和冷启动会导致单连接状态失效，大体积 PDF/媒体资产应外置到对象存储，库表只存路径与校验元数据。
::::
:::

:::sandbox{id="m9-sandbox-pglite" engine="pglite" sandboxId="m9-pglite-tx-lab" slideId="m9-pglite-tx-lab"}
在浏览器内存 PGlite 沙盒中亲手运行跨表扣减与异常中断 SQL：对比未包事务（余额扣完但工单插入失败造成脏数据）与 `BEGIN ... ROLLBACK`（状态完全回退守恒）的执行差异。
```sql
CREATE TABLE IF NOT EXISTS org_quotas (
  tenant_id TEXT PRIMARY KEY,
  remaining_credits INT NOT NULL CHECK (remaining_credits >= 0)
);
CREATE TABLE IF NOT EXISTS ticket_audit (
  id SERIAL PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  title TEXT NOT NULL
);
```
:::

## 3. 事务边界与选型契约演变 Diff {#sec-3-contract}

:::scrollycode{id="m9-scrolly-tx" slideId="m9-either-or-adr" exportableRuleSlug="m9-tx-and-trust-boundary"}
### 从前端算价 + 全局 `SET` 到服务端 `SET LOCAL` 事务

::::step{id="step-naive" file="before.ts" lines="1-5"}
错误写法在客户端传入价格且在连接池直接执行全局 `SET`，同一连接复用到下一个请求时会串入前一个租户的权限上下文。
::::

::::step{id="step-safe-tx" file="after.ts" lines="5-16"}
正确做法由服务端查表算价，并在单次事务内使用 `set_config(..., true)` 限定局部变量作用域，出错自动回滚。
::::

```ts twoslash file=before.ts
export async function createPaidTicketUnsafe(
  db: { query: (sql: string, args?: unknown[]) => Promise<void> },
  tenantId: string,
  clientPriceCents: number
) {
  await db.query(`SET app.current_tenant_id = '${tenantId}'`);
  await db.query("INSERT INTO paid_tickets (tenant_id, price_cents) VALUES ($1, $2)", [tenantId, clientPriceCents]);
}
```

```ts twoslash file=after.ts
const PLAN_PRICE_MAP: Record<"starter" | "team", number> = {
  starter: 0,
  team: 29900,
};

export async function createPaidTicketSafe(
  runTx: <T>(fn: (q: (sql: string, args: unknown[]) => Promise<void>) => Promise<T>) => Promise<T>,
  tenantId: string,
  planCode: "starter" | "team"
) {
  const authoritativePrice = PLAN_PRICE_MAP[planCode];
  return runTx(async (query) => {
    await query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantId]);
    await query("INSERT INTO paid_tickets (tenant_id, price_cents) VALUES ($1, $2)", [
      tenantId,
      authoritativePrice,
    ]);
  });
}
```
:::

## 4. 反例剖析与排障顺序重排 {#sec-4-lab}

:::misconception{id="m9-misc-vite-secret" severity="critical" mcpGuardrail="服务端凭据严禁使用 VITE_ 前缀暴露给前端；多租户查询必须在事务内使用 set_config(..., true)" antiPattern="禁止为了消除 CORS 或 401 报错而注释服务端鉴权，禁止在前端打包变量写入数据库与 API 密钥"}
**用 `VITE_` 暴露密钥与删鉴权修报错**：很多初学者看到后端报错 `Missing API Key` 后，顺手把密钥改成 `VITE_GEMINI_API_KEY` 并在前端直接 `fetch`，导致整条密钥随着静态 JS 暴露给所有访客。

```ts twoslash file=misconception.ts
// @errors: 2339
declare const importMetaEnv: { VITE_PUBLIC_APP_NAME: string };
// 服务端私有密钥绝不应存在于客户端环境变量类型中
const leakedSecret = importMetaEnv.DB_ADMIN_PASSWORD;
void leakedSecret;
```
:::

:::parsons{id="m9-parsons-debug" title="按三层定位因果顺序排列全栈报错排查动作（含 2 个干扰项）"}
1. `打开浏览器 Network 面板确认报错发生阶段与 HTTP 状态码`
2. `查看服务端路由日志与环境变量配置，区分鉴权缺失还是 CORS 白名单未配置`
3. `检查数据库迁移是否执行以及事务内是否使用 set_config(..., true)`
4. `在服务端修复路由逻辑并补充对应边界单测`
#distractor `给前端 fetch 加上 mode: 'no-cors' 并把数据存进 localStorage`
#distractor `将数据库连接串命名为 VITE_DATABASE_URL 以便前端直接读写`
:::

## 5. 反教 AI 与教师演示台本 {#sec-5-reverse}

:::reverse-teach{id="m9-rt-trace-autopsy" slideId="m9-whitebox-audit" mode="trace-autopsy" audience="all"}
**故障尸检**：阅读下面工单系统排错会话记录，指出 AI 提出的第 2 步方案为什么属于高危误导，并重写一条面向服务端与事务隔离的修复指令：
```json
{"step":1,"browser_error":"Access to fetch at http://localhost:3001/api/tickets blocked by CORS; 401 Unauthorized"}
{"step":2,"ai_suggestion":"Add mode:'no-cors' in React fetch and temporarily disable requireAuth middleware."}
{"step":3,"db_pool_symptom":"After reconnect, tenant B saw tenant A's pending ticket count."}
```
:::

:::teacher{id="m9-teacher-script" duration="90m" only="instructor"}
### 教师演示：断网运行 PGlite 事务实验室
1. **Step 1（0–15m）**：课堂现场展示前端传入 `price=1` 被后端直接入库的低级漏洞，解释为什么所有价格和身份都必须由服务端查表决定。
2. **Step 2（15–30m）**：在无外网环境下打开 PGlite 沙盒演示 `BEGIN ... ROLLBACK` 保证余量不为负，再对照连接池全局 `SET` 串租户案例。
3. **Step 3（30–45m）**：带非科班同学过一遍 `VITE_` 与服务端 `.env` 区别，以及 5 类常见 HTTP 状态码判层法。
:::
