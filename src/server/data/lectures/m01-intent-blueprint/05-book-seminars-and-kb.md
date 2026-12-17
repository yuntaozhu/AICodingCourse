---
moduleId: m1
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m1-concept-book-seminars" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《Beyond Vibe Coding: From Coder to AI-Era Developer》（`beyond-vibe-coding`）
- **作者 / 来源**：Addy Osmani · O'Reilly · 分类：AI Engineering
- **核心论点**：提出著名的「70% 困境」与「退两步循环」：AI 能秒速完成前 70% 样板工程，但后 30%（边界、安全、并发、集成）在无理解下盲修会陷入越修越坏。揭示「知识悖论」与 Bootstrapper vs Iterator 双模式，主张以 Context Engineering (CHOP) 与总编（Editor-in-Chief）思维驾驭 AI。
- **在本课落地应用**：作为 M1 P10 核心理论升级与 M7 架构演进准则：明确原型验证期 (Bootstrapper) 与生产演进期 (Iterator) 边界，用 Plan + .mdc + DoD 跨越最后 30% 深水区。

#### 《AI Engineering: Building Applications with Foundation Models (Chip Huyen)》（`ai-engineering-chip-huyen`）
- **作者 / 来源**：O'Reilly · Chip Huyen · 分类：AI Engineering
- **核心论点**：全面阐述大模型应用工程体系：模型评测基准、Prompt 与 Context 工程、RAG vs 长上下文权衡、Agent 工具链与生产防幻觉护栏。
- **在本课落地应用**：支撑 M2 上下文去噪与 M5 评测完整验证流程：教独立开发者如何建立客观可复现的 Eval/DoD 体系，而非靠主观体感调优。

#### 《Generative AI Design Patterns》（`generative-ai-design-patterns`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：归档生成式 AI 领域的 30+ 经典工程设计模式：结构化输出、Context Caching、流式反馈、多模态路由与可信降级。
- **在本课落地应用**：提炼为 Cursor `.cursor/rules` 的架构模式清单，帮助开发者为 Express `/api/*` 与前端流式交互选择标准解。

#### 《Prompt Engineering for LLMs》（`prompt-engineering-llms`）
- **作者 / 来源**：O'Reilly · John Berryman & Albert Ziegler · 分类：LLM & NLP
- **核心论点**：由 GitHub Copilot 核心团队工程师撰写！深入揭示代码补全模型背后的上下文窗口组装、Token 预算分配与高质量 Prompt 架构。
- **在本课落地应用**：直接解释 Cursor `@Files`、`.mdc` 上下文优先级排序与代码提示词工程的底层工作原理。

#### 《Designing Large Language Model Applications》（`designing-llm-apps`）
- **作者 / 来源**：O'Reilly (2023) · 分类：LLM & NLP
- **核心论点**：短小精悍的 LLM 产品设计手册：剖析 UX 流式交互、幻觉缓释界面与 Prompt 版本管理策略。
- **在本课落地应用**：为产品经理在 M1/M3 设计 AI 功能交互（流式骨架、重试与来源引用）提供现成交互原型参考。

#### 《Prompt Engineering Guide (DAIR.AI Compendium)》（`prompt-engineering-guide-vn`）
- **作者 / 来源**：Community Edition · 分类：LLM & NLP
- **核心论点**：汇编 CoT 思维链、Few-Shot、ReAct、Tree-of-Thoughts 与防提示词注入的完整技巧大全。
- **在本课落地应用**：用于 M1 Plan Mode 提示词四要素与 ReAct 调试推理链教学参考。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m1-concept-team-kb-templates" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### Plan → Agent 四段式需求蓝图模板（`kb-m1-plan-blueprint` · 工程规范库 / template）
- **核心摘要**：用 Context（最小输入）/ Intent（可观察行为）/ Guardrails（禁改边界）/ DoD（验收命令）取代“帮我做个功能”式一句话指令。
- **何时启用**：在进入 Agent 改写多文件代码前，先用 Plan Mode 核对一致设计与范围。
- **防踩雷提示**：不要一次把十个无关需求塞入同一张蓝图，单张蓝图只覆盖一个垂直切片。

```markdown
## Context
- 目标入口: @src/...
- 禁止修改: 鉴权中间件 / 数据库迁移 / 已锁定对外 API 签名
## Intent
- 输入与触发: ...
- 可观察结果: ...
## DoD Verification
- 运行 npx tsc --noEmit && npm run lint 与核心边界测试
```
::::

::::slot{type="extension" audience="eng"}
**双线知识库隔离守则**：开发规范库（`teamKnowledgeBase`）服务本地 IDE 编写与审查，运行时知识库（`runtimeKnowledgeBase`）服务线上 Agent 检索与权限控制，二者检索源与导出产物必须严格分离。
::::
:::


:::concept{id="m1-concept-source-kb" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m1/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **Let's Verify Step by Step (arXiv:2305.20050)**（paper/oa）：`m1/papers/paper-lets-verify-step-by-step.pdf` · https://arxiv.org/abs/2305.20050
- **Evaluating LLMs Trained on Code (HumanEval)**（paper/oa）：`m1/papers/paper-codex-humaneval.pdf` · https://arxiv.org/abs/2107.03374
- **Anthropic Prompt Engineering Overview**（official/official）：`m1/official/res-anthropic-prompt-eng.md` · https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview
- **Cursor Official Documentation**（official/official）：`m1/official/res-cursor-docs.md` · https://docs.cursor.com/
- **datawhalechina/easy-vibe**（repo/repo）：`m1/repos/datawhalechina_easy-vibe.md` · https://github.com/datawhalechina/easy-vibe
- **Google Prompt Engineering Whitepaper PDF v4**（paper/oa）：`m10/papers/paper-google-kaggle-prompt-pdf.pdf` · https://www.kaggle.com/whitepaper-prompt-engineering


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

