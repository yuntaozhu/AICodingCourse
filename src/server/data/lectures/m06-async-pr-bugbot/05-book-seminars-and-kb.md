---
moduleId: m6
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m6-concept-book-seminars" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《AI Engineering: Building Applications with Foundation Models (Chip Huyen)》（`ai-engineering-chip-huyen`）
- **作者 / 来源**：O'Reilly · Chip Huyen · 分类：AI Engineering
- **核心论点**：全面阐述大模型应用工程体系：模型评测基准、Prompt 与 Context 工程、RAG vs 长上下文权衡、Agent 工具链与生产防幻觉护栏。
- **在本课落地应用**：支撑 M2 上下文去噪与 M5 评测完整验证流程：教独立开发者如何建立客观可复现的 Eval/DoD 体系，而非靠主观体感调优。

#### 《AI Agents in Action》（`ai-agents-in-action`）
- **作者 / 来源**：Manning · 分类：AI Engineering
- **核心论点**：深入剖析自主智能体的记忆、规划、工具调用 (Tool Use)、多 Agent 协同模式与人机共驾回环。
- **在本课落地应用**：丰富 M4 MCP 工具协议与 M6 Cursor Background Agents 异步任务剖析的实战代码模板。

#### 《Building Applications with AI Agents: Designing and Implementing Multiagent Systems》（`building-apps-ai-agents`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：系统梳理多 Agent 编排拓扑（顺序、路由、监督者、辩论）、状态共享契约与工具沙盒隔离原则。
- **在本课落地应用**：与 M4 Agent Teams“Contract-First 契约先行 + Worktree 隔离”教学页深度核对一致，给出生产级多智能体设计范式。

#### 《Generative AI on Kubernetes: Operationalizing Large Language Models》（`genai-on-kubernetes`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：覆盖高并发 LLM 服务容器化、GPU 资源调度、推理网关限流与自托管私有部署方案。
- **在本课落地应用**：扩展 M3 部署选型对比：何时用 Vercel/Zeabur 零运维上线，何时切入自建容器集群。

#### 《Machine Learning Design Patterns》（`ml-design-patterns`）
- **作者 / 来源**：O'Reilly · Lakshmanan et al. · 分类：AI Architecture
- **核心论点**：总结特征表示、可复现训练、容错服务与持续校验等 30 种高频可复用工程模式。
- **在本课落地应用**：启发 M5 自动化测试模式：把“可重复性”和“防回归校验”写入 DoD 门禁规则。

#### 《Applied Natural Language Processing in the Enterprise》（`applied-nlp-enterprise`）
- **作者 / 来源**：O'Reilly · 分类：LLM & NLP
- **核心论点**：聚焦企业知识搜索、合规审计与多语言文本流水线在真实生产环境中的落地坑点。
- **在本课落地应用**：支撑 M4 私有企业文档接入与 M6 合规扫描规则编写。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m6-concept-team-kb-templates" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### Issue-to-PR 异步派发与上下文隔离审查约定（`kb-m6-async-pr-convention` · 工程规范库 / team-convention）
- **核心摘要**：生成会话不得兼任唯一评审者。高危路径（鉴权/支付/SQL/CI/密钥）必须人类最终签署。三层密钥防线缺一不可。
- **何时启用**：配置后台异步 Agent、CLI 批量任务或 Bugbot PR 审查规则时遵循。
- **防踩雷提示**：直接给后台 Agent 开启无审查自动合入 main 分支权限。

```markdown
1. 生成会话与评审上下文强制隔离（Fresh Context / Bugbot Diff）
2. AI 评审意见按「真实高危 / 建议优化 / 误报驳回」分类处置
3. 鉴权、支付、Schema、CI 改动强制要求人类 Owner 终审合并
```

#### F-04：盲采 AI 评审误报引入并发超卖案例（`kb-m6-failure-bugbot-false-positive` · 工程规范库 / failure-case）
- **核心摘要**：AI 评审建议将同步原子操作改写为并发异步流程以“优化性能”，开发者未做并发核验直接采纳导致竞态超卖。
- **何时启用**：用于训练评审者辨别“看似优雅却破坏业务不变量”的 AI 建议。
- **防踩雷提示**：禁止把自动评审的一键采纳按钮当作无脑批处理。

```markdown
# 审查时向 AI 追问：
"该改动是否破坏原有的事务原子性/幂等保证？请列出可能出现的并发竞态条件，而不是只给优化建议。"
```
::::

::::slot{type="extension" audience="eng"}
**双线知识库隔离守则**：开发规范库（`teamKnowledgeBase`）服务本地 IDE 编写与审查，运行时知识库（`runtimeKnowledgeBase`）服务线上 Agent 检索与权限控制，二者检索源与导出产物必须严格分离。
::::
:::


:::concept{id="m6-concept-source-kb" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m6/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (arXiv:2306.05685)**（paper/oa）：`m6/papers/paper-llm-as-a-judge.pdf` · https://arxiv.org/abs/2306.05685
- **Sleeper Agents: Training Deceptive LLMs that Persist Through Safety Training (arXiv:2401.05566)**（paper/oa）：`m6/papers/paper-sleeper-agents.pdf` · https://arxiv.org/abs/2401.05566
- **Terry-Mao/AICodingFlow**（repo/repo）：`m6/repos/Terry-Mao_AICodingFlow.md` · https://github.com/Terry-Mao/AICodingFlow
- **7 Habits of Highly Effective AI Coding**（paper/oa）：`m5/papers/sonarsource-7-habits-ai-coding.pdf` · https://www.sonarsource.com/7-habits-of-highly-effective-ai-coding-ebook.pdf
- **DORA / DevOps Research metrics overview**（official/official）：`m7/official/extra-dora-metrics.md` · https://dora.dev/research/
- **GitHub Actions OIDC**（official/official）：`m13-eng/official/extra-github-actions-oidc.md` · https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

