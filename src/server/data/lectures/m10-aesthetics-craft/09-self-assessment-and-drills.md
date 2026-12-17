---
moduleId: m10
chapterTitle: "09 · 诊断测验、故障演练与术语词典"
---

:::hook{id="m10-hook-self-check" kind="prediction"}
### 本章阶段自测：情境判断与边界检验
在评估一个数据密集型运营诊断卡片是否脱离“AI 模板味（AI Slop）”并符合 WCAG 2.2 AA 标准时，下列哪一项检查最具决定性？

- A. 是否加入了至少 3 种以上的径向渐变发光背景动画
- B. 是否使用了足够多的圆角模糊玻璃态遮罩层
- C. 正文与背景对比度是否 >= 4.5:1、数值是否启用 `tabular-nums` 核对一致、键盘焦点轮廓清晰且空态/错态提示齐全
- D. 是否把所有辅助文字改成了极浅灰色以营造留白感
:::

:::answer{for="m10-hook-self-check" correctOption="C"}
工具型产品的美学基础是清晰可读、数值核对一致和无障碍三态完备，而非靠低对比度灰字或霓虹渐变制造短暂的视觉假象。
:::

:::concept{id="m10-concept-quiz-drill" requiresPriorHookId="m10-hook-self-check"}
::::slot{type="narrative"}
### 为什么选这一项：深度辨析与工程纠偏

把这一套 Token 与三态要求写进 `10-ui-craft.mdc` 后，不仅节省后续审校返工，还能让 AI 在生成任何新页面时自动守住可用性底线。

### 架构故障演练：暗黑炫彩弹窗在强光下失明且键盘 Tab 迷失
- **演练场景**：产品卡片满屏紫色光晕，灰字对比度仅 2.8:1，且写了 outline: none 导致无法盲操。
- **故障代码（低对比视觉噪音与缺失焦点环）**：
```ts
<button className="outline-none text-zinc-400 bg-purple-950/60">提交</button>
```
- **典型复现轨迹**：
- `Step 1: 提示词只写“帮我做得高端现代炫酷”`
- `Step 2: 未测试空数据与纯键盘 Tab 导航`

#### 三种改法横向对比（欠设计 vs 过度抽象 vs 恰当边界）

##### 方案对照 · 只把文字字号放大 2px 凑合上线（欠设计（存在直接漏洞））
- **概述**：保留低对比灰字与 outline-none，只微调了字体大小。
```ts
<button className="outline-none text-zinc-400 text-base">提交</button>
```
- **评审反馈**：对比度依然不达 WCAG 2.2 AA 标准，键盘焦点也仍不可见。

##### 方案对照 · 自研全套企业主题运行时动态换肤引擎（过度抽象（无谓工程税））
- **概述**：为单个小后台写上千行运行时 CSS-in-JS 编译器与动态主题插槽。
```ts
// 引入冗余动态皮肤解析库支撑一套页面
```
- **评审反馈**：属于典型的过度设计，用清晰语义化 Tailwind Token 即可解决。

##### 方案对照 · WCAG 2.2 AA 清透白卡 Token + 三态完整分支（恰当选型（推荐均衡解））
- **概述**：改用 bg-white、text-slate-900/600、focus-visible:ring-2 并补全空/错/加载态。
```ts
<button className="text-slate-900 bg-white border border-slate-300 focus-visible:ring-2">提交</button>
```
- **评审反馈**：兼顾高可读性、无障碍合标与低代码维护成本。

- **反过度抽象准则**：界面清晰度靠对比度、信息层级和留白，而不是靠发光背景遮罩。
```ts
// bg-white border-slate-200 text-slate-900 focus-visible:ring-2
```

### 本课关键术语速查词典

| 核心术语 | 所属领域 | 通俗定义 | 课程出现位置 |
| :--- | :--- | :--- | :--- |
| **Meta-Framework** | 前端与渲染 | 架构在 UI 框架之上的全栈套件（如 Next.js 之于 React、Nuxt 之于 Vue）。 | Next.js App Router / Astro Islands |
| **Middleware** | 后端与接口 | 在请求抵达核心路由之前按流水线依次运行的守卫函数（日志、CORS、鉴权）。 | Express app.use() / Next middleware.ts |
| **Migration** | 数据与构建 | 按版本安全新增或修改数据库表结构与字段的脚本。 | drizzle/ 或 supabase/migrations/ |
| **Node.js** | 后端与接口 | 把 Chrome V8 引擎搬出浏览器，使 JS/TS 能运行在服务器与本地终端的引擎。 | 本地 npm 脚本与 Express 服务 |
| **npm** | 数据与构建 | Node Package Manager，管理超过 250 万开源代码包的生态注册表与命令行。 | package.json / node_modules |
| **ORM** | 数据与构建 | Object-Relational Mapping，用 TypeScript 类型安全地读写数据库并防 SQL 注入。 | Drizzle ORM / Prisma |
::::

::::slot{type="fact" ttlDays="120"}
- 阶段自测仅用于帮助你查漏补缺，正式模块掌握度评定仍以实操提交的 `git diff`、沙盒结果与服务端检验为准。
::::
:::
:::concept{id="m10-concept-ce-drill-cooldown" requiresPriorHookId="m10-hook-self-check"}
::::slot{type="narrative"}
### Coding Everything · 冷却口述卡（CE_DRILL_09）

脱 AI 口述：反 Slop 三条禁令、三态清单、审美终裁为何不能委派。打开 `_source-kb/m10/links.md` 点名白皮书用途一句。
::::
:::

