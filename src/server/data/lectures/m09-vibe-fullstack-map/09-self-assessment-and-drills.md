---
moduleId: m9
chapterTitle: "09 · 诊断测验、故障演练与术语词典"
---

:::hook{id="m9-hook-self-check" kind="prediction"}
### 本章阶段自测：情境判断与边界检验
某 SaaS 工单系统的 PostgreSQL 连接池复用同一个物理连接。工程师在某次请求开头执行了 `SET app.current_tenant_id = 'acme';` 而没有包在局部事务里。最可能触发什么严重后果？

- A. 仅多占用 4 字节内存，没有安全影响
- B. 该连接归还连接池后，下一个来自其他租户的请求仍可能沿用 `'acme'` 会话变量导致跨租户数据串库
- C. 数据库会自动把 SQL 翻译为非关系型文档查询
- D. 前端 React 组件会触发水合不一致告警
:::

:::answer{for="m9-hook-self-check" correctOption="B"}
连接池跨请求复用数据库连接时，全局 `SET` 会污染会话状态。必须使用事务内的局部配置 `set_config('app.current_tenant_id', $1, true)` 或 `SET LOCAL`。
:::

:::concept{id="m9-concept-quiz-drill" requiresPriorHookId="m9-hook-self-check"}
::::slot{type="narrative"}
### 为什么选这一项：深度辨析与工程纠偏

全栈开发中最危险的缺陷往往不在界面报错里，而在多请求并发共享连接池状态时发生的静默串号。数据库事务与局部作用域设置是所有多租户后端不能省掉的底座。

### 架构故障演练：故障演练：订阅升级切片越权与前后端混杂
- **演练场景**：你要求 AI 在 MVP 项目中添加「专业版升级与权益解锁」功能。AI 第一版运行起来“表面完全正常”，点击升级也能跳转成功页，但在上线安全评审前被测试打回。
- **故障代码（AI 第一版输出（存在 3 处结构与安全坏味道））**：
```ts
// src/components/UpgradeButton.tsx (UI 与计费信任混杂)
export function UpgradeButton({ userId }: { userId: number }) {
  async function handleCheckoutSuccess() {
    // 坏味道 A：客户端直接通知后端“我已付款”，未经过签名回调或门面隔离
    await fetch("/api/account/upgrade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, plan: "pro", isPaid: true }),
    });
    window.localStorage.setItem("pro_unlocked", "true");
  }
  return <button onClick={handleCheckoutSuccess}>完成支付并解锁</button>;
}

// src/server/routes/account.ts (无鉴权边界、无幂等锁)
app.post("/api/account/upgrade", async (req, res) => {
  const { userId, plan, isPaid } = req.body;
  if (isPaid) {
    await db.updateUserPlan(userId, plan);
  }
  res.json({ ok: true });
});
```
- **典型复现轨迹**：
- `curl -X POST /api/account/upgrade -d '{\`
- `:99,\`
- `:\`
- `,\`
- `:true}' -> HTTP 200 { ok: true }（未登录即篡改他人账户！）`
- `重放同一回调请求 3 次 -> 账户积分与有效期被重复累加 3 次`
- `静态审查发现 UI 层直接决定 `isPaid` 布尔真相并在 localStorage 缓存权威状态`

#### 三种改法横向对比（欠设计 vs 过度抽象 vs 恰当边界）

##### 方案对照 · 仅在前端加密码弹窗并检查 `user.role` 后再发请求（欠设计（存在直接漏洞））
- **概述**：仍由 `/api/account/upgrade` 信任客户端参数，curl 绕过 UI 依然直接攻破。
```ts
if (!currentUser.verified) return alert("请先付款"); // 仅前端拦截，服务端仍裸奔
```
- **评审反馈**：不可接受：仅在浏览器 UI 层拦挡属于典型的客户端伪鉴权，无法通过服务端安全边界验收。

##### 方案对照 · 引入微服务拆分 + AbstractBillingFactory + 4 层 Repository/DI 容器（过度抽象（无谓工程税））
- **概述**：为了单一支付回调建了 7 个抽象接口、跨进程 RPC 与通用策略注册表，导致调试调用路径拉长 4 倍。
```ts
interface IBillingProviderFactory { createStrategy(): AbstractCheckoutPipeline; }
// 为单一回调拆出 8 个文件，但仍需手写相同验签检查
```
- **评审反馈**：过度设计警示：虽然安全门禁能过，但在当前阶段人为制造大量空接口与跨服务调度，会显著增加 AI 幻觉率与个人/小团队维护成本。

##### 方案对照 · 采用「分层边界 + 轻量 Facade 门面 + 垂直切片」收口（推荐方案）（恰当选型（推荐均衡解））
- **概述**：前端仅跳转结账并轮询 `/api/auth/me` 只读态。服务端新增单个 `billingGateway` 门面函数统一执行原始 Body 验签、幂等事件锁与事务入账，不建多供应商抽象工厂。
```ts
// 1. UI 仅轮询只读会话态，移除 isPaid/userId 传参
// 2. 服务端门面收口：verifyWebhookSignature -> idempotencyLock(event.id) -> grantEntitlement(accountId)
```
- **评审反馈**：判定通过：准确用最小分层与 Facade 隔离了外部回调验签和幂等状态，同时克制地保留单体垂直切片结构。

- **反过度抽象准则**：写明为何只用单一 `billingGateway` 门面模块，而不提前拆分独立微服务或编写 `AbstractPaymentFactory`：
```ts

```

### 本课关键术语速查词典

| 核心术语 | 所属领域 | 通俗定义 | 课程出现位置 |
| :--- | :--- | :--- | :--- |
| **Deploy** | 数据与构建 | 把本地 localhost 代码发布到 Vercel/Railway 等公网服务器，赋予可访问 URL。 | Vercel / Railway / GitHub Actions |
| **Frontend** | 前端与渲染 | 用户在浏览器中直接看见并点击交互的“餐厅大堂”。 | React / Vue / Svelte 页面代码 |
| **Framework** | 前端与渲染 | 约定好组件组织与更新规律的结构化工具包，替代零散手写 DOM 操作。 | React / Express / Fastify |
| **Hook** | 前端与渲染 | React 中以 use 开头的特殊函数，让组件管理状态(useState)与副作用(useEffect)。 | useState / useEffect / useQuery |
| **HTML** | 前端与渲染 | HyperText Markup Language，网页骨架与语义内容蓝图（标题、表单、按钮）。 | index.html / JSX 返回标签 |
| **HTTP** | 后端与接口 | 浏览器“服务员”与服务器“厨房”之间递送请求与响应的通用网络协议。 | GET / POST 请求与 200/401/500 状态码 |
::::

::::slot{type="fact" ttlDays="120"}
- 阶段自测仅用于帮助你查漏补缺，正式模块掌握度评定仍以实操提交的 `git diff`、沙盒结果与服务端检验为准。
::::
:::
