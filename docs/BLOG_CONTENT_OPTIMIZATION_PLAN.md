# 专栏文章整体优化开发计划

基于对仓库现有 **44 篇** 专栏文章（[blogPosts.ts](file:///g:/antiproject/AICodingCourse/src/data/blogPosts.ts) 与 `src/data/blogSeedFromResource/*.ts`）的自动化体检，整理本轮「内容质量、视觉图解、证据归档与表达规范」整体优化开发计划。

---

## 一、全库现状体检（实测基线）

| 检查维度 | 当前覆盖情况 | 主要问题与优化空间 |
| :--- | :--- | :--- |
| **文章总数与 SEO/GEO 门禁** | 44 篇中 42 篇通过 `auditBlogSeoAndGeo` | 2 篇未过（含内部草稿 `internal-draft-sandbox-cost-benchmark`） |
| **中文表达规范（`lint_zh_style.py`）** | 38 个文件共检出 **20 处 `ERROR`** | 集中在 9 个早期文件（误用互联网黑话与感叹词，如 `对齐`、`迭代`、`重构`、`赋能`、`链路`、`天花板`、`扎实`） |
| **图文与 SVG 概念图** | 仅 **5 / 44 篇** 含配图或 SVG | 39 篇文章纯文字呈现，复杂架构与状态流转缺少直观图示 |
| **可探索交互原语** | 仅 **8 / 44 篇** 接入 `explorable-*` / `depth-lens` | 36 篇文章缺少交互因果图或三层深度切换 |
| **本地证据归档（`/assets/docs/`）** | 仅 **5 / 44 篇** 带本地 HTML 归档 | 39 篇仅依赖外链或无本地归档，存在外链失效风险 |
| **篇幅与工程深度** | **17 篇** 正文不足 3,000 字 | 早期短评与单点笔记缺少「故障对照 + 课程实操 + 自检清单」 |

---

## 二、四阶段优化开发计划

### Phase A：全库中文表达规范清零（第 1 周）

**目标**：让全专栏源码通过 `lint_zh_style.py` 零 `ERROR` 门禁，统一为 `CodingEverything课程主讲人` 第一人称克制、准确的工程表达。

| 批次 | 涉及文件 | 具体改造 |
| :--- | :--- | :--- |
| A1 | `agent-skills-eval-baseline-length.ts`、`ai-coding-tools-workflows-2027.ts`、`choose-right-llm-for-ai-agent.ts` | 定点替换禁用黑话（如 `对齐`、`迭代`），把时间线摘录理顺为直接判断句 |
| A2 | `consulting-grade-ai-kb.ts`、`enterprise-knowledge-layer-operating-structure.ts`、`green-ci-weak-agent-maintainability.ts` | 清理泛化用词（如 `扎实`、`赋能`、`重构`、`天花板`），改用具体动词 |
| A3 | `harness-engineering-production-agents.ts`、`ontology-intro-for-agents.ts`、`blogPosts.ts` | 清理残留黑话并核查历史搬运措辞 |

**验收标准**：`python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py src/data/blogSeedFromResource/ src/data/blogPosts.ts` 输出 `0 ERROR(s)`。

---

### Phase B：17 篇短文深度扩容与主题串联（第 2–3 周）

**目标**：消除「只有观点、缺少做法」的短笔记感，按专题将 17 篇不足 3,000 字的文章补足为可直接落地的参考文。

| 专题分组 | 代表文章（`slug`） | 扩容重点 |
| :--- | :--- | :--- |
| **1. 上下文与记忆治理** | `agent-memory-write-gate-supersede-expire`、`long-run-context-offload-compaction-middleware`、`mcp-tool-descriptions-context-tax-lazy-load` | 补充具体 Token/延迟对比表、错误示范 vs 正确 Schema，并双向关联新发布的记忆系统与上下文工程长文 |
| **2. 工程门禁与代码评审** | `pr-review-agent-precision-first-own-history`、`green-ci-weak-for-agent-maintainability-patches`、`ci-gates-over-agents-md-completion-evidence`、`agents-md-rules-vs-shared-knowledge-memory` | 补充真实 PR 审稿误报案例、可落地的 CI 检查项清单与课程 M4/M6 实操映射 |
| **3. 知识库与入门方法** | `geo-private-kb-acl-tombstone-qa`、`coding-everything-control-plane-for-non-tech`、`how-to-turn-an-idea-into-spec-before-asking-ai`、`from-idea-to-instructor-verified-project-workflow` | 补充新手可直接照抄的 `SPEC.md` 模板、排查清单与项目案例对比 |

**验收标准**：核心公开文章正文均达到 3,000+ 字（结构完整：核心结论 → 故障对照 → 实操做法 → 课程关联与自检清单）。

---

### Phase C：SVG 架构图解与可探索交互扩展（第 4–5 周）

**目标**：把核心架构长文的配图与交互原语覆盖率从 5 篇提升至 20 篇以上，保持 4 个零依赖原语冻结原则。

| 优先文章（`slug`） | 新增 SVG 图解（`public/assets/blog/`） | 接入交互原语 |
| :--- | :--- | :--- |
| `why-ai-coding-stalls-at-70-percent` | 「70% 断点成因与四道工程门禁」架构图 | `depth-lens`（公理/机制/证据） |
| `harness-engineering-nextjs-nestjs-repo-practice` | 「Next.js + NestJS 前后端契约与门禁流转」SVG | `explorable-causal` |
| `choose-right-llm-for-ai-agent-8-steps` | 「八步模型选型决策树与成本路由」SVG | `depth-lens` |
| `from-rag-to-oag-ontology-discipline` | 「RAG 向量召回 vs OAG 本体约束」对比图 | `explorable-causal` |
| `legal-rag-that-can-say-i-dont-know` | 「法律文档引用校验与拒答边界」流程图 | `explorable-causal` |
| `harness-engineering-reliable-self-evolving-agents` | 「Harness 测试、反馈与自修复边界」SVG | `depth-lens` |

**验收标准**：所有新增 SVG 遵循简洁现代配色、中文标注清晰、无外部资源引用；`tests/blogExplorableLab.test.ts` 全绿，`.md` 镜像与 SSR HTML 自动附带静态快照。

---

### Phase D：本地证据归档与概念词库联动（第 6 周）

**目标**：解决 39 篇文章缺少本地证据归档的问题，强化「作者在场 · 证据链」与 `/concepts/:slug`、`/packs` 的站内互联。

1. **本地证据归档（`public/assets/docs/*.html`）**：为引用外部论文、官方文档与权威工程文章的专栏补充 10–15 份本地静态归档页，并在 `evidenceChain` 中优先指向 `/assets/docs/...`。
2. **概念词库与经验包互链**：每篇核心文章正文接入 `[[concept-slug]]` 锚点（触发正文悬停释义浮层），并在 `blogPacks.ts` 中绑定对应可挂载经验包。

---

## 三、统一验收门禁

每完成一个 Phase，合并前必须通过以下四项检查：
1. **中文规范**：`python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py src/data/blogSeedFromResource/ src/data/blogPosts.ts` 保持 `0 ERROR(s)`。
2. **发布审计**：所有 `status === "published"` 文章的 `auditBlogSeoAndGeo` 返回 `readyForPublish: true`。
3. **测试与文案**：`npm run check:copy` 与 `npm test` 全量通过。
4. **生产构建**：`npm run build` 与 `npm run build:registry` 成功。

---

## 四、可视化与演示表达工具箱（已集成至博客渲染器）

为进一步提升知识库长文的阅读与演示效果，已在 `BlogMarkdownRenderer` 中接入轻量可视化渲染能力（同时保持 4 个核心可探索原语白名单不变）：

| 工具生态 | 适用场景 | 站内接入方式 |
| :--- | :--- | :--- |
| **Markmap** + **D3.js** | Markdown 目录结构与知识图谱思维导图 | 代码块 ```` ```markmap ````（基于 `d3.tree()` 自动渲染 SVG） |
| **Mermaid** | 架构流程图与状态流转 | 代码块 ```` ```mermaid ````（支持 `flowchart LR/TD` 原生 SVG 渲染） |
| **D3.js** | 成本、延迟、Token 占比等数据对比图 | 代码块 ```` ```d3-chart ````（基于 `d3.scaleBand` / `scaleLinear`） |
| **Marp** / **Slidev** / **reveal.js** | 课程速览幻灯片与分享卡片 | 代码块 ```` ```slides ```` / ```` ```marp ````（支持 `---` 分页交互预览） |
| **Excalidraw** / **Matplotlib** | 手绘架构图与 Python 离线评测图表 | 导出 SVG / 高清图后归档至 `public/assets/blog/` 并嵌入正文 |
