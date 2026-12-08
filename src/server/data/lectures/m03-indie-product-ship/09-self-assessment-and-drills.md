---
moduleId: m3
chapterTitle: "09 · 诊断测验、故障演练与术语词典"
---

:::hook{id="m3-hook-self-check" kind="prediction"}
### 本章阶段自测：情境判断与边界检验
为什么处理第三方支付 Webhook 幂等去重时，应该优先用数据库主键冲突（捕获错误码 `23505`）而不是先 `SELECT` 查库再决定是否 `INSERT`？

- A. 因为 SELECT 查询在 TypeScript 里写起来更慢
- B. 因为高并发下两次毫秒级重叠重试会同时查到“尚无记录”，从而双双执行 INSERT 引发重复入账（TOCTOU 竞态）
- C. 因为数据库只有捕获 23505 才会开启事务日志
- D. 因为先查库会导致前端界面 CSS 失去响应
:::

:::answer{for="m3-hook-self-check" correctOption="B"}
检查与写入之间的时间窗口（TOCTOU）在高并发回调重试下会被击穿；只有数据库层面的唯一索引约束才是原子级防重开关。
:::

:::concept{id="m3-concept-quiz-drill" requiresPriorHookId="m3-hook-self-check"}
::::slot{type="narrative"}
### 为什么选这一项：深度辨析与工程纠偏

这也是区分“原型能跑”和“生产能收钱”的经典分水岭：独立产品即使界面再简洁，涉及资金、权限和次数配额的状态迁移必须依靠数据库原子约束兜底。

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
- **概述**：前端仅跳转结账并轮询 `/api/auth/me` 只读态；服务端新增单个 `billingGateway` 门面函数统一执行原始 Body 验签、幂等事件锁与事务入账，不建多供应商抽象工厂。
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
| **API** | 后端与接口 | Application Programming Interface，两个程序之间按约定格式点菜与交付的通信接口。 | 前端 fetch('/api/orders') 与后端路由 |
| **Backend** | 后端与接口 | 运行在数据中心服务器上的隐藏逻辑层，负责鉴权、支付、风控与访问数据库。 | server.ts / app/api/*/route.ts |
| **Bundler** | 数据与构建 | 把数百个 TS/JSX/CSS 模块打包压缩为少数浏览器可执行文件的构建工具（如 Vite、Webpack）。 | vite.config.ts / npm run build |
| **Client** | 前端与渲染 | 用户手上的浏览器端，任何跑在这里的代码都能被审查或篡改，绝不能存放密钥。 | src/components/* / 'use client' |
| **Component** | 前端与渲染 | 像乐高积木一样自带数据和样式的可复用 UI 单元（按钮、表单、卡片）。 | src/components/*.tsx |
| **CSS** | 前端与渲染 | Cascading Style Sheets，控制网页颜色、字体、间距、动画与响应式布局。 | index.css / Tailwind 类名 |
::::

::::slot{type="fact" ttlDays="120"}
- 阶段自测仅用于帮助你查漏补缺，正式模块掌握度评定仍以实操提交的 `git diff`、沙盒结果与服务端检验为准。
::::
:::
