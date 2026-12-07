---
moduleId: m6
chapterTitle: "09 · 诊断测验、故障演练与术语词典"
---

:::hook{id="m6-hook-self-check" kind="prediction"}
### 本章阶段自测：情境判断与边界检验
团队发现每次启用 AI 自动修代码评审（Bugbot/PR Review）后，线上反而偶尔出现新的并发 bug。回溯发现是因为开发者顺手采纳了 AI 提出的“简化掉重复加锁查询以提升可读性”建议。这暴露了什么核心问题？

- A. 开发者敲回车键的速度不够快
- B. 评审上下文缺失系统并发不变式约束，且人类未区分“风格建议”与“结构性防御”，盲目采纳高误报评论
- C. AI 代码审查只能用英语不能用中文注释
- D. 代码库里使用了太多静态类型定义
:::

:::answer{for="m6-hook-self-check" correctOption="B"}
AI 评审者如果不了解业务并发约束和 ADR 决策理由，常会把防御性锁误判为冗余代码；人类审查者必须结合系统不变式甄别误报，不能盲点采纳。
:::

:::concept{id="m6-concept-quiz-drill" requiresPriorHookId="m6-hook-self-check"}
::::slot{type="narrative"}
### 为什么选这一项：深度辨析与工程纠偏

DORA 报告表明：当生成数量大增而审核把关质量下降时，部署返工率会抵消甚至超过生成提速带来的收益。

### 自我排障演练检查
- 遇到 AI 修改行为超出预期时，立即检查：① Context 是否混入构建缓存；② DoD 命令是否能客观捕获该缺陷；③ 是否有无关测试断言被改写。

### 本课关键术语速查词典

| 核心术语 | 所属领域 | 通俗定义 | 课程出现位置 |
| :--- | :--- | :--- | :--- |
| **Client** | 前端与渲染 | 用户手上的浏览器端，任何跑在这里的代码都能被审查或篡改，绝不能存放密钥。 | src/components/* / 'use client' |
| **Component** | 前端与渲染 | 像乐高积木一样自带数据和样式的可复用 UI 单元（按钮、表单、卡片）。 | src/components/*.tsx |
| **CSS** | 前端与渲染 | Cascading Style Sheets，控制网页颜色、字体、间距、动画与响应式布局。 | index.css / Tailwind 类名 |
| **Deploy** | 数据与构建 | 把本地 localhost 代码发布到 Vercel/Railway 等公网服务器，赋予可访问 URL。 | Vercel / Railway / GitHub Actions |
| **Frontend** | 前端与渲染 | 用户在浏览器中直接看见并点击交互的“餐厅大堂”。 | React / Vue / Svelte 页面代码 |
| **Framework** | 前端与渲染 | 约定好组件组织与更新规律的结构化工具包，替代零散手写 DOM 操作。 | React / Express / Fastify |
::::

::::slot{type="fact" ttlDays="120"}
- 阶段自测仅用于帮助你查漏补缺，正式模块掌握度评定仍以实操提交的 `git diff`、沙盒结果与服务端检验为准。
::::
:::
