---
moduleId: m3
chapterTitle: "12 · 前沿实战：AI 订阅与额度分账风控台"
---

:::concept{id="m3-concept-frontier-case" requiresPriorHookId="m3-hook-webhook-bypass"}
::::slot{type="narrative"}
### 本课前沿开发案例：《AI 订阅与 API 额度分账风控台（三层全栈原型）》

#### 一、探讨议题
为什么把按钮隐藏在前端页面，黑客依然能用 `curl` 直接刷光 API 额度？本案带你用“界面展示—服务端规则—数据唯一锁”三层结构守住安全底线。

#### 二、三步本地跟跑指令
1. 将额度展示、API 鉴权与 SQLite 账本拆为独立三层。
2. 在支付回调接口强制校验 `rawBody` 与 `timingSafeEqual` 签名。
3. 在账本表对 `event_id` 建 `UNIQUE` 唯一索引防止并发重复入账。

#### 三、下课带走产出与验收命令
- **产出物**：三层全栈分账风控原型。
- **验收命令**：`npm test -- tests/webhookAuth.test.ts`（未登录返回 `401`，伪造签名返回 `400`）
::::
:::

:::teacher{id="m3-case-script" duration="12m" only="instructor"}
### M3 课堂实操要点
- 现场用 `curl` 绕过前端按钮直调未加鉴权的接口，随后加上服务端中间件与幂等锁复测拦截。
:::
