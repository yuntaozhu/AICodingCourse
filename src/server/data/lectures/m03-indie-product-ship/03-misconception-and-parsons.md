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

:::misconception{id="m3-misc-idor-missing-ownership" slideId="m3-vertical-slice" severity="critical" mcpGuardrail="所有读写敏感资源路由除校验登录态（401）外，必须校验资源所有者匹配当前登录用户或具备管理授权（403）；禁止信任 req.body 传入的金额或会员状态" antiPattern="禁止只做 401 登录检查而不校验 record.userId === auth.userId（IDOR 水平越权），禁止把管理员或支付密钥写入 VITE_ 前缀变量"}
**有 `401` 无 `403`（IDOR 水平越权）**：很多 AI 生成接口确实检查了用户是否登录（未登录返回 401），却在数据库查询 `WHERE id = req.params.id` 时忘记加上 `AND user_id = req.auth.userId`。结果任何已登录用户 A 修改 URL 上的编号就能读取或修改用户 B 的工单与发票。

```ts twoslash file=misconception-2.ts
// @errors: 2345
declare function queryTicketOwnedBy(query: { ticketId: number; ownerUserId: number }): void;
// 仅凭单号查询而不传入 ownerUserId，构成经典 IDOR 漏洞
queryTicketOwnedBy({ ticketId: 1024 });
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

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么 `express.raw` 必须在 `express.json()` 之前？** `express.json()` 一旦消费并解析流，原始字节空格和键序就无法还原，后续 HMAC 签名比对必失败。
- **为什么时间窗检查（300 秒）与 `timingSafeEqual` 缺一不可？** 无时间窗会让截获的旧报文无限重放；普通 `===` 在逐字节提前返回时存在时序侧信道风险。
- **为什么 `23505` 击败先查再插与内存 `Set`？** 多进程部署或重启动会导致内存 `Set` 清空，只有数据库唯一索引是跨进程原子防重开关。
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
