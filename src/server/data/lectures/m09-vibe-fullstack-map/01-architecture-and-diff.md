---
moduleId: m9
chapterTitle: "01 · 主线仓库演化与代码对照"
---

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

:::concept{id="m9-concept-arch-mechanics" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### 控制流与信任边界架构图

```text
[Browser UI (React/Zustand)] ──(同源 /api Proxy)──► [API + Auth (Zod + Session)]
         │                                                       │
   (严禁存密钥/判权)                                    (BEGIN + set_config LOCAL)
                                                                 ▼
                                                   [Postgres DB + Transaction + RLS]
```

### 现代 Web 三层边界与报错 5 步白盒定位法

在 `workspace-ticket-kb` 中点击提交工单却在刷新后消失，根因往往是浏览器端状态与数据库持久化脱节。

| 层次 | 真实职责 | 绝对禁止事项 |
| :--- | :--- | :--- |
| **UI 展示层** | 表单交互、校验提示、Loading/Empty/Error 展示 | 禁止充当权限裁决者、禁止存放支付或审核通过标志 |
| **API + Auth 信任层** | 解析输入、用 Zod 校验类型、验证 Session、控制速率 | 禁止用 `req.body.userId` 替代服务端当前登录人 ID |
| **DB + 事务层** | 主外键约束、唯一索引幂等、`SET LOCAL` 事务隔离 | 禁止在连接池上执行无作用域的全局 `SET` |

#### 报错 5 步白盒解码顺序
1. 打开 DevTools `Network` 查看真实 HTTP 状态码（`401`、`403`、`404`、`500`）或预检阻塞（CORS）；
2. 比对请求头 Cookie/Authorization 是否随请求发出；
3. 查看 Express 服务端终端完整堆栈与 SQL 错误码；
4. 核对服务端 `.env` 与前后端同源/代理配置；
5. 在数据库层面直接验证行记录是否写入并满足隔离条件。

#### 三层边界速查口诀：前端管反馈、API 管身份、数据库管守恒
- 浏览器 DevTools 里改几行 JS 就能绕过前端表单隐藏或 `disabled` 按钮，因此前端永远只负责交互提示，不具备任何安全裁决权。
- 服务端 API 负责解码 Cookie/Token 与入参格式；真正的数据唯一性和账本总额守恒，最后必须落在数据库事务与约束上。
::::

::::slot{type="fact" ttlDays="90"}
- PostgreSQL 官方连接池规范明确要求：会话变量绑定租户时使用事务局部函数 `set_config(..., true)` 或 `SET LOCAL`，防止事务结束或连接归还连接池后污染下一个请求。
::::
:::

:::scrollycode{id="m9-scrolly-cors-env" title="扩展对照：前端伪造绕过 CORS vs 服务端合规代理与错误解码"}
::::step{id="step-bad-cors" file="cors-before.ts" lines="1-5"}
遇到 CORS 报错时让 AI 把请求改成 no-cors 或开放全域名通配符带凭证，会导致响应不可读或跨站漏洞。
::::
::::step{id="step-good-cors" file="cors-after.ts" lines="1-9"}
在服务端配置白名单来源校验并结合环境变量白名单检查，从根源修复跨域契约。
::::
```ts twoslash file=cors-before.ts
// ❌ 为掩盖报错而开放任意来源并携带 Cookie 凭证
export function unsafeCorsHeaders(origin: string) {
  return { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' };
}
```
```ts twoslash file=cors-after.ts
// ✅ 明确白名单校验，拒绝未授权跨域请求
const ALLOWED_ORIGINS = new Set(['https://app.example.com', 'http://localhost:5173']);
export function safeCorsHeaders(origin: string | undefined): Record<string, string> {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    return { 'Vary': 'Origin' };
  }
  return { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', 'Vary': 'Origin' };
}
```
:::

:::scrollycode{id="m9-scrolly-tx-helper" title="扩展实战 3：封装通用数据库事务与租户上下文辅助函数"}
::::step{id="step-raw-pool" file="db-before.ts" lines="1-5"}
直接用全局 pool.query() 串行执行扣款和插单，既不保证原子回滚又可能因全局 SET 污染连接。
::::
::::step{id="step-tx-helper" file="db-after.ts" lines="1-16"}
统一由 runTenantTx 包裹 BEGIN / set_config LOCAL / COMMIT，任何异常自动执行 ROLLBACK 并释放连接。
::::
```ts twoslash file=db-before.ts
// ❌ 无事务包裹且未绑定局部租户作用域
export async function transferUnsafe(pool: { query: (s: string, p?: any[]) => Promise<void> }, fromId: number) {
  await pool.query("UPDATE accounts SET balance = balance - 10 WHERE id = $1", [fromId]);
  await pool.query("INSERT INTO tickets(account_id) VALUES ($1)", [fromId]);
}
```
```ts twoslash file=db-after.ts
// ✅ 原子事务包裹 + 局部配置绑定 + 失败强制 ROLLBACK
export interface DbClient { query: (sql: string, params?: unknown[]) => Promise<unknown>; }
export async function runTenantTx<T>(client: DbClient, tenantId: string, fn: (tx: DbClient) => Promise<T>): Promise<T> {
  await client.query("BEGIN");
  try {
    await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantId]);
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  }
}
```
:::
