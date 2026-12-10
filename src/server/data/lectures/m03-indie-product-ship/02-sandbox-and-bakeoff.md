---
moduleId: m3
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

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

:::concept{id="m3-concept-bakeoff-lab" requiresPriorHookId="m3-hook-webhook-bypass"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

- 本模块以工作区本地验证命令及交互实验台为核心。

### `PGlite` WASM Postgres 16 事务与唯一锁实验指南

1. **初始化幂等表**：在浏览器 SQL 编辑器运行 `CREATE TABLE stripe_events (event_id TEXT PRIMARY KEY, created_at TIMESTAMPTZ DEFAULT now());`。
2. **并发重放验证**：连续两次执行同 `event_id` 的 `INSERT`，观察第二次准确抛出 PostgreSQL 唯一约束错误码 `23505`，后端捕获后安静返回 `200 OK` 而不重复入账。
3. **局部租户绑定**：所有多表更新包裹在 `BEGIN; SELECT set_config('app.current_tenant_id', $1, true); ... COMMIT;` 内，严禁裸跑全局 `SET`。

### 实验过程说明

### L2 `SandpackTests` + L3 `PGlite` 双真实验证台

| 沙盒环境 | 练习目标 | 客观通过判据 |
| :--- | :--- | :--- |
| **L2 `SandpackTests`** | 修补包含伪造 `isPaid: true` 信任与普通 `===` 签名比对的 Route Handler | 4 条安全测试断言全部变绿（拒绝无签名请求、拒绝过期时间戳、拦截越权状态篡改） |
| **L3 `PGlite`** | 针对 `stripe_events(event_id PRIMARY KEY)` 连续提交 2 次相同事件 | 第 1 次成功落库，第 2 次命中 `23505` 错误码并安静返回幂等成功，总入账次数恒为 1 |


#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：先用普通 `===` 比对与先查后插模拟并发支付回调，观察重复入账。
- **Stage B（施加边界约束）**：改用 `rawBody`、`timingSafeEqual` 与 `23505` 唯一约束重放，验证严格仅入账 1 次。
- **Stage C（极值与破坏测试）**：发送过期 10 分钟的伪造签名与 IDOR 跨号请求，验证返回 401/403。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m3-webhook-server-auth` 明确规定：完成 M3 仅通过页面演示不授予高阶权限，必须通过可核验 Starter 鉴权与唯一锁证据。
::::
:::
