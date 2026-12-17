---
moduleId: m12
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m12-concept-book-seminars" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《Building Applications with AI Agents: Designing and Implementing Multiagent Systems》（`building-apps-ai-agents`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：系统梳理多 Agent 编排拓扑（顺序、路由、监督者、辩论）、状态共享契约与工具沙盒隔离原则。
- **在本课落地应用**：与 M4 Agent Teams“Contract-First 契约先行 + Worktree 隔离”教学页深度核对一致，给出生产级多智能体设计范式。

#### 《Hands-On Large Language Models: Language Understanding and Generation》（`hands-on-llms`）
- **作者 / 来源**：O'Reilly · Jay Alammar & Maarten Grootendorst · 分类：LLM & NLP
- **核心论点**：全书配图极佳！可视化讲透 Transformer 注意力、语义检索 Embedding、重排序 Rerank 与微调机制。
- **在本课落地应用**：用于 M2/M4 教学剖析：为什么传统切片 RAG 在强依赖代码库失效，而全量注意力+AST 索引更可靠。

#### 《Database Internals: Deep Dive into Distributed Data Systems》（`database-internals`）
- **作者 / 来源**：O'Reilly · Alex Petrov · 分类：Data Science
- **核心论点**：深入理解 B-Tree/LSM 存储引擎、事务隔离级别与分布式一致性原理。
- **在本课落地应用**：帮助 Cursor 开发者在设计 Postgres/Supabase 索引、幂等表与并发扣款事务时写出不踩坑的 Spec。

#### 《Let's Verify Step by Step (arXiv:2305.20050)》（`paper-lets-verify-step-by-step`）
- **作者 / 来源**：OpenAI · Process Supervision · 分类：Papers & Lectures
- **核心论点**：证明过程监督 (Process Supervision / PRM) 显著优于仅看最终结果的奖励 (ORM)，每一步推理校验能大幅降低幻觉蔓延。
- **在本课落地应用**：直接解释为何 Cursor 要用「Plan 分步剖析 ➔ 逐文件小步验证 ➔ 原子 Git Commit」，而非一口气让 AI 写完 20 个文件。

#### 《Graph Retrieval-Augmented Generation: A Survey (arXiv:2408.08921)》（`paper-graph-rag-survey`）
- **作者 / 来源**：arXiv:2408.08921 · GraphRAG · 分类：Papers & Lectures
- **核心论点**：全面综述如何利用知识图谱保留跨实体的结构化关系，弥补纯向量分块检索丢失全局依赖的短板。
- **在本课落地应用**：深化 M2 上下文课程：解释为何代码库依赖图 / AST 索引 + 全量上下文远胜普通文本切片 RAG。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m12-concept-team-kb-templates" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### 运行时 KB 硬红线：ACL 检索前过滤（Pre-filter）与版本淘汰契约（`kb-m12-acl-prefilter-contract` · 运行时领域工坊）
- **核心摘要**：租户、角色权限与文档状态（active/deprecated）必须在向量或 BM25 查询条件中强过滤，严禁把越权或过期原文送入 LLM 上下文。
- **启用场景**：实现企业知识库、医疗合规系统、校园内部会议系统检索路由时强制执行。
- **禁区警示**：先召回全库 Top-K，再在 System Prompt 里口头要求模型“不要泄露机密”属于严重越权漏洞。
- **验收门禁**：跨租户探针命中率 = 0%。Tombstone 废弃文档召回率 = 0%。

```markdown
const authorized = chunks.filter(
  (c) =>
    c.tenantId === session.tenantId &&
    c.allowedRoles.includes(session.role) &&
    c.status === "active"
);
```

#### 混合检索（BM25 + 语义 + Wiki 路由）与 Citation Grounding 溯源协议（`kb-m12-hybrid-citation-grounding` · 运行时领域工坊）
- **核心摘要**：结合精确词法检索与语义召回（结构化知识优先走 Wiki 目录页），要求每条结论绑定不可篡改的 docId、version、section 引用锚点。
- **启用场景**：纯向量切分导致公式/编号/专有名词召回丢失或模型脱离原文编造引用时。
- **禁区警示**：把长篇数学推导或合同条款按固定 500 字符硬切断，导致条件与结论分离。
- **验收门禁**：Recall@3 >= 0.85。Citation Grounding 锚点可回查准确率 >= 0.90。

```markdown
interface GroundedClaim {
  claim: string;
  citations: Array<{ docId: string; version: string; section: string; excerpt: string }>;
  grounded: boolean; // 无足够证据时必须返回 false 并拒答
}
```

#### M13-Eng 双层 Eval 报告模板（KB 检索指标 + Agent 端到端轨迹评测）（`kb-m13-eng-dual-eval-suite` · 运行时领域工坊）
- **核心摘要**：拆开评估检索侧（Recall@K、ACL 零越权、过期版本零召回）与 Agent 端到端侧（工具调用准确率、步数/预算熔断、忠实度与延迟）。
- **启用场景**：提交 M13-Eng 工程版 Capstone 或发布 Agent 版本更新前。
- **禁区警示**：不能只测 3 条正向提问就宣称 Agent 可靠。必须包含越权探测、过期文档与故障工具测试集。
- **验收门禁**：ACL 越权 0% ｜ 过期版本召回 0% ｜ Recall@3 >= 0.85 ｜ 步数预算熔断 100% 触发。

```markdown
## M13-Eng 客观验收基线
- ACL 越权漏出率: 0%（含跨租户与低权限角色探针）
- 过期版本误召回率: 0%（Tombstone 淘汰生效）
- 检索 Recall@3: >= 0.85 | 引用锚点准确率: >= 0.90
- Agent 步数与费用熔断测试: 100% 触发可控终止
```

#### 个人 AI 教练运行时契约：论文 KPI 溯源 + 物理 Sanity 前置门禁（`kb-m12-ai-coach-paper-rag` · 运行时领域工坊）
- **核心摘要**：AI 教练绝不直接对未校验的视频坐标或像素指标自由发挥。必须先通过确定性物理/Schema 门禁，再检索已授权的运动科学论文条款生成带引用的训练复盘，并按 athleteTenantId 严格隔离私有训练视频。
- **启用场景**：设计或上线任何读取个人训练数据并给出改进处方的 AI 教练应用时。
- **禁区警示**：严禁绕过物理上界断言读取旧版 <BLOB> / 像素速率报告，也不得把个人业余分析包装成医疗或职业执教诊断。
- **验收门禁**：coach-sanity-eval-v1 零跨学员视频泄露（0%）｜已废弃 <BLOB> 流程 0 召回 ｜ 物理超速切片触发拒答。

```markdown
## AI 教练运行时 3 道硬闸门
1. Pre-filter ACL: athleteTenantId + active (屏蔽 deprecated <BLOB>/像素报告)
2. Deterministic Sanity Gate: BLOB == 0 且 maxSpeed <= 9.0 m/s 才允许触发 LLM 解说
3. Citation + Disclaimer: 建议必须附论文依据 [Buote et al., 2016]，声明不替代专业教练/医学诊断
```
::::

::::slot{type="extension" audience="eng"}
**双线知识库隔离守则**：开发规范库（`teamKnowledgeBase`）服务本地 IDE 编写与审查，运行时知识库（`runtimeKnowledgeBase`）服务线上 Agent 检索与权限控制，二者检索源与导出产物必须严格分离。
::::
:::


:::concept{id="m12-concept-source-kb" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m12/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **Haystack Official Tutorials（RAG Pipeline & Evaluation）**（official/official）：`m12/official/res-haystack-tutorials.md` · https://haystack.deepset.ai/tutorials
- **Ragas（RAG Assessment Framework）**（official/official）：`m12/official/res-ragas.md` · https://docs.ragas.io/
- **langchain-ai/rag-from-scratch**（repo/repo）：`m12/repos/langchain-ai_rag-from-scratch.md` · https://github.com/langchain-ai/rag-from-scratch
- **Decoding AI: LLM Wiki Workshop**（repo/repo）：`m12/repos/decodingai-magazine_llm-wiki-workshop.md` · https://github.com/decodingai-magazine/llm-wiki-workshop
- **Let's Verify Step by Step (arXiv:2305.20050)**（paper/oa）：`m1/papers/paper-lets-verify-step-by-step.pdf` · https://arxiv.org/abs/2305.20050
- **Graph Retrieval-Augmented Generation: A Survey (arXiv:2408.08921)**（paper/oa）：`m2/papers/paper-graph-rag-survey.pdf` · https://arxiv.org/abs/2408.08921


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

