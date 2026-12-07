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

### 自我排障演练检查
- 遇到 AI 修改行为超出预期时，立即检查：① Context 是否混入构建缓存；② DoD 命令是否能客观捕获该缺陷；③ 是否有无关测试断言被改写。

### 本课关键术语速查词典

| 核心术语 | 所属领域 | 通俗定义 | 课程出现位置 |
| :--- | :--- | :--- | :--- |
| **Vibe Coding** | AI 研发范式 | 2025 年由 Andrej Karpathy 提出：用自然语言向 AI 描述目标来生成软件；需配合架构认知与安全审计方能进生产。 | Cursor Plan/Agent · AI Studio 原型研发 |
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
