---
moduleId: m2
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m2-concept-book-seminars" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《AI Engineering: Building Applications with Foundation Models (Chip Huyen)》（`ai-engineering-chip-huyen`）
- **作者 / 来源**：O'Reilly · Chip Huyen · 分类：AI Engineering
- **核心论点**：全面阐述大模型应用工程体系：模型评测基准、Prompt 与 Context 工程、RAG vs 长上下文权衡、Agent 工具链与生产防幻觉护栏。
- **在本课落地应用**：支撑 M2 上下文去噪与 M5 评测完整验证流程：教独立开发者如何建立客观可复现的 Eval/DoD 体系，而非靠主观体感调优。

#### 《Design Patterns: Elements of Reusable Object-Oriented Software (GoF)》（`gof-design-patterns`）
- **作者 / 来源**：Addison-Wesley · GoF · 分类：AI Architecture
- **核心论点**：软件工程经典《设计模式》23 式：策略、适配器、观察者、工厂模式决定代码可维护性上限。
- **在本课落地应用**：配合 M2 Cursor 改写提示词：在改写指令中显式点名“使用 Adapter/Strategy 模式隔离第三方支付或模型 SDK”，AI 输出质量立竿见影。

#### 《Prompt Engineering for LLMs》（`prompt-engineering-llms`）
- **作者 / 来源**：O'Reilly · John Berryman & Albert Ziegler · 分类：LLM & NLP
- **核心论点**：由 GitHub Copilot 核心团队工程师撰写！深入揭示代码补全模型背后的上下文窗口组装、Token 预算分配与高质量 Prompt 架构。
- **在本课落地应用**：直接解释 Cursor `@Files`、`.mdc` 上下文优先级排序与代码提示词工程的底层工作原理。

#### 《Designing Large Language Model Applications》（`designing-llm-apps`）
- **作者 / 来源**：O'Reilly (2023) · 分类：LLM & NLP
- **核心论点**：短小精悍的 LLM 产品设计手册：剖析 UX 流式交互、幻觉缓释界面与 Prompt 版本管理策略。
- **在本课落地应用**：为产品经理在 M1/M3 设计 AI 功能交互（流式骨架、重试与来源引用）提供现成交互原型参考。

#### 《Hands-On Large Language Models: Language Understanding and Generation》（`hands-on-llms`）
- **作者 / 来源**：O'Reilly · Jay Alammar & Maarten Grootendorst · 分类：LLM & NLP
- **核心论点**：全书配图极佳！可视化讲透 Transformer 注意力、语义检索 Embedding、重排序 Rerank 与微调机制。
- **在本课落地应用**：用于 M2/M4 教学剖析：为什么传统切片 RAG 在强依赖代码库失效，而全量注意力+AST 索引更可靠。

#### 《Build a Large Language Model (From Scratch)》（`build-llm-from-scratch`）
- **作者 / 来源**：Manning · Sebastian Raschka · 分类：LLM & NLP
- **核心论点**：手把手从零用 PyTorch 实现 Tokenizer、因果注意力、预训练与指令微调。
- **在本课落地应用**：帮助想进阶理解 KV Cache（Context Caching 省钱原理）与 Token 计费根本原理的学员补全认知拼图。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m2-concept-team-kb-templates" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### 仓库上下文降噪基线（.cursorignore）（`kb-m2-cursorignore-baseline` · 工程规范库 / starter-rule）
- **核心摘要**：屏蔽构建产物、覆盖率报告、大体积快照与敏感环境文件，避免索引被垃圾文本稀释或意外带出本地配置。
- **何时启用**：新建或接手任意旧仓库后前 5 分钟内优先配置。
- **防踩雷提示**：.cursorignore 仅减少检索索引噪音，不能替代 Git 密钥防线与服务端权限隔离。

```markdown
node_modules/
dist/
build/
coverage/
.env
.env.*
!.env.example
*.log
*.sqlite
```

#### 待验证假设：长任务每 12~15 轮或约 60% 上下文主动执行 ACC 摘要重开（`kb-m8-hypothesis-acc-threshold` · 工程规范库 / hypothesis）
- **核心摘要**：在会话出现明显复读或忘掉初期边界之前，主动做结构化摘要并切换新会话继续执行，观察是否能降低后半程返工率。
- **何时启用**：作为长任务人工节奏提示试行，切勿当成所有模型通用的硬性数字。
- **防踩雷提示**：不同模型与工具链窗口表现差异很大（待核验），不能把 12 轮/60% 写成死板的自动化强杀开关。

```markdown
## ACC 会话交接摘要（实验用）
- 当前目标与已完成切片: ...
- 不可破坏的契约/接口: ...
- 接下来唯一要修改的文件与验收命令: ...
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


:::concept{id="m2-concept-source-kb" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m2/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **Building Effective AI Coding Agents for the Terminal: Scaffolding, Harness & Context Engineering (arXiv:2603.05344)**（paper/oa）：`m2/papers/paper-opendev-terminal-agents.pdf` · https://arxiv.org/abs/2603.05344
- **Graph Retrieval-Augmented Generation: A Survey (arXiv:2408.08921)**（paper/oa）：`m2/papers/paper-graph-rag-survey.pdf` · https://arxiv.org/abs/2408.08921
- **OpenAI Prompt Engineering Guide**（official/official）：`m2/official/res-openai-prompt-guide.md` · https://platform.openai.com/docs/guides/prompt-engineering
- **Anthropic Claude Cookbooks**（repo/repo）：`m2/repos/anthropics_claude-cookbooks.md` · https://github.com/anthropics/claude-cookbooks
- **DavidDingXu/learn-ai-coding**（repo/repo）：`m2/repos/DavidDingXu_learn-ai-coding.md` · https://github.com/DavidDingXu/learn-ai-coding
- **Cursor Official Documentation**（official/official）：`m1/official/res-cursor-docs.md` · https://docs.cursor.com/


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

