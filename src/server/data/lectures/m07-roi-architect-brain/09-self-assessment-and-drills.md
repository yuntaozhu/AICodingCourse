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

### 自我排障演练检查
- 遇到 AI 修改行为超出预期时，立即检查：① Context 是否混入构建缓存；② DoD 命令是否能客观捕获该缺陷；③ 是否有无关测试断言被改写。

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
