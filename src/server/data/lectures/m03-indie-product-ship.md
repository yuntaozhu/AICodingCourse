---
moduleId: m3
moduleCode: M3
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "beyond-vibe-coding"
    pages: [72, 78]
  - bookId: "building-genai-fastapi"
    pages: [34, 41]
  - bookId: "database-internals"
    pages: [110, 118]
title: "独立产品全栈实战：垂直切片、rawBody 验签与并发幂等锁"
estimatedReadingMinutes: 25
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - boundary_setting
  - causal_counterfactual
  - reverse_teaching
sandboxIds: ["vibe-stack-map", "arch-decision-sim", "m3-mvp-sandpack", "m3-pglite-webhook"]
slideDeckRef: "Module3"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m3-70-percent-cliff"
    slideLabel: "Webhook 伪造与并发重试漏洞"
  - sectionId: "sec-2-principle"
    slideId: "m3-vertical-slice"
    slideLabel: "Bootstrapper vs Iterator 与垂直切片"
  - sectionId: "sec-3-contract"
    slideId: "m3-webhook-auth-diff"
    slideLabel: "rawBody + timingSafeEqual + 23505"
  - sectionId: "sec-4-lab"
    slideId: "m3-mvp-sandpack-pglite"
    slideLabel: "鉴权修补与 PGlite 唯一锁验证"
  - sectionId: "sec-5-reverse"
    slideId: "m3-handoff-deliverable"
    slideLabel: "上线前六项自查与 Handoff"
---

## 1. 先验撞击：界面能下单，为什么上线第一天就被零元购？ {#sec-1-hook}

:::hook{id="m3-hook-webhook-bypass" slideId="m3-70-percent-cliff" kind="prediction"}
### 先猜后看：支付回调里的双重漏洞
在 **企业知识与工单协同工作台** 开通团队版订阅时，开发者用 AI 迅速生成了下单页和回调接口 `/api/billing/webhook`。回调代码先用 `req.body.isPaid === true` 判断是否发货，并在内存里建了一个 `new Set<string>()` 记录处理过的订单号防重复。

如果外部攻击者直接向 `/api/billing/webhook` 发送伪造 JSON，或者支付网关在 50ms 内并发重试两次回调，会出现什么后果？
- A. 前端已经隐藏了调试按钮，普通用户找不到接口路径
- B. 伪造请求能直接开通会员，且内存 `Set` 在多实例与并发下无法防重放，还会被时序检查绕过
- C. 只要在路由前面加上 `express.json()` 解析就能自动拦截非法 JSON
:::

:::answer{for="m3-hook-webhook-bypass" correctOption="B"}
服务端接口对公网暴露，不能靠隐藏前端按钮防伪造。没有 `rawBody` 原始字节验签和恒定时间比对（`timingSafeEqual`）就会被伪造请求击穿；没有数据库唯一主键约束（捕获错误码 `23505`），并发重试就会多次发货。
:::

## 2. 垂直切片与结构化信任边界 {#sec-2-principle}

:::concept{id="m3-concept-vertical-slice" slideId="m3-vertical-slice" requiresPriorHookId="m3-hook-webhook-bypass"}
::::slot{type="narrative"}
独立产品做不完，通常是因为一上来同时铺 10 个页面却没有一条完整跑通鉴权与持久化。**垂直切片**要求每次只挑一条真实用户动作，把界面表单、服务端鉴权、数据库唯一约束和错误恢复从头穿到尾，再扩第二个功能。

面向 **Bootstrapper（原型验证期）** 与 **Iterator（生产演进期）** 切换时，第一条绝对红线是区分「模型约束输出」与「服务端信任边界」：即便前置校验通过、JSON 结构合法，涉及价格、权限和回调验签的数据也必须完全由服务端核验与落库。
::::

::::slot{type="fact" ttlDays="90" bookIds="beyond-vibe-coding,building-genai-fastapi,database-internals"}
- **Veracode GenAI 安全报告（2025–2026）**：AI 代码语法正确率超过 95%，但仍有 **38%–45%** 的生成任务包含可检测安全漏洞，权限边界与日志注入高发。
- **Webhook 生产规范**：验签中间件必须在 `express.json()` 之前保留原始 `Buffer`（`rawBody`），校验 300 秒时间戳防重放后用 `crypto.timingSafeEqual` 比对等长字节；幂等性靠插入事件表主键捕获 Postgres **`23505`** 唯一冲突实现原子锁。
- **原典溯源**：`[beyond-vibe-coding P.72–78]` 对原型向生产迁移风险的论述；`[database-internals P.110–118]` 对并发事务与唯一约束原子性的原理阐释。
::::

::::slot{type="primer" audience="all"}
**AI 应用契约基础（区分 Structured Outputs 与业务信任）**：在调用大模型或第三方接口时，Schema 约束只能保证字段名和类型长得对，绝不代表里面的 `tenantId`、`amount` 或 `role` 可以跳过服务端权限核查。
::::

::::slot{type="extension" audience="ai-coach"}
**多模态混合存储三分法（源自 GeneArnold）**：`Case 07` 或工单附件里的图片与视频，必须外置到对象存储或静态指针，严禁把 `<BLOB>` 二进制塞进业务数据库行或直接灌入模型上下文。
::::
:::

:::sandbox{id="m3-sandbox-pglite" engine="pglite" sandboxId="m3-pglite-webhook" slideId="m3-mvp-sandpack-pglite"}
在浏览器内使用 PGlite 验证 Webhook 事件表的唯一约束幂等锁：模拟两次相同 `event_id` 并发写入，观察 Postgres 返回 `23505` 错误码时如何安全吞掉重试而不重复发放订阅权益。
```sql
CREATE TABLE IF NOT EXISTS webhook_events (
  event_id TEXT PRIMARY KEY,
  order_no TEXT NOT NULL,
  processed_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
```
:::

## 3. 验签与幂等锁演变 Diff {#sec-3-contract}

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

## 4. 反例剖析与上线前重排 {#sec-4-lab}

:::misconception{id="m3-misc-toctou" severity="critical" mcpGuardrail="支付 Webhook 必须在全局 express.json() 前捕获 rawBody Buffer，使用 timingSafeEqual 验签，并依赖数据库唯一索引捕获 23505 保证原子幂等" antiPattern="禁止先 SELECT 再 INSERT 判重（TOCTOU 竞态），禁止用 req.body 反序列化结果直接计算 HMAC，禁止用客户端金额字段入库"}
**先查再插（TOCTOU）与破坏 `rawBody`**：两个并发请求在毫秒内同时通过 `SELECT` 检查为空后，会同时执行后续发权逻辑；而在全局 `express.json()` 之后再对 `JSON.stringify(req.body)` 算哈希，则会因键序或空格差异导致正牌回调全部验签失败。

```ts twoslash file=misconception.ts
// @errors: 2345
import crypto from "node:crypto";
declare const parsedBodyObject: Record<string, unknown>;
// rawBody 必须是 Buffer 或原始字符串，直接传入对象会触发类型与计算错误
crypto.createHmac("sha256", "whsec_test").update(parsedBodyObject);
```
:::

:::parsons{id="m3-parsons-webhook" title="按真实请求到达顺序排列 Webhook 安全处理链（含 2 个干扰项）"}
1. `在 express.json() 之前注册专用路由捕获 rawBody: Buffer`
2. `校验回调签名时间戳是否在 300 秒窗口内`
3. `校验字节长度一致后调用 crypto.timingSafeEqual 比对签名`
4. `向 webhook_events(event_id PRIMARY KEY) 执行 INSERT，捕获 23505 返回 200`
#distractor `先全局执行 app.use(express.json()) 再取 JSON.stringify(req.body) 验签`
#distractor `在进程内存 new Set() 中登记已处理订单号`
:::

## 5. 反教 AI 与教师演示台本 {#sec-5-reverse}

:::reverse-teach{id="m3-rt-trace-autopsy" slideId="m3-handoff-deliverable" mode="trace-autopsy" audience="all"}
**故障尸检**：阅读下方工单订阅升级事故记录，指出引发重复发放 VIP 的两处直接缺陷，并写出一条强制性的架构修正要求：
```json
{"step":1,"route":"/api/billing/webhook","middleware":"express.json() ran first","rawBody":null}
{"step":2,"check":"SELECT * FROM orders WHERE event_id='evt_99' -> 0 rows (Request A & B concurrent)"}
{"step":3,"action":"Request A granted 365 days; Request B granted 365 days"}
```
:::

:::teacher{id="m3-teacher-script" duration="90m" only="instructor"}
### 教师演示：1 条 `curl` 击穿未设防接口
1. **Step 1（0–15m）**：演示向缺少签名验证的测试路由发送伪造 `{ isPaid: true }`，说明“藏起前端按钮”毫无防御力。
2. **Step 2（15–30m）**：展示全局 `express.json()` 后取不到原始字节流导致合法回调 `401` 的常见报错，改为挂载原始 Buffer 中间件后恢复正常。
3. **Step 3（30–45m）**：声明完成 M3 的垂直切片后，仍须通过服务端权限核验，不得跳过 Starter 基础门禁直跳 M12。
:::
