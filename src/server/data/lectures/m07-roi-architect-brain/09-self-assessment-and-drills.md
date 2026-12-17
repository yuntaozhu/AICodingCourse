---
moduleId: m7
chapterTitle: "09 · 诊断测验、故障演练与术语词典"
---

:::hook{id="m7-hook-self-check" kind="prediction"}
### 本章阶段自测：情境判断与边界检验
某团队发现每次部署后都会出现一连串热修提交，且每次调整提示词成本很高。查看提示词结构后，发现开发习惯在每次系统提示词第一行拼接当前精确到毫秒的时间戳和随机调用路径追踪号。这会造成什么架构级经济损失？

- A. 会让数据库字段类型自动变为文本型
- B. 彻底破坏大模型服务端的 KV Cache 前缀复用，导致长规则与公共上下文每次请求都要全量重新计算，推高首字延迟与调用账单
- C. 会导致浏览器页面 CSS 网格核对一致错位
- D. 只影响本地开发机风速，不影响云端算力账单
:::

:::answer{for="m7-hook-self-check" correctOption="B"}
KV Cache 按前缀精确命中。只要请求开头的字符在每次调用时发生变化，后面的上千行稳定规则都无法命中缓存，成本与延迟会成倍增加。
:::

:::concept{id="m7-concept-quiz-drill" requiresPriorHookId="m7-hook-self-check"}
::::slot{type="narrative"}
### 为什么选这一项：深度辨析与工程纠偏

架构师关注的不只是单一算法怎么写，还包括数据边界是否收敛、团队认知负债是否可控以及系统推理前缀设计是否经济。

### 架构故障演练：以代码行数考核触发膨胀与前缀缓存失效
- **演练场景**：团队按每周生成代码行考核且每次系统提示开头带随机时间戳，导致维护缓慢、算力翻倍。
- **故障代码（虚荣指标激励复制代码 + 动态前缀破防缓存）**：
```ts
const sysPrompt = `req=${Math.random()} ` + LONG_RULES;
```
- **典型复现轨迹**：
- `Step 1: 系统提示首行包含每轮变动的随机数与时间戳`
- `Step 2: 5 个路由复制了同一套 90 行校验样板代码`

#### 三种改法横向对比（欠设计 vs 过度抽象 vs 恰当边界）

##### 方案对照 · 只微调模型温度参数试图省钱（欠设计（存在直接漏洞））
- **概述**：保持动态提示开头与 5 份重复代码不动，只调整超参。
```ts
// temperature = 0.1 依然 0% 缓存命中与高返工率
```
- **评审反馈**：未触及前缀缓存和代码耦合两大真正根因。

##### 方案对照 · 自建分布式微调调度集群（过度抽象（无谓工程税））
- **概述**：自己训练私有小模型集群代替合理提示编排与路由。
```ts
// 投入 2 个月算力调优替代简单前缀固定 + 分层路由器
```
- **评审反馈**：杀鸡用牛刀，绝大多数团队先做好前缀稳定和大小模型路由即可节省 60%+ 费用。

##### 方案对照 · 固定前缀 + 大小模型路由 + 收敛公共校验（恰当选型（推荐均衡解））
- **概述**：静态规则置顶保缓存，按任务难度路由模型，并用 MTTV 代替代码行数。
```ts
export const buildPrompt = (rules: string, query: string) => `${rules}\nQ: ${query}`;
```
- **评审反馈**：低成本高收益的架构解法，直接压低延迟、费用与返工率。

- **反过度抽象准则**：用实测 MTTV、返工率和单次成功成本做北极星，拒绝代码行数虚荣考核。
```ts
// 稳定规则前置，动态用户输入放尾部
```

### 本课关键术语速查词典

| 核心术语 | 所属领域 | 通俗定义 | 课程出现位置 |
| :--- | :--- | :--- | :--- |
| **Component** | 前端与渲染 | 像乐高积木一样自带数据和样式的可复用 UI 单元（按钮、表单、卡片）。 | src/components/*.tsx |
| **CSS** | 前端与渲染 | Cascading Style Sheets，控制网页颜色、字体、间距、动画与响应式布局。 | index.css / Tailwind 类名 |
| **Deploy** | 数据与构建 | 把本地 localhost 代码发布到 Vercel/Railway 等公网服务器，赋予可访问 URL。 | Vercel / Railway / GitHub Actions |
| **Frontend** | 前端与渲染 | 用户在浏览器中直接看见并点击交互的“餐厅大堂”。 | React / Vue / Svelte 页面代码 |
| **Framework** | 前端与渲染 | 约定好组件组织与更新规律的结构化工具包，替代零散手写 DOM 操作。 | React / Express / Fastify |
| **Hook** | 前端与渲染 | React 中以 use 开头的特殊函数，让组件管理状态(useState)与副作用(useEffect)。 | useState / useEffect / useQuery |
::::

::::slot{type="fact" ttlDays="120"}
- 阶段自测仅用于帮助你查漏补缺，正式模块掌握度评定仍以实操提交的 `git diff`、沙盒结果与服务端检验为准。
::::
:::
:::concept{id="m7-concept-ce-drill-cooldown" requiresPriorHookId="m7-hook-self-check"}
::::slot{type="narrative"}
### Coding Everything · 冷却口述卡（CE_DRILL_09）

口述四真指标、一条换代减法规则、为何外脑/ADR 才是资产。对照 `_source-kb/m7/links.md` 与 DORA 条目。
::::
:::

