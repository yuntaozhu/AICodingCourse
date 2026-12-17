---
moduleId: m9
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m9-concept-design-patterns" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

#### 试点主题：M9 / M3 · 架构边界、Facade 与垂直切片试点
- **决策核心问题**：如何在保留快速垂直交付的同时，靠分层边界与 Facade 死守服务端信任线，并拒绝无价值的工厂/微服务过度设计？

##### 分层与模块边界（Layered & Module Boundary）
- **核心目标**：隔离 UI 展示、HTTP 输入校验与服务端权威状态变更，防止客户端越权直改核心数据。
- **变化轴与问题**：AI 为求“先跑通页面”，常把数据库校验、金额/权限判断或敏感私钥逻辑混进 React 组件或裸路由里。变化方向在于：UI 展示频繁调整，而鉴权、计费与数据不变量必须集中受控。
- **最简可用实现**：
```ts
// 最小可控基线：单个全栈接口文件内先清晰分段（校验 -> 鉴权 -> 事务写入）
export async function POST(req: Request, user: AuthUser) {
  const input = UpgradeSchema.parse(await req.json());
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json(await upgradeAccountInDb(user.id, input.plan));
}
```
- **模式边界解法**：
```ts
// 清晰三层边界：Route 只解包、Guard 验权、Domain Service 管状态
// 1. UI 层 (src/components/**): 仅渲染展示态，不持有权限裁决真相
// 2. API 入口 (src/server/routes/**): Zod 校验 + requireAuth + 调用服务层
// 3. 领域与存储 (src/server/services/**): 封装唯一可信账本与幂等锁
```
- **AI 协作规范**：在 Spec/Rules 中锁定目录职责：禁止 `src/components/**` 访问密钥或直接决定付费态。要求 AI 先输出接口输入输出契约再动路由和 UI。
- **代价与反例警示**：代价：跨文件跳转略增，需要同步维护输入/输出类型契约。
反例：为仅 2 个字段的简单表单拆出 Controller -> Presenter -> Service -> RepositoryImpl -> DAO 五层转发。
- **客观验收项**：
  - 用不带 Cookie/Token 的 curl 请求写接口，验证固定返回 401/403
  - 用普通用户 A 的会话请求用户 B 的资源 ID（IDOR），验证被服务端拦截
  - 运行静态扫描确认前端目录零 SECRET / 管理员凭证引用
- **何时坚决不用（防过度抽象）**：纯客户端本地计算器、无持久化与多用户隔离的静态演示页，不需要强拆后端服务层。

##### 门面隔离外部依赖（Facade Pattern）
- **核心目标**：把第三方支付回调、邮件/OTP 发送或外部存储 SDK 的复杂细节收口为单一受控模块。
- **变化轴与问题**：若在 6 个业务路由里散落调用第三方支付/邮件 SDK，不仅签名校验逻辑容易遗漏，换供应商或本地离线测试时还会牵一发而动全身。变化方向是“外部供应商实现会变，业务语义不变”。
- **最简可用实现**：
```ts
// 当全系统只有 1 处发信时：直接封装 1 个普通函数即可，不必建接口与工厂
export async function sendLoginOtp(email: string, code: string) {
  return mailerClient.send({ to: email, subject: "验证码", text: code });
}
```
- **模式边界解法**：
```ts
// Facade 门面收口：对外只暴露稳定语义方法，内部隐藏验签/重放与提供商差异
export const billingGateway = {
  async processVerifiedWebhook(rawBody: Buffer, signature: string) {
    const event = verifySignatureOrThrow(rawBody, signature, process.env.WEBHOOK_SECRET);
    if (await hasProcessedEvent(event.id)) return { idempotent: true };
    return grantEntitlementAtomically(event.accountId, event.productId, event.id);
  },
};
```
- **AI 协作规范**：在 Rules 中要求外部 API Key 只允许在 `src/server/services/*Gateway.ts` 读取。告诉 AI“不要引入依赖注入框架，直接导出纯函数或轻量对象门面”。
- **代价与反例警示**：代价：多一层薄包装，需避免把门面写成“什么都塞进去的上帝对象”。
反例：只有一个底层实现却提前写 `IBillingAdapter` + `BillingAdapterFactory` + `DIContainer`。
- **客观验收项**：
  - 传入缺失或伪造签名测试 `processVerifiedWebhook`，验证拒绝入账
  - 同一合法 `event.id` 连续回放 2 次，验证权益仅生效 1 次（幂等）
  - 离线测试无需真实外网密钥即可验证门面签名失败路径
- **何时坚决不用（防过度抽象）**：整个应用仅在一个页面调一次极简公开只读 API 且未来无切换/验签需求时，直接函数调用即可。

##### 垂直切片推进（Vertical Slice Architecture）
- **核心目标**：先贯通单个端到端真实完整验证流程（输入校验 -> 服务端鉴权 -> 数据落库 -> UI 反馈），再按复用需求抽公共层。
- **变化轴与问题**：AI 极易按“水平铺摊子”方式一次生成 12 张空表、8 个通用组件和微服务脚手架，结果连第 1 条用户请求都跑不通。变化方向是按独立业务动作逐步扩展，而不是横铺基础设施。
- **最简可用实现**：
```ts
// 单个切片目录或文件先自洽跑通（Spec -> 1 条路由 -> 1 个组件 -> 1 组测试）
// 待出现第 2、第 3 个相似切片后，再决定抽取共享 Helper
```
- **模式边界解法**：
```ts
// 每个功能按「独立切片」验收：
// 1. specs/SPEC.md 定义该切片的输入边界、禁止修改范围与验收命令
// 2. 服务端单文件路由 + 单域服务落地核心不变量
// 3. 前端最小交互组件消费真实接口（附带 Empty/Error 态）
// 4. 切片级集成测试全绿后再开始下一个切片
```
- **AI 协作规范**：每次仅让 AI 修改当前切片允许清单（`allowedGlobs`）内的 2~4 个文件，并在完成后立即跑 `tsc + lint + 切片测试`。
- **代价与反例警示**：代价：初期两个切片之间可能存在少量可接受的重复代码（Rule of Three 前保留重复）。
反例：第一天还没跑通登录就先搭通用 CRUD 代码生成器与微服务总线。
- **客观验收项**：
  - 用 `git diff --stat` 核查改动集中在当前切片路径，无顺带重写的无关页面
  - 一条真实业务流从前端点击到数据库持久化再刷新回显全部走通（非 Mock）
- **何时坚决不用（防过度抽象）**：全站底层统一横切关注点（如全局认证解析中间件、统一日志脱敏）已在团队基线稳定存在时，应直接复用现有横切中间件而非每个切片重写一遍。
::::

::::slot{type="fact" ttlDays="120"}
- 工程模式自检四问：① 当前真实的变化点是什么？② 不用模式会坏在哪里？③ 引入抽象后新人读懂难度增加了多少？④ 现阶段能否先用更简单的纯函数替代？
::::
:::

:::concept{id="m9-concept-case-clinic" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### 真实工程案例诊所与迁移路径

#### CASE 01 · KeyMaster · AI 个性化学习与考试诊断
- **实际问题起点**：考后错题往往只剩一个冷冰冰的总分，直接把题目拍照扔给通用大模型又容易变成“抄一遍答案就以为会了”，缺少持续知识点追踪与复测机制。
- **系统构建产物**：基于 KeyMaster 原型在系统中拆出独立的「学习诊断 / 考试档案」领域：录入题目与标准答案后由服务端确定性判分，对薄弱知识点给出带边界标注的 AI 诊断建议，映射到课程复习模块并跟踪复测是否通过。
- **客观核验方式**：标准答案客观题采用服务端确定性比对。主观诊断仅作辅助建议展示，并以复测通过率前后变化作为学习验证依据。
- **当前边界与诚实限制**：当前已实现开源原型及学习系统内结构化档案与复测流（不替代学校官方阅卷）。OCR 自动切题与自适应题库属于后续规划演进。

#### 跨场景迁移要点
- 无论面向团队内部工具还是对外商业产品，都须坚持“先划边界、再做最小切片、用客观命令验真”。
::::

::::slot{type="primer" audience="pm"}
**非技术背景同学如何参与案例诊所**：不必陷入具体语法细节，只需抓住三件事——输入边界有哪些禁止字段、异常发生时用户看到什么明确提示、上线前由谁执行了哪一条客观检查。
::::
:::

:::concept{id="m9-concept-ce-whitebox" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### Coding Everything · 三层白盒（CE_THICKEN）

UI/API/DB 分权；CORS 反绕过；环境预检写回。`_source-kb/m9/links.md`
::::
:::
