---
moduleId: m3
chapterTitle: "01 · 主线仓库演化与代码对照"
---

:::scrollycode{id="m3-scrolly-webhook" slideId="m3-webhook-auth-diff" exportableRuleSlug="m3-webhook-idempotency"}
### 从裸奔回调到恒定时间验签 + 原子幂等锁

::::step{id="step-insecure" file="before.ts" lines="1-6"}
错误做法依赖已反序列化的 `body.isPaid`、普通 `===` 比较签名（存在时序侧信道风险）以及先 `SELECT` 再 `INSERT` 的非原子判重。
::::

::::step{id="step-hardened" file="after.ts" lines="10-25"}
加固版本直接读取 `rawBody: Buffer`，先检查长度一致再调 `crypto.timingSafeEqual`，然后直接执行唯一键插入并以 `23505` 捕获并发重放。
::::

```ts twoslash file=before.ts
export async function handleBillingWebhook(body: any, signature: string, expectedSig: string) {
  if (signature === expectedSig && body.isPaid === true) {
    return { ok: true, granted: true };
  }
  return { ok: false, granted: false };
}
```

```ts twoslash file=after.ts
import crypto from "node:crypto";

export function verifyWebhookSignatureSafe(
  rawBody: Buffer,
  providedHex: string,
  secret: string
): boolean {
  const expectedHex = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(providedHex, "utf8");
  const b = Buffer.from(expectedHex, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function recordWebhookOnce(
  insertEvent: (eventId: string) => Promise<void>,
  eventId: string
): Promise<"processed" | "duplicate"> {
  try {
    await insertEvent(eventId);
    return "processed";
  } catch (err) {
    if ((err as { code?: string })?.code === "23505") return "duplicate";
    throw err;
  }
}
```
:::

:::concept{id="m3-concept-arch-mechanics" requiresPriorHookId="m3-hook-webhook-bypass"}
::::slot{type="narrative"}
### 控制流与信任边界架构图

```text
[Stripe / 外部回调] ──► [express.raw() 保留 Buffer] ──► [300s 窗口 + timingSafeEqual]
                                                                   │
                                                                   ▼
[前端轮询最新订单状态] ◄── [INSERT 捕获 23505 返回 200] ◄── [服务端校验 ownerUserId(403)]
```

### 垂直切片（Vertical Slice）开发节奏与支付幂等契约

独立开发者最容易先花 3 天把 8 个前端界面全部画完，最后发现核心登录与支付回调全靠前端假数据撑着（即典型 70% 烂尾）。
正确节奏是**一次只打穿一条从前端入口 → 服务端验证 → 数据库持久化 → 唯一约束测试的垂直切片**：

1. **Bootstrapper 阶段（0–1 小时）**：跑通 1 条最小核心切片，只允许存单条完整验证流程路径。
2. **Iterator 阶段（上线前）**：补全 4 项生产防御——Webhook 原始报文验签、时间窗防重放、数据库 `23505` 幂等锁、错误分类日志。

#### `after.ts` 生产防御四道锁剖析
1. **原始字节锁**：直接针对网络层 `Buffer` 计算摘要，拒绝任何反序列化后再拼字符串的变通做法。
2. **长度预检锁**：调用 `crypto.timingSafeEqual(a, b)` 前必须先校验 `a.length === b.length`，否则长度不等时会直接抛出异常导致 500 崩溃。
3. **数据库唯一约束锁**：利用 `23505` 错误码识别重复回调，仅把未知数据库错误重新抛出触发告警。
::::

::::slot{type="fact" ttlDays="90"}
- 先 `SELECT` 查重再 `INSERT` 订单在并发毫秒级回调下会产生 TOCTOU（检查时间到使用时间）竞态漏洞。唯一可靠防线是数据库主键冲突（PostgreSQL 错误码 `23505`）。
::::
:::

:::scrollycode{id="m3-scrolly-express-rawbody" title="扩展对照：express.json() 顺序破坏 rawBody vs 独立挂载原始字节中间件"}
::::step{id="step-broken-order" file="app-before.ts" lines="1-5"}
全局先挂载 express.json() 会把原始请求体解析为普通对象，重新序列化后的字符串空格变化会导致 Webhook HMAC 验签永远失败。
::::
::::step{id="step-raw-mount" file="app-after.ts" lines="1-9"}
在通用 JSON 解析器之前，为 Webhook 路由单独配置 raw() 中间件保留真实 Buffer 字节流。
::::
```ts twoslash file=app-before.ts
// ❌ 全局解析后丢失原始字节，验签必然失败或被迫绕过
export function registerWebhookBroken(app: { use: Function; post: Function }, jsonParser: Function) {
  app.use(jsonParser());
  app.post('/api/webhooks/stripe', (req: { body: unknown }) => JSON.stringify(req.body));
}
```
```ts twoslash file=app-after.ts
// ✅ Webhook 路由先挂载 raw() 保留 Buffer，再注册通用 JSON 解析
export function registerWebhookSafe(app: { use: Function; post: Function }, rawParser: Function, jsonParser: Function) {
  app.post('/api/webhooks/stripe', rawParser({ type: 'application/json' }), (req: { body: Buffer }) => req.body);
  app.use(jsonParser());
}
```
:::

:::scrollycode{id="m3-scrolly-idor-guard" title="扩展实战 3：封堵有 401 无 403 的 IDOR 水平越权路由"}
::::step{id="step-idor-bug" file="ticket-route-before.ts" lines="1-5"}
路由只检查 req.authUser 是否存在（防住 401），查询工单详情却只用了 params.id，导致登录用户可跨号偷看他人单据。
::::
::::step{id="step-owner-guard" file="ticket-route-after.ts" lines="1-12"}
在数据库 WHERE 条件中强制绑定 ownerUserId，并区分管理员角色与普通用户所有权，未命中返回 403/404。
::::
```ts twoslash file=ticket-route-before.ts
// ❌ IDOR 漏洞：只校验是否登录，不校验资源是否属于当前用户
export async function getTicketUnsafe(
  authUserId: number | null,
  ticketId: number,
  findById: (id: number) => Promise<{ id: number; ownerId: number } | null>
) {
  if (!authUserId) return { status: 401 as const };
  const ticket = await findById(ticketId);
  return { status: 200 as const, ticket };
}
```
```ts twoslash file=ticket-route-after.ts
// ✅ 所有权校验防 IDOR：非本人且非管理员一律拦截返回 403
export async function getTicketSafe(
  authUser: { id: number; isStaff: boolean } | null,
  ticketId: number,
  findOwned: (id: number) => Promise<{ id: number; ownerId: number } | null>
) {
  if (!authUser) return { status: 401 as const };
  const ticket = await findOwned(ticketId);
  if (!ticket) return { status: 404 as const };
  if (ticket.ownerId !== authUser.id && !authUser.isStaff) return { status: 403 as const };
  return { status: 200 as const, ticket };
}
```
:::
