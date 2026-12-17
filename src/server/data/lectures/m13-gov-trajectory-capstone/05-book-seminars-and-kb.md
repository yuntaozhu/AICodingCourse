---
moduleId: m13-gov
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m13-gov-concept-book-seminars" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (arXiv:2306.05685)》（`paper-llm-as-a-judge`）
- **作者 / 来源**：LMSYS · LLM-as-a-Judge · 分类：Papers & Lectures
- **核心论点**：揭示以模型充当裁判的三大偏差（位置偏差、冗长偏好、自我确认偏好）及高核对一致评估实践。
- **在本课落地应用**：直接指导 M6 Bugbot 与 M5 独立 Reviewer 设计：必须开启干净新上下文审 Diff，并引入确定性静态规则破除模型偏见。

#### 《Code Comprehension then Auditing for Unsupervised LLM Evaluation (arXiv:2410.03131)》（`paper-code-comprehension-auditing`）
- **作者 / 来源**：arXiv:2410.03131 · 分类：Papers & Lectures
- **核心论点**：提出「先深度理解代码语义拓扑，再执行系统性安全与逻辑审计」的两阶段代码审计评估框架。
- **在本课落地应用**：可直接升级 M6 Lab 04 Bugbot 审查流：要求审查提示词先输出意图摘要，再逐条对照规则做漏洞审计。

#### 《Sleeper Agents: Training Deceptive LLMs that Persist Through Safety Training (arXiv:2401.05566)》（`paper-sleeper-agents`）
- **作者 / 来源**：Anthropic · Safety · 分类：Papers & Lectures
- **核心论点**：证明条件触发的后门代码生成难以靠常规对话核对一致消除，必须依赖确定性静态扫描、沙盒测试与强制代码审计。
- **在本课落地应用**：增强 M6 Bugbot 安全警示案例：绝不可盲信模型生成代码的“表面礼貌合规”，必须走确定性安全门禁。

#### 《Good Practice Guide for Code Development in AI Solutions in Health》（`iasalut-ai-code-good-practice`）
- **作者 / 来源**：TIC Salut Social · Programa Salut/IA · 分类：AI Engineering
- **核心论点**：面向医疗临床等高风险 AI 系统的工程规范指南：涵盖多语言选型（Python/R/Java/C++）、命名秩序与 SOLID 原则、定量静态复杂度指标（圈复杂度 Cyclomatic + Halstead 复杂度）、五层测试金字塔（单元 → 实现集成 → 系统 → 验收 → 回归）以及 ISO / MDR / EU AI Act 可审计合规标准。
- **在本课落地应用**：融入 M5 P67b 高合规验证体系：指导独立开发者在金融、医疗、支付等关键业务中用圈复杂度阈值与五层测试金字塔守住生产稳定性。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m13-gov-concept-team-kb-templates" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### Agent 产品蓝图双文档：Data PRD + Prompt PRD + HITL 对照表（`kb-m11-agent-prd-blueprint` · 运行时领域工坊）
- **核心摘要**：先用 Workflow vs Agent 决策树排除过度设计，再通过 Data PRD 锁定隐私与失效代价、Prompt PRD 锁定工具预算与人工升级条件。
- **启用场景**：开发或评审任何多步骤 AI 应用（会议助手、医疗 GEO、数学建模 Wiki、客服代理）之前。
- **禁区警示**：能用确定性脚本与表单解决的流程，不要强行做成自主多轮 Agent。
- **验收门禁**：Data PRD 必须显式标注 PII 分级与权限隔离键。写操作工具挂 humanApprovalGate。

```markdown
## 1. Data PRD
- 数据源与敏感级别: [public | internal | restricted-PII]
- 权限隔离键: tenantId + roleScope（检索前强过滤）
## 2. Prompt PRD & HITL
- 工具白名单预算: <= 4 个（写操作必须挂 humanApprovalGate）
- 拒答与升级条件: 检索置信度 < 0.65 或命中过期版本时中止生成并转交人工
```

#### M13-Gov 治理评审规范：预制轨迹风险识别与模拟边界声明（`kb-m13-gov-trajectory-rubric` · 运行时领域工坊）
- **核心摘要**：基于预制执行轨迹与 Golden 评测集检查四类典型隐患（越权调用、ACL 漏过滤、过期版本召回、无引用编造），产出可审签 HITL 对照表。
- **启用场景**：在 M13-Gov 完成无代码版 Capstone 上线前风险评审时。
- **禁区警示**：本验收基于预制轨迹与固定评测集进行模拟治理评审，不构成对生产运行系统的实测验证。
- **验收门禁**：预制轨迹四类隐患全部检出并配置对应 HITL 人工接管门禁。

```markdown
- [ ] 识别轨迹中的 KB 权限漏过滤与过期指南召回风险
- [ ] 在 Data PRD 补齐 tenantId / role / status 强制过滤契约
- [ ] 为不可逆写操作与低置信度输出配置 HITL 人工接管门禁
- [ ] 声明：模拟治理评审通过 ≠ 生产运行系统实测验证
```
::::

::::slot{type="extension" audience="eng"}
**双线知识库隔离守则**：开发规范库（`teamKnowledgeBase`）服务本地 IDE 编写与审查，运行时知识库（`runtimeKnowledgeBase`）服务线上 Agent 检索与权限控制，二者检索源与导出产物必须严格分离。
::::
:::


:::concept{id="m13gov-concept-source-kb" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m13-gov/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **Code Comprehension then Auditing for Unsupervised LLM Evaluation (arXiv:2410.03131)**（paper/oa）：`m13-gov/papers/paper-code-comprehension-auditing.pdf` · https://arxiv.org/abs/2410.03131
- **Sleeper Agents (local copy)**（paper/oa）：`m13-gov/papers/paper-sleeper-agents.pdf` · https://arxiv.org/abs/2401.05566
- **LLM-as-a-Judge (local copy)**（paper/oa）：`m13-gov/papers/paper-llm-as-a-judge.pdf` · https://arxiv.org/abs/2306.05685
- **Promptfoo Docs (Gov primary)**（official/official）：`m13-gov/official/extra-promptfoo-m13.md` · https://www.promptfoo.dev/docs/intro/
- **microsoft/ai-agents-for-beginners**（repo/repo）：`m13-gov/repos/microsoft_ai-agents-for-beginners.md` · https://github.com/microsoft/ai-agents-for-beginners
- **Good Practice Guide for Code Development in AI Solutions in Health**（paper/oa）：`m5/papers/iasalut-ai-code-good-practice.pdf` · https://iasalut.cat/wp-content/uploads/2023/05/Good-practice-guide-for-code-development-in-Artificial-Intelligence-solutions-in-health.pdf


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

