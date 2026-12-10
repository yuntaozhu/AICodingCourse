---
moduleId: m1
chapterTitle: "09 · 诊断测验、故障演练与术语词典"
---

:::hook{id="m1-hook-self-check" kind="prediction"}
### 本章阶段自测：情境判断与边界检验
团队刚在成熟后端仓引入 AI Agent。产品催着“2 小时上线工单反馈接口”，你切到 Plan Mode 后发现 AI 列出影响文件包含 `src/server/auth.ts` 和 `package.json`。最工程化的第一步反应是？

- A. 为了抢时间直接点 Accept All，页面能打开就说明主流程没问题
- B. 停在编码前删除 `auth.ts` 与 `package.json` 的修改项，把二者写进 Guardrails 禁改清单再放行
- C. 多写两句“请务必保持原有安全逻辑不要改坏”然后继续全仓生成
- D. 关闭类型检查，只通过肉眼阅读界面样式确认修改正确
:::

:::answer{for="m1-hook-self-check" correctOption="B"}
Plan Mode 的核心作用就是在写盘前发现越界清单。直接删掉无关文件并写入 Guardrails 禁改清单，远比事后回滚与排查权限回归成本更低。
:::

:::concept{id="m1-concept-quiz-drill" requiresPriorHookId="m1-hook-self-check"}
::::slot{type="narrative"}
### 为什么选这一项：深度辨析与工程纠偏

METR 研究之所以显示成熟仓库上使用 AI 耗时反增 19%，正是因为开发者放任模型在非目标文件里制造了隐性破坏。越早把不在此次切片目标内的目录移出写入范围，后续审查和回归验证的成本越低。

### 架构故障演练：工单反馈功能的范围失控与边界收口
- **演练场景**：产品希望在工单页底部加反馈输入框，AI 却私自新建依赖并放开全局路由白名单。
- **故障代码（未锁定范围导致路由绕过与冗余依赖）**：
```ts
export async function feedbackHandler(req: any, res: any) {
  // 隐患：绕过 auth 中间件且跳过校验直接存库
  await db.rawInsert('feedback', req.body);
  res.json({ ok: true });
}
```
- **典型复现轨迹**：
- `Step 1: 输入模糊指令未切 Plan Mode`
- `Step 2: AI 在 auth.ts 增加匿名白名单并改写 package.json`
- `Step 3: 未验证 git diff 直接点 Accept All`

#### 三种改法横向对比（欠设计 vs 过度抽象 vs 恰当边界）

##### 方案对照 · 只补充口头提醒（欠设计（存在直接漏洞））
- **概述**：在对话加一句“请别改坏登录功能”，没有文件白名单或测试门禁。
```ts
// 仅在提示词追加一句说明，无类型与路径检查
export async function handler(req: any) { return { ok: true, data: req.body }; }
```
- **评审反馈**：长上下文下口头叮嘱会被忽略，必须用路径白名单 + 类型/命令检查落盘。

##### 方案对照 · 提前引入企业级消息总线（过度抽象（无谓工程税））
- **概述**：为单个 20 行反馈接口新建 AbstractFeedbackFactory 与跨微服务 MQ 事件类。
```ts
export abstract class AbstractFeedbackProcessor { abstract createFactory(): unknown; }
```
- **评审反馈**：典型过度抽象税，初期单接口用纯函数校验 + 注入回调已足够清晰。

##### 方案对照 · 四段式契约 + 白名单校验（恰当选型（推荐均衡解））
- **概述**：锁定仅修改 2 个文件，入口严格校验正文长度与限流并保留 auth 中间件。
```ts
export function validateMsg(s: string) { return s.trim().length >= 10 ? { ok: true } : { ok: false, code: 400 }; }
```
- **评审反馈**：恰当均衡：既防住了越权改目录与漏校验，又没有增加多余抽象层。

- **反过度抽象准则**：单个功能切片只在出现多个真实复用方时再抽公共服务，初期优先函数内聚。
```ts
export const isValidFeedback = (msg: string) => msg.trim().length >= 10;
```

### 本课关键术语速查词典

| 核心术语 | 所属领域 | 通俗定义 | 课程出现位置 |
| :--- | :--- | :--- | :--- |
| **TypeScript** | 前端与渲染 | 带静态类型安检的 JavaScript 超集，在编译期提前拦截错值，显著提升 AI 生成准确率。 | .ts / .tsx 与 tsconfig.json |
| **Vibe Coding** | AI 研发范式 | 2025 年由 Andrej Karpathy 提出：用自然语言向 AI 描述目标来生成软件。需配合架构认知与安全审计方能进生产。 | Cursor Plan/Agent · AI Studio 原型研发 |
| **API** | 后端与接口 | Application Programming Interface，两个程序之间按约定格式点菜与交付的通信接口。 | 前端 fetch('/api/orders') 与后端路由 |
| **Backend** | 后端与接口 | 运行在数据中心服务器上的隐藏逻辑层，负责鉴权、支付、风控与访问数据库。 | server.ts / app/api/*/route.ts |
| **Bundler** | 数据与构建 | 把数百个 TS/JSX/CSS 模块打包压缩为少数浏览器可执行文件的构建工具（如 Vite、Webpack）。 | vite.config.ts / npm run build |
| **Client** | 前端与渲染 | 用户手上的浏览器端，任何跑在这里的代码都能被审查或篡改，绝不能存放密钥。 | src/components/* / 'use client' |
::::

::::slot{type="fact" ttlDays="120"}
- 阶段自测仅用于帮助你查漏补缺，正式模块掌握度评定仍以实操提交的 `git diff`、沙盒结果与服务端检验为准。
::::
:::
