---
moduleId: m7
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m7-concept-book-seminars" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《Beyond Vibe Coding: From Coder to AI-Era Developer》（`beyond-vibe-coding`）
- **作者 / 来源**：Addy Osmani · O'Reilly · 分类：AI Engineering
- **核心论点**：提出著名的「70% 困境」与「退两步循环」：AI 能秒速完成前 70% 样板工程，但后 30%（边界、安全、并发、集成）在无理解下盲修会陷入越修越坏。揭示「知识悖论」与 Bootstrapper vs Iterator 双模式，主张以 Context Engineering (CHOP) 与总编（Editor-in-Chief）思维驾驭 AI。
- **在本课落地应用**：作为 M1 P10 核心理论升级与 M7 架构演进准则：明确原型验证期 (Bootstrapper) 与生产演进期 (Iterator) 边界，用 Plan + .mdc + DoD 跨越最后 30% 深水区。

#### 《AI-Powered Business Intelligence》（`ai-powered-bi`）
- **作者 / 来源**：O'Reilly · Tobias Zwingmann · 分类：AI Engineering
- **核心论点**：讲透如何把预测分析、KPI 看板与商业决策直接转化为产品级数据应用。
- **在本课落地应用**：为 M8 数据看板类 AI Studio 案例（案例槽位 B）提供业务指标剖析与产品变现灵感。

#### 《Designing Machine Learning Systems》（`designing-ml-systems`）
- **作者 / 来源**：O'Reilly · Chip Huyen · 分类：AI Architecture
- **核心论点**：从数据飞轮、线上漂移监控、持续评估到业务 ROI 核对一致的端到端系统设计经典。
- **在本课落地应用**：作为 M7「ROI 与架构大脑进化」核心参考，解释为何上线后的反馈完整验证流程远比初版代码更值钱。

#### 《Architecting Data and Machine Learning Platforms》（`architecting-data-ml-platforms`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：剖析现代云原生数据平台、工作流编排与成本可观测性的分层架构准则。
- **在本课落地应用**：用于 M3 全栈独立产品在从 MVP 演进到高并发 SaaS 时的架构分层指引。

#### 《Build a Large Language Model (From Scratch)》（`build-llm-from-scratch`）
- **作者 / 来源**：Manning · Sebastian Raschka · 分类：LLM & NLP
- **核心论点**：手把手从零用 PyTorch 实现 Tokenizer、因果注意力、预训练与指令微调。
- **在本课落地应用**：帮助想进阶理解 KV Cache（Context Caching 省钱原理）与 Token 计费根本原理的学员补全认知拼图。

#### 《Domain-Specific Small Language Models: Efficient AI for Local Deployment》（`domain-specific-slm`）
- **作者 / 来源**：Manning · 分类：LLM & NLP
- **核心论点**：讲解垂类小模型蒸馏、量化与本地低延迟推理，平衡推理成本与数据隐私。
- **在本课落地应用**：配合 M7 ROI 成本优化章节：何时调用大模型规划（Plan），何时切轻量模型或本地模型执行批量生成。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m7-concept-team-kb-templates" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### AI Coding 真实 ROI 度量周报模板（`kb-m7-roi-baseline-template` · 工程规范库 / template）
- **核心摘要**：使用平均验证耗时（MTTV）、首次评审通过率、7 天内缺陷返工率与资产归档数跟踪真实效率收益。
- **何时启用**：评估引入新规则、新工作流或新模型前后是否真的提升了交付确定性。
- **防踩雷提示**：不要拿单一周次的“生成总代码行数”作为团队推行成功的证明。

```markdown
- MTTV（改完到 CI 全绿中位耗时）: __ min
- 首次评审通过率: __%
- 7 天内回归/返工占比: __%
- 本周期归档团队知识库/规则数: __ 条
```

#### 已废弃：以“生成代码行数 / 补全采纳率”评估工程 ROI（`kb-m7-deprecated-loc-metric` · 工程规范库 / deprecated）
- **核心摘要**：代码行数与补全率越高往往意味着样板膨胀、评审拥堵和隐性技术债积累，无法反映真实交付质量。
- **何时启用**：仅作反例警示，严禁用于团队 KPI 或工具选型验收。
- **防踩雷提示**：仍在管理看板展示“本周 AI 帮你写了多少万行代码”作为唯一成绩单。

```markdown
# 已废弃做法（请停止）：
以 LoC（生成行数）和 Tab 采纳率作为唯一成效指标
# 请改用（kb-m7-roi-baseline-template）：
MTTV + 首次评审通过率 + 7 天缺陷返工率 + 复用资产数
```
::::

::::slot{type="extension" audience="eng"}
**双线知识库隔离守则**：开发规范库（`teamKnowledgeBase`）服务本地 IDE 编写与审查，运行时知识库（`runtimeKnowledgeBase`）服务线上 Agent 检索与权限控制，二者检索源与导出产物必须严格分离。
::::
:::


:::concept{id="m7-concept-source-kb" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m7/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **DORA / DevOps Research metrics overview**（official/official）：`m7/official/extra-dora-metrics.md` · https://dora.dev/research/
- **aicodingresearch/aicoding**（repo/repo）：`m7/repos/aicodingresearch_aicoding.md` · https://github.com/aicodingresearch/aicoding
- **pinchbench/skill**（repo/repo）：`m7/repos/pinchbench_skill.md` · https://github.com/pinchbench/skill
- **AI for scientific coding (2410.02156)**（paper/oa）：`m5/papers/paper-ai-coding-scientific-2410.pdf` · https://arxiv.org/abs/2410.02156
- **mdayan8/everything-about-loop-engineering**（repo/repo）：`m5/repos/mdayan8_everything-about-loop-engineering.md` · https://github.com/mdayan8/everything-about-loop-engineering
- **Beyond Vibe Coding: From Coder to AI-Era Developer**（book/commercial-book）：外链（不落全文） · https://beyond.addy.ie


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

