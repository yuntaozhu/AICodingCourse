---
moduleId: m4
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m4-concept-book-seminars" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《AI Agents in Action》（`ai-agents-in-action`）
- **作者 / 来源**：Manning · 分类：AI Engineering
- **核心论点**：深入剖析自主智能体的记忆、规划、工具调用 (Tool Use)、多 Agent 协同模式与人机共驾回环。
- **在本课落地应用**：丰富 M4 MCP 工具协议与 M6 Cursor Background Agents 异步任务剖析的实战代码模板。

#### 《Building Applications with AI Agents: Designing and Implementing Multiagent Systems》（`building-apps-ai-agents`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：系统梳理多 Agent 编排拓扑（顺序、路由、监督者、辩论）、状态共享契约与工具沙盒隔离原则。
- **在本课落地应用**：与 M4 Agent Teams“Contract-First 契约先行 + Worktree 隔离”教学页深度核对一致，给出生产级多智能体设计范式。

#### 《Generative AI Design Patterns》（`generative-ai-design-patterns`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：归档生成式 AI 领域的 30+ 经典工程设计模式：结构化输出、Context Caching、流式反馈、多模态路由与可信降级。
- **在本课落地应用**：提炼为 Cursor `.cursor/rules` 的架构模式清单，帮助开发者为 Express `/api/*` 与前端流式交互选择标准解。

#### 《Architecting Data and Machine Learning Platforms》（`architecting-data-ml-platforms`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：剖析现代云原生数据平台、工作流编排与成本可观测性的分层架构准则。
- **在本课落地应用**：用于 M3 全栈独立产品在从 MVP 演进到高并发 SaaS 时的架构分层指引。

#### 《Design Patterns: Elements of Reusable Object-Oriented Software (GoF)》（`gof-design-patterns`）
- **作者 / 来源**：Addison-Wesley · GoF · 分类：AI Architecture
- **核心论点**：软件工程经典《设计模式》23 式：策略、适配器、观察者、工厂模式决定代码可维护性上限。
- **在本课落地应用**：配合 M2 Cursor 改写提示词：在改写指令中显式点名“使用 Adapter/Strategy 模式隔离第三方支付或模型 SDK”，AI 输出质量立竿见影。

#### 《Prompt Engineering for LLMs》（`prompt-engineering-llms`）
- **作者 / 来源**：O'Reilly · John Berryman & Albert Ziegler · 分类：LLM & NLP
- **核心论点**：由 GitHub Copilot 核心团队工程师撰写！深入揭示代码补全模型背后的上下文窗口组装、Token 预算分配与高质量 Prompt 架构。
- **在本课落地应用**：直接解释 Cursor `@Files`、`.mdc` 上下文优先级排序与代码提示词工程的底层工作原理。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m4-concept-team-kb-templates" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### Rules 与 MCP 最小特权审计检查清单（`kb-m4-rules-mcp-audit` · 工程规范库 / checklist）
- **核心摘要**：上线或共享规则与 MCP 配置前逐项核对：globs 精确隔离、全局精简、${env:...} 凭证引用、只读优先与写操作审批。
- **何时启用**：提交团队规则或接入新 MCP Server 到 Git 前必跑的 4 项检查。
- **防踩雷提示**：未做审计直接把包含个人令牌或写删权限的 mcp.json 推送到团队分支。

```markdown
- [ ] AGENTS.md 控制在 <= 120 行仓库铁律，细节按 globs 放入 .mdc
- [ ] 单次任务启用 MCP Server <= 4 个，避免工具名冲突与延迟飙升
- [ ] 全部密钥通过 \${env:VAR_NAME} 注入，零明文 token
- [ ] 写/删类工具强制保留人工确认审批门禁
```

#### ADR-001：轻量 AGENTS.md + globs 分层 .mdc 架构决策（`kb-m4-adr-layered-rules` · 工程规范库 / adr）
- **核心摘要**：决定把全局铁律收敛在轻量 AGENTS.md，把前后端/SQL/测试约定拆入按路径触发的 .mdc，而非维护巨型单一规则文件。
- **何时启用**：团队项目从单人原型过渡到多人前后端共库维护时参照。
- **防踩雷提示**：不要在前端组件规则和后端路由规则中写互相打架的错误处理格式。

```markdown
---
description: "服务端 API 路由安全与参数校验约定"
globs: ["src/server/**/*.ts", "server.ts"]
alwaysApply: false
---
- 所有用户输入必须先经 schema 校验再进入业务层
- 禁止向客户端返回原始堆栈或未脱敏环境变量名
```

#### 已废弃：将全部规则设为 alwaysApply: true 且在 mcp.json 填明文 Token（`kb-m4-deprecated-always-apply` · 工程规范库 / deprecated）
- **核心摘要**：全局无条件注入大段规则会挤占有效工作上下文，而明文 Token 极易通过 Git 提交或课堂截屏泄露。
- **何时启用**：团队安全巡检与 Lab 02 / Lab 03 排雷审计对照。
- **防踩雷提示**：把整份团队百科全书复制进全局规则并标记 alwaysApply: true。

```markdown
# 已废弃：alwaysApply: true 全量灌水 & "TOKEN": "ghp_xxxx"
# 请改用：globs: ["src/api/**/*.ts"] + "\${env:GITHUB_PERSONAL_ACCESS_TOKEN}"
```
::::

::::slot{type="extension" audience="eng"}
**双线知识库隔离守则**：开发规范库（`teamKnowledgeBase`）服务本地 IDE 编写与审查，运行时知识库（`runtimeKnowledgeBase`）服务线上 Agent 检索与权限控制，二者检索源与导出产物必须严格分离。
::::
:::


:::concept{id="m4-concept-source-kb" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m4/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **Model Context Protocol (MCP) Official Specification**（official/official）：`m4/official/res-mcp-spec.md` · https://modelcontextprotocol.io/
- **modelcontextprotocol/servers**（repo/repo）：`m4/repos/modelcontextprotocol_servers.md` · https://github.com/modelcontextprotocol/servers
- **anthropics/skills**（repo/repo）：`m4/repos/anthropics_skills.md` · https://github.com/anthropics/skills
- **lili-luo/aicoding-cookbook**（repo/repo）：`m4/repos/lili-luo_aicoding-cookbook.md` · https://github.com/lili-luo/aicoding-cookbook
- **Cursor Official Documentation**（official/official）：`m1/official/res-cursor-docs.md` · https://docs.cursor.com/
- **AI Agents in Action**（book/commercial-book）：外链（不落全文） · https://github.com/MinhNguyenDS/AI-pdf-books/blob/main/AI%20books/%5BManning%5D%20AI%20Agents%20in%20Action.pdf


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

