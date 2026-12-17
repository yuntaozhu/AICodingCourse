---
moduleId: m13-eng
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m13-eng-concept-book-seminars" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《AI Engineering: Building Applications with Foundation Models (Chip Huyen)》（`ai-engineering-chip-huyen`）
- **作者 / 来源**：O'Reilly · Chip Huyen · 分类：AI Engineering
- **核心论点**：全面阐述大模型应用工程体系：模型评测基准、Prompt 与 Context 工程、RAG vs 长上下文权衡、Agent 工具链与生产防幻觉护栏。
- **在本课落地应用**：支撑 M2 上下文去噪与 M5 评测完整验证流程：教独立开发者如何建立客观可复现的 Eval/DoD 体系，而非靠主观体感调优。

#### 《Building Generative AI Services with FastAPI》（`building-genai-fastapi`）
- **作者 / 来源**：O'Reilly · 分类：LLMOps & MLOps
- **核心论点**：详述如何用异步 API 框架打造流式 SSE、并发限流、工具调用与安全隔离的 AI 后端服务。
- **在本课落地应用**：可直接对照升级 M3 后端架构与本项目的 Express/FastAPI `/api/*` 服务端代理规范。

#### 《Database Internals: Deep Dive into Distributed Data Systems》（`database-internals`）
- **作者 / 来源**：O'Reilly · Alex Petrov · 分类：Data Science
- **核心论点**：深入理解 B-Tree/LSM 存储引擎、事务隔离级别与分布式一致性原理。
- **在本课落地应用**：帮助 Cursor 开发者在设计 Postgres/Supabase 索引、幂等表与并发扣款事务时写出不踩坑的 Spec。

#### 《Building Effective AI Coding Agents for the Terminal: Scaffolding, Harness & Context Engineering (arXiv:2603.05344)》（`paper-opendev-terminal-agents`）
- **作者 / 来源**：Nghi D. Q. Bui · arXiv:2603.05344 (2026) · 分类：Papers & Lectures
- **核心论点**：提出终端编码 Agent 四层架构（Scaffolding / Harness / Context Engineering / Persistence）：指出工具输出占 70–80% 上下文，靠 5 阶自适应压缩 (ACC: 70%/80%/85%/90%/99%) 降峰值 54%。用 Schema Gating、Thinking/Action 解耦、惰性 MCP 发现 (40%→<5%) 与 role:user 事件级系统提醒消除长程衰减。
- **在本课落地应用**：作为 M2 上下文压力管理、M4 惰性 MCP/Plan 隔离、M5 3-Nudge 错误自愈、M6 CLI 沙盒安全与 Lab 06 推演沙盘的核心工程蓝本。

#### 《7 Habits of Highly Effective AI Coding》（`sonarsource-7-habits-ai-coding`）
- **作者 / 来源**：Sonar (SonarSource) eBook · 分类：AI Engineering
- **核心论点**：直面 AI 编码“工程生产力悖论”（代码产量暴增但 Review 与调试堵死），提出七大铁律：人类对每行代码负全责（git blame 不会指向 AI）、过度文档化上下文、保持低认知复杂度、严禁残留无用死代码（No Stray Code）、对 AI 代码执行比手写更严的 SAST 全量扫描、强制单测且严防 AI Test Reward Hacking、人工 Review 聚焦架构与业务逻辑。
- **在本课落地应用**：升级 M5 P67b 代码质量双塔与 M6 Lab 04 Bugbot 检测规则：将「清扫 Stray Code」与「识别弱断言/测试作弊 Reward Hacking」直接编码进 DoD 与静态审查台。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m13-eng-concept-team-kb-templates" requiresPriorHookId="m13-eng-hook-avalanche"}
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


:::concept{id="m13eng-concept-source-kb" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m13-eng/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **GitHub Actions OIDC**（official/official）：`m13-eng/official/extra-github-actions-oidc.md` · https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect
- **Anthropic Building effective agents (local copy)**（official/official）：`m13-eng/official/official-anthropic-building-effective-agents.md` · https://www.anthropic.com/engineering/building-effective-agents
- **Decoding AI: Building a Coding Agent from Scratch**（repo/repo）：`m13-eng/repos/decodingai-magazine_building-a-coding-agent-from-scratch-course.md` · https://github.com/decodingai-magazine/building-a-coding-agent-from-scratch-course
- **walkinglabs/learn-harness-engineering**（repo/repo）：`m13-eng/repos/walkinglabs_learn-harness-engineering.md` · https://github.com/walkinglabs/learn-harness-engineering
- **Building Effective AI Coding Agents for the Terminal: Scaffolding, Harness & Context Engineering (arXiv:2603.05344)**（paper/oa）：`m2/papers/paper-opendev-terminal-agents.pdf` · https://arxiv.org/abs/2603.05344
- **7 Habits of Highly Effective AI Coding**（paper/oa）：`m5/papers/sonarsource-7-habits-ai-coding.pdf` · https://www.sonarsource.com/7-habits-of-highly-effective-ai-coding-ebook.pdf


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

