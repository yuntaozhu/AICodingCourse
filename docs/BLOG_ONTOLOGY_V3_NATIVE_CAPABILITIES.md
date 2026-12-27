# Ontology 原生博客（v3.0）五项核心能力架构与实施方案

本文档基于已归档到本地研究知识库（[BLOG_SYSTEM_KB_INDEX.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/BLOG_SYSTEM_KB_INDEX.md)）的 20 份前沿论文与开源仓库资料，详细阐述 **只有 Ontology 驱动的博客系统才能实现的五项原生能力（v3.0）**，以及在本仓（`AICodingCourse`）的具体落地方案。

---

## 一、为什么传统 Markdown 博客做不到这五件事

传统博客是以**单篇文章（文件）**为边界的静态文本集合：文章之间最多靠几个模糊的 Tag 或人工超链接相连，概念定义散落在不同段落里，旧文章过时了也不会自动提醒；外部编码 Agent 读到一篇文章时，只能靠大段文本猜测哪些是作者的硬约束、哪些只是临时猜想。

参考 [arxiv-2605.29675.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2605.29675.md)（*From Prompts to Context*）与 [gh-trustgraph.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-trustgraph.md) 的核心论断：**把零散文本提升为共享、版本化、带失效边界的机器可读本体（Ontology），才能让同一份思想模型同时服务于人类直觉校准与外部工程 Agent 调用。**

---

## 二、v3.0 五项原生能力详细设计

### 能力 1：跨文章权威概念合并与观点冲突检测（Cross-Post Ontology Graph）
- **理论与开源依据**：借鉴 [gh-graphiti.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-graphiti.md) 的时间有效窗口（Temporal Validity）与 [gh-cognee.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-cognee.md) 的自定义本体合并机制，解决多篇文章之间新旧观点打架的问题。
- **本仓落地方案**：
  1. 升级 [blogConcepts.ts](file:///g:/antiproject/AICodingCourse/src/data/blogConcepts.ts) 为全站权威概念词表，在 `OntologyEntitySchema` 中增加可选字段 `canonicalConceptId` 与 `supersedes?: { slug: string; entityId: string; reason: string }`。
  2. 在 `scripts/check-blog-quality.mjs` 中增加**跨文章一致性检查**：当多篇文章同时引用同一个 `canonicalConceptId`（例如 `bounded-retry`）且推荐参数值或 `claim` 结论不一致时，构建期自动提示作者标记「新结论取代旧结论（`supersedes`）」或明确两者的不同适用前提（`boundaries`）。
  3. **读者价值**：在 `/concepts/:slug` 页面，读者能直接看到作者对同一个工程问题在过去半年到一年内的认知演化轨迹，不会把过时文章的建议当成最新结论。

---

### 能力 2：按项目目标确定性拼装阅读路线（Query-Time Path Composer）
- **理论与开源依据**：借鉴 [arxiv-2609.23642.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2609.23642.md)（*Elicitive User Interfaces*）与 [arxiv-2503.04084.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2503.04084.md)（*Jelly*），用极简的诱导选择器替代盲目搜文章。
- **本仓落地方案**：
  1. 在 `/blog` 顶部增设轻量「**按我的项目拼装阅读手账**」入口，提供 3 个必选项：目标场景（如 `搭建企业 RAG` / `Agent 进生产` / `小模型降本`）、团队阶段（`1 人原型` / `小团队协作` / `多租户隔离`）、已有基建（`无评测集` / `已有单测`）。
  2. 后端不靠大模型临场瞎编，而是用 `graphology` 对全站 `.ontology.yaml` 做**确定性图过滤**：剔除命中的 `boundaries.stopsWorkingWhen`（不适用方案），按 `depends_on` 依赖边拓扑排序，提取 3–4 篇文章的核心节点与自检清单。
  3. 输出一份带「先后顺序 + 避坑边界 + 勾选清单」的专属阅读手账，支持直接导出 Markdown 或一键存入登录学员的个人知识库（Vault）。

---

### 能力 3：外部编码 Agent 可直接挂载的精确 MCP 约束库
- **理论与开源依据**：结合 [gh-trustgraph.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-trustgraph.md)（`OntologyRAG`）、[microsoft-nlweb.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/microsoft-nlweb.md) 与 [agentskills-spec.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/agentskills-spec.md)，让博客成为 Cursor、Claude Code 等外部编码 Agent 的精确外挂护栏。
- **本仓落地方案**：
  扩展现有的 [blogMcpService.ts](file:///g:/antiproject/AICodingCourse/src/server/services/blogMcpService.ts)，基于编译后的全站本体新增三个只读结构化工具（保留原有基于文章的 `ask` 工具）：
  1. `get_concept_boundaries(concept)`：返回某个架构方案的成立前提、已知失效边界与最新权威版本（`canonicalUrl`），供编码 Agent 在动手改代码前先核对是否越界。
  2. `get_failure_scenarios(topic)`：返回该主题下所有反面踩坑场景的「失控表现 + 根因对比 + 最小修复动作」，供 PR 审校 Agent 直接引用。
  3. `export_project_rules(topic, stack)`：把选中主题下所有 `type: "constraint"` 的硬底线，按目标技术栈编译为可直接写入 `.cursor/rules/*.mdc` 或 `CLAUDE.md` 的规则条目。

---

### 能力 4：读者迷思热力图反哺内容与课程（Telemetry-to-Authoring）
- **理论与开源依据**：借鉴 [arxiv-2606.06388.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2606.06388.md)（*Humans' ALMANAC*，从动作级轨迹识别人类心智模型偏差）与 [arxiv-2410.04253.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2410.04253.md)（*Contrastive Explanations*）。
- **本仓落地方案**：
  1. 复用 [schema.ts](file:///g:/antiproject/AICodingCourse/src/db/schema.ts#L999) 中已有的 `bayesianTelemetryLogs` 表，在 `/api/blog/telemetry` 持久化记录每篇文章的「3 秒先猜后看」预判偏差（`guessedNodeId` vs `actualNodeId`）与「边界追问」热点。
  2. 在讲师后台（`InstructorCockpit`）新增「**读者迷思热力表**」，按文章展示猜错率最高的 3 个节点与最高频追问的失效边界。
  3. **作者按数据修订内容**：当某条节点猜错率超过 50% 或被反复追问时，作者直接在对应 `.ontology.yaml` 局部 Diff 补充反例说明，或将其收录进 Coding Everything 对应课程模块的常见迷思库。

---

### 能力 5：从「一源三出」升级为「一源五出」编译管线
- **理论与开源依据**：借鉴 [gh-living-papers.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-living-papers.md)（统一 AST 多目标编译）、[gh-maic-ui.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-maic-ui.md)（内容与视觉呈现分离）与 [gh-a2ui.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-a2ui.md)（安全组件目录）。
- **本仓落地方案**：
  同一份经过 Zod 校验与 `graphology` 检查的 `.ontology.yaml`，在构建期同步编译出五类产物：
  1. **人类交互网页**（`/blog/:slug`）：受白名单目录约束的声明式投影（纵向结构图 + 先猜后看 + 真实后果四元组 + 适用边界）。
  2. **语义化 DOM 镜像**（SSR HTML）：`DefinedTermSet` JSON-LD + `sr-only` `<dl>` 清单。
  3. **AI 协读高密度文档**（`/blog/:slug.md` 与双态导出）：含 Mermaid 拓扑、认知状态台账与防总结协读协议。
  4. **教学幻灯片骨架**（复用现有 Marp 导出）：自动把 `thesis`、`scrollytelling` 步骤、`boundaries` 与对比场景编译为讲课用的 `.slides.md`。
  5. **可挂载项目门禁规则**（`.mdc` / `/public/r/*.json`）：把文章中的 `constraint` 与 `repairActions` 编译为可直接放进 Cursor / Claude Code 的透明规则文件。

---

## 三、v3.0 分阶段落地顺序（接续 v2.1）

| 阶段 | 核心交付 | 依赖前置 | 验收标准 |
| :--- | :--- | :--- | :--- |
| **v3.0-A** | `canonicalConceptId` 跨文章概念合并 + `supersedes` 冲突检测 | v2.1 完成，15 篇以上文章具备 `.ontology.yaml` | `npm run check:blog` 能自动报告跨文章参数/结论冲突，`/concepts/:slug` 显示演化时间线 |
| **v3.0-B** | 扩展 `blogMcpService.ts` 暴露 3 个本体只读工具 + 一源五出（`.slides.md` 与 `.mdc` 编译） | v3.0-A 概念词表就绪 | 外部 MCP 客户端可查询失效边界并导出合法 `.mdc` 规则片段 |
| **v3.0-C** | `/blog` 按项目目标拼装阅读路线 + `InstructorCockpit` 迷思热力表 | v2.1 持久化遥测落库完成 | 选定项目目标后确定性输出 3–4 篇串联手账；后台可查看各节点猜错率排行 |
