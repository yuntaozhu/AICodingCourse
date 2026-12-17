---
moduleId: m9
moduleCode: M9
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "the-vibe-coders-handbook-2026"
    pages: [12, 28]
  - bookId: "database-internals"
    pages: [164, 172]
  - bookId: "building-genai-fastapi"
    pages: [22, 30]
title: "Vibe 全栈白盒图谱：三层信任边界、事务回滚与报错解码"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - causal_counterfactual
sandboxIds: ["vibe-stack-map", "arch-decision-sim", "m9-pglite-tx-lab"]
slideDeckRef: "Module9"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m9-vanishing-state-hook"
    slideLabel: "刷新丢数据与 CORS 401 事故"
  - sectionId: "sec-2-principle"
    slideId: "m9-three-tier-boundary"
    slideLabel: "UI / API / DB 三层边界与 Veracode 警报"
  - sectionId: "sec-3-contract"
    slideId: "m9-either-or-adr"
    slideLabel: "SET LOCAL 事务与五步报错解码"
  - sectionId: "sec-4-lab"
    slideId: "m9-pglite-tx-lab"
    slideLabel: "PGlite 事务 COMMIT vs ROLLBACK"
  - sectionId: "sec-5-reverse"
    slideId: "m9-whitebox-audit"
    slideLabel: "反绕过 CORS 与环境预检自查"
---

# M9 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **①意图与权限 · ④追踪与理解**。盲修报错=让渡理解；白盒三层分权。
> - 人必须拍板：UI/API/DB 责任切分；CORS 反绕过；环境预检是否通过
> - 可跑验真：`SET LOCAL 事务回滚验证` · `五步报错解码` · `环境预检脚本`
> - 外脑写回：`WHITEBOX_ENV_PREFLIGHT.md`、`_source-kb/m9/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m9/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m9/papers/paper-google-kaggle-prompt-pdf.pdf` · `m9/papers/the-vibe-coders-handbook-2026.pdf` · `m9/official/res-cs50-ai.md` · `m9/repos/datawhalechina_easy-vibe.md`


> **模块核心问题**：面对全栈架构与琳琅满目的工具栈，如何保持清醒选型并用五步解码终结盲修报错？

:::hook{id="m9-hook-vanishing-state" slideId="m9-vanishing-state-hook" kind="prediction"}
### 先猜后看：只活在浏览器内存里的工单系统
在把 **企业知识与工单协同工作台** 跑起来时，页面新建工单顺畅、列表也立刻多出一行。但按 `F5` 刷新页面后记录全空，同时开发者工具里出现 `401` 与 `CORS` 红字。如果让 AI 修这个问题，它给出方案：“把后端鉴权校验先注释掉，并在前端 `localStorage` 里存一份副本应付刷新”。

按照这套方案修改后，最先暴露的系统级隐患是什么？
- A. 前端页面加载变慢
- B. 所有用户都能无鉴权读取修改他人数据，且跨设备状态完全不同步
- C. 浏览器会在 `localStorage` 超过 1KB 时自动清理
:::

:::answer{for="m9-hook-vanishing-state" correctOption="B"}
`localStorage` 只是单台设备浏览器的本地缓存，不能当作多用户持久化底座。直接注释服务端鉴权更是把管理接口暴露给任意请求。遇到 `401` 和 `CORS` 时，应当沿 UI、API 与数据库三层定位断层，而不是拆掉门锁。
:::

:::concept{id="m9-concept-three-tiers" slideId="m9-three-tier-boundary" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
不管外层换多少框架，现代 Web 应用永远只有三层职责：**浏览器展示层（UI）**负责交互与表单状态。**服务端信任层（API + Auth）**负责身份校验、入参检查与密钥调用。**持久化层（DB + Transaction）**负责多用户写入一致性与隔离。

遇到报错不要直接把整段红字复制给 AI 盲猜，而是先判层：`Network` 返回 `4xx` 归属客户端传参或鉴权头。`5xx` 查服务端日志与连接池。数据刷新丢失则查建表迁移是否已真正推到远端数据库。
::::

::::slot{type="fact" ttlDays="90" bookIds="the-vibe-coders-handbook-2026,database-internals,building-genai-fastapi"}
- **Either/Or 与协同选型**：例如关系型持久化在 `Drizzle` 与 `Prisma` 间二选一，而 `React + Zod + Express/FastAPI + Postgres` 则是协同流水线。混用两套 ORM 会造成连接池与事务割裂。
- **数据库连接池防串租户铁律**：在复用连接池环境下设置会话上下文变量，必须放在事务内使用局部命令 `SELECT set_config('app.current_tenant_id', $1, true)`，严禁使用连接级全局 `SET`。
- **原典溯源**：`[the-vibe-coders-handbook-2026 P.12–28]` 的餐厅三层类比与高频报错速查。`[database-internals P.164–172]` 对 ACID 原子回滚的讲解。
::::

::::slot{type="primer" audience="all"}
**AI 开发环境与网络基础（对应 `rohitg00 Phase 00` 与 `verify_setup`）**：以 `VITE_` 开头的环境变量会被打包进浏览器公开 JS，绝对不能放数据库密码或模型私钥。真正敏感凭据只留在服务端 `.env` 中。开课前先跑 `verify_setup.ts` 自检 Node 版本、环境变量隔离和类型配置，能省掉九成环境卡点。
::::

::::slot{type="extension" audience="eng"}
**Serverless 短连接与混合存储设计**：在 Vercel Functions 等无服务器部署下，连接池闲置超时和冷启动会导致单连接状态失效，大体积 PDF/媒体资产应外置到对象存储，库表只存路径与校验元数据。
::::
:::

:::concept{id="m9-concept-human-ai-boundary" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：作为基础模块进入实战产品前的全栈地基，`M9` 帮非后端或初学全栈的同学扫除“刷新丢状态”“CORS 报错瞎猜”与“连接池全局 SET 串租户”盲区，直接服务于 `M3` 垂直切片上线与 `M12` 运行时数据库权限控制。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 全栈报错五步排查流程与多方案架构决策记录 (ADR) 模板（DEBUG_FLOW_AND_ADR_TEMPLATE.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **技术选型决策** | 依赖团队已有积累或花几天逐一试错写 Demo 评估框架。 | AI 常按网络热度推荐复杂微服务或最新不成熟包，人必须根据团队规模与运维预算拍板克制。 |
| **报错阅读与定位** | 看状态码、查 Network 面板和服务端终端日志分清是谁出的错。 | 极易不看日志位置把整坨报错直接丢回给 AI，导致 AI 把数据库连不上伪装成改前端代码。 |
| **白盒掌控感** | 虽写得慢但清楚每个请求如何穿越路由到达数据库。 | 如果把后端和库全当黑盒交给 Vibe Coding，一旦出现鉴权或环境变量错漏即刻完全瘫痪。 |

- **瓶颈转移结论**：从“手写全栈连线太繁琐”变成“选型过度复杂化与报错跨层盲猜导致的死循环”。

### 人机裁决分工边界

- **人类裁决**：技术选型的业务前提（用户规模、团队熟悉度、云服务预算与可迁移性）
- **人类裁决**：报错究竟发生在 Frontend / Backend / Database 哪一层的初步判定
- **人类裁决**：连续盲试不果时的止损回退点
- **AI 起草**：根据给定业务约束对比 2~3 套可行架构并起草 ADR 草稿
- **AI 起草**：人类指出所在层级与首行报错后，生成针对性的最小复现与补丁
- **人机协同节奏**：人限定规模预算约束 -> AI 给多方案对比 -> 人敲定 ADR -> 遇错按五步定层后再请 AI 修复 -> 人类用 curl/浏览网控复验。

**禁止外包给 AI 自主拍板的事项**：
- 贴合团队人力、成本预算与可维护期限的技术栈拍板与架构 ADR
- 外部云服务计费/免费额度/隐私合规条款核验（不可轻信过时训练知识）
::::

::::slot{type="fact" ttlDays="120"}
- **Veracode GenAI Code Security Report (2025–2026)**：AI 代码语法通过率虽超过 95%，但仍有 38%–45% 的生成结果含安全隐患。
- **运行环境底座（`rohitg00 Phase 00`）**：区分浏览器暴露变量（如 `VITE_*`）与仅服务端可见密钥变量（`process.env.*`），切勿把数据库连接串放入前端代码。
::::
:::
