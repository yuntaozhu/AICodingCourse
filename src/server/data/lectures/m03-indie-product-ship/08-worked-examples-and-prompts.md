---
moduleId: m3
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m3-concept-worked-dialogue" requiresPriorHookId="m3-hook-webhook-bypass"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：前端假支付跳转 vs 垂直切片幂等回调
- **失败指令（Bad Prompt）**：
  > `帮我接一个 VIP 支付回调，支付页面返回成功后前端直接调用 /api/unlock?vip=true 解锁课程。`
  - **AI 实际越界动作**：把解锁权益决定权暴露给了公开 GET 参数，任何人构造一次请求即可零成本开通会员。
- **受控垂直切片指令（Good Slice）**：
  > `Context: @src/server/routes/webhooks.ts @src/db/schema.ts；Intent: 仅处理签名验证后的付款事件，使用 express.raw 保留 rawBody Buffer 与 crypto.timingSafeEqual 校验 300s 签名；写入 stripe_events(event_id PRIMARY KEY) 捕获 23505 冲突实现幂等。`
  - **AI 收敛输出**：生成抗时序攻击验签路由与原子幂等入库代码，附带并发重试回归用例。

### 真实终端执行演练与预期输出

```bash
# Step 1: 发送缺少合法签名的伪造请求，确认直接被 401 拒绝
$ curl -i -X POST http://localhost:3000/api/webhooks/stripe -H "Content-Type: application/json" -d '{"isPaid":true}'
HTTP/1.1 401 Unauthorized

# Step 2: 运行 Sandpack / Vitest 安全断言组验证 300s 窗口与 23505 幂等
$ npm test -- tests/webhookAuth.test.ts
PASS tests/webhookAuth.test.ts (4 passed)
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m3-concept-preset-playbooks" requiresPriorHookId="m3-hook-webhook-bypass"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### 全栈调试高频报错速查表

| 高频报错关键字 | 真实归因分层 | 立刻定位修正动作 |
| :--- | :--- | :--- |
| `Cannot read properties of undefined` | 异步请求还在加载中、空数组未设默认值，或后端返回结构与前端假设不一致。 | 增加加载态判断与可选链守卫：if (!data) return <Skeleton /> 或使用 data?.items ?? []。 |
| `Module not found / Cannot find module` | AI 虚构了不存在的组件路径、@/ 别名配置有误，或新增依赖忘记执行 npm install。 | 核对路径大小写与 tsconfig paths 别名。缺失包在终端运行 npm install <pkg>。 |
| `Hydration mismatch (Next.js 高频)` | 在组件初次渲染时直接读取 Date.now()、window.innerWidth、localStorage 或受浏览器插件注入干扰。 | 把依赖浏览器环境或随机值的渲染放进 useEffect(() => setMounted(true), []) 之后执行。 |
| `Too many re-renders` | 在组件函数体顶层直接调用了 setState，或 onClick={fn()} 写成了立即执行而非传函数引用 onClick={() => fn()}。 | 将 setState 移入事件处理函数或带正确依赖项的 useEffect 内。 |
| `ECONNREFUSED` | 数据库/后端服务未启动、.env 里的 PORT 或 DATABASE_URL 配错，或主机用了 127.0.0.1 vs 容器域名不一致。 | 先确认本地 Postgres / Express 进程正在运行，再核对 .env 连接串端口。 |

#### M3 Webhook 幂等防重表与事务保护模板
```sql
CREATE TABLE IF NOT EXISTS webhook_events (
  event_id TEXT PRIMARY KEY,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```
```ts
// 捕获 PostgreSQL 唯一约束错误码 23505，安静返回 200
if (err?.code === '23505') {
  return res.status(200).json({ ok: true, idempotentHit: true });
}
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::
