---
moduleId: m2
chapterTitle: "09 · 诊断测验、故障演练与术语词典"
---

:::hook{id="m2-hook-self-check" kind="prediction"}
### 本章阶段自测：情境判断与边界检验
在一个包含 400 个文件的前后端仓库中调试一个跨文件字段改名报错，已经在同一个对话里追问了 6 轮，AI 开始反复建议引入与需求无关的新状态库。此刻最有效的处理方式是？

- A. 继续在同一个对话里粘贴完整 3,000 行报错日志要求模型仔细思考
- B. 把整个仓库所有目录全部重新 `@` 一遍强行覆盖模型记忆
- C. 将目标、已锁定文件、已排除分支与当前唯一报错写成 5 行 Scratchpad 摘要，重开纯净对话并只挂载 3 个核心文件
- D. 删除 tsconfig 里的严格检查选项让编译报错暂时消失
:::

:::answer{for="m2-hook-self-check" correctOption="C"}
长会话积累的失败尝试会引发注意力腐败。外置 5 行 Scratchpad 交接摘要并重开纯净窗口，能瞬间恢复高信号上下文。
:::

:::concept{id="m2-concept-quiz-drill" requiresPriorHookId="m2-hook-self-check"}
::::slot{type="narrative"}
### 为什么选这一项：深度辨析与工程纠偏

自我注意力机制随序列长度增加呈平方级计算开销且容易迷失中间段（Lost in the Middle）。及时止损重开会话不是退步，而是最经济的上下文工程常规操作。

### 架构故障演练：跨文件字段重命名漏改第 4 处动态路由
- **演练场景**：将 userId 统一改为 authorId，但全仓 @codebase 搜索只改了 3 处就汇报完成，运行期动态路由崩盘。
- **故障代码（全仓噪音干扰导致动态拼接路由漏改）**：
```ts
const path = `/api/tickets/${params.userId}/history`; // 漏改字段
```
- **典型复现轨迹**：
- `Step 1: 未配置 .cursorignore 将 dist/ 打进搜索结果`
- `Step 2: 单靠自然语言检索未跑 rg 全局符号扫描`

#### 三种改法横向对比（欠设计 vs 过度抽象 vs 恰当边界）

##### 方案对照 · 继续在脏窗口贴全栈日志追问（欠设计（存在直接漏洞））
- **概述**：在同一对话粘入第 9 轮长报错，寄希望模型自己想起来。
```ts
// 重复粘入长报错文本
```
- **评审反馈**：窗口噪音越高，注意力稀释越严重，会诱发更多胡乱改动。

##### 方案对照 · 自研全仓 AST 知识图谱数据库（过度抽象（无谓工程税））
- **概述**：为小中型项目专门部署一套 Neo4j 代码依赖图数据库才能改字段。
```ts
// 为 30 个文件项目引入图数据库同步流水线
```
- **评审反馈**：属于重度过度设计。一条 rg 正则命令 + 1 份 Markdown 索引即可解决问题。

##### 方案对照 · .cursorignore + rg 确定性定位 + Scratchpad 重启（恰当选型（推荐均衡解））
- **概述**：先屏蔽 dist/ 与 .env，用 rg 抓出所有调用点并只挂载相关文件重启会话。
```ts
// rg -n 'userId' src/ 精准列出 4 处后一次性类型校验清零
```
- **评审反馈**：精准、零维护负担且彻底解决漏改盲区。

- **反过度抽象准则**：先用平台原生 grep/rg 与 1 页 Markdown 地图解决 90% 上下文定位问题。
```ts
// rg -n "userId" src/routes src/web
```

### 本课关键术语速查词典

| 核心术语 | 所属领域 | 通俗定义 | 课程出现位置 |
| :--- | :--- | :--- | :--- |
| **Vibe Coding** | AI 研发范式 | 2025 年由 Andrej Karpathy 提出：用自然语言向 AI 描述目标来生成软件。需配合架构认知与安全审计方能进生产。 | Cursor Plan/Agent · AI Studio 原型研发 |
| **API** | 后端与接口 | Application Programming Interface，两个程序之间按约定格式点菜与交付的通信接口。 | 前端 fetch('/api/orders') 与后端路由 |
| **Backend** | 后端与接口 | 运行在数据中心服务器上的隐藏逻辑层，负责鉴权、支付、风控与访问数据库。 | server.ts / app/api/*/route.ts |
| **Bundler** | 数据与构建 | 把数百个 TS/JSX/CSS 模块打包压缩为少数浏览器可执行文件的构建工具（如 Vite、Webpack）。 | vite.config.ts / npm run build |
| **Client** | 前端与渲染 | 用户手上的浏览器端，任何跑在这里的代码都能被审查或篡改，绝不能存放密钥。 | src/components/* / 'use client' |
| **Component** | 前端与渲染 | 像乐高积木一样自带数据和样式的可复用 UI 单元（按钮、表单、卡片）。 | src/components/*.tsx |
::::

::::slot{type="fact" ttlDays="120"}
- 阶段自测仅用于帮助你查漏补缺，正式模块掌握度评定仍以实操提交的 `git diff`、沙盒结果与服务端检验为准。
::::
:::
