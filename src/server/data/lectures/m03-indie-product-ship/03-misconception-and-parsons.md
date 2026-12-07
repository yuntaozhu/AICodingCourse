---
moduleId: m3
chapterTitle: "03 · 高危反例与因果重排"
---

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

:::concept{id="m3-concept-triage-guide" requiresPriorHookId="m3-hook-webhook-bypass"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：只写前端 `user.role === 'admin'` 隐藏按钮，后端接口毫无登录/角色拦截。
- **看似正常实则危险**：后端检查了“是否登录（401）”，但未校验“当前用户是否拥有该资源 ID（403 IDOR）”，登录 A 可改 B 数据。
- **上下文或工具失灵**：出现跨域或构建异常后连粘贴 4 次报错，AI 为了消除报错干脆删掉了接口校验逻辑。
- **止损处置规则**：严格执行 `kb-m3-webhook-server-auth` 与 `kb-m9-deprecated-blind-vibe` 止损线。

**临床分诊三问（出现异常时依次核对）**：
1. 如果把整个前端删掉只用 curl 调后台路由，核心安全不变量还成立吗？
2. 当前这次修改是否因为连错盲修而悄悄引入了权限退化？
::::

::::slot{type="fact" ttlDays="90"}
- 当 AI 建议“把报错页面跳过去，先在前端存一个已支付标志 `localStorage.setItem('paid', '1')`”时，属于最典型信任边界越权，必须立即否决。
::::
:::

:::parsons{id="m3-parsons-webhook" title="按真实请求到达顺序排列 Webhook 安全处理链（含 2 个干扰项）"}
1. `在 express.json() 之前注册专用路由捕获 rawBody: Buffer`
2. `校验回调签名时间戳是否在 300 秒窗口内`
3. `校验字节长度一致后调用 crypto.timingSafeEqual 比对签名`
4. `向 webhook_events(event_id PRIMARY KEY) 执行 INSERT，捕获 23505 返回 200`
#distractor `先全局执行 app.use(express.json()) 再取 JSON.stringify(req.body) 验签`
#distractor `在进程内存 new Set() 中登记已处理订单号`
:::

:::parsons{id="m3-parsons-vertical-slice" title="扩展练习：独立产品上线前 6 项垂直切片检查顺序（含 2 项干扰）"}
1. `用一句话确定 MVP 唯一核心路径并砍掉所有锦上添花功能`
2. `编写单条路径后端接口与 Zod 参数校验`
3. `配置 rawBody 捕获与 crypto.timingSafeEqual 验签`
4. `在数据库主键或唯一索引层验证 23505 并发幂等`
#distractor `先花 4 天画完 12 个精美营销落地页再考虑连接真实数据库`
#distractor `用前端环境变量区分免费版与付费版按钮显示`
:::
