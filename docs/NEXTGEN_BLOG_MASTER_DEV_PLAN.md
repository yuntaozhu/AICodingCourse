# 下一代 Ontology 博客系统全景开发计划（Master Plan）

本计划基于本地研究知识库已归档的 **67 份一手论文与开源仓库**（见 [BLOG_SYSTEM_KB_INDEX.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/BLOG_SYSTEM_KB_INDEX.md)、[HCI_NEXTGEN_BLOG_PATTERNS.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/HCI_NEXTGEN_BLOG_PATTERNS.md) 与 [NEXTGEN_BLOG_ARCHITECTURE_LANDSCAPE.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/NEXTGEN_BLOG_ARCHITECTURE_LANDSCAPE.md)），承接已完成的 v2.0 与 v2.1 工程底座，规划从**单篇交互阅读**迈向**人机共用的下一代活体知识系统**的完整实施路线。

---

## 一、现状盘点：已完成基线 vs. 知识库揭示的核心缺口

### 1. 已落地能力（v2.0 – v2.1 基线）
- **本体与校验层**：`src/data/ontology/schema.ts` 支持 7 类文章原型、`boundaries` 失效边界、分档后果四元组与防伪科学硬门禁（禁假曲线、禁无来源自编评分）。
- **交互与渲染层**：`CausalDagCanvas.tsx` 已用同步分层布局替换 `1.1 MB` 的 `elkjs`；`BlogPostDetailPage.tsx` 切入交互视图时自动隐藏左右栏展开宽屏；已落地 `ScenarioDiffTabs`（3 秒先猜后看）、`ProjectReadinessFork`（项目自检清单）与 `ArchetypeViews`（`comparison` / `postmortem` / `playbook` 专属视图）。
- **AI 协读与服务端层**：`/api/blog/ask-ontology` 已实现只传 ID 服务端查表、PostgreSQL 预置缓存与每日限流、豆包优先/Gemini 兜底以及 SSE 流式输出；`AiContextExportBar` 支持「复制 AI 协读版（带防总结协议）」与「复制纯净笔记版」。

### 2. 对照 67 份知识库识别出的四大缺口
1. **阅读心流仍有摩擦**：首屏堆叠了过多导出与操作按钮；点击追问会跳到页面底部导致视线丢失；交互图谱与全文精读仍是“二选一”割裂状态（对照 *Elicitive UI*、*Graphologue*、*Tufte CSS*）。
2. **记忆巩固与跨篇连续性不足**：读者填过的技术栈与团队规模换一篇文章就要重填；实证图尚未引入“先盲猜再揭晓”；读完缺少轻量的行动确认与跨篇存疑追踪（对照 *Orbit*、*Your Brain on ChatGPT*、*Humans' ALMANAC*）。
3. **知识仍停留在单篇孤岛**：文章之间尚未通过权威概念 ID 合并，旧文过时建议无法自动告警，也未做到一份本体同步产出幻灯片与 `.mdc` 规则（对照 *DiscourseGraphs*、*Penrose*、*ViviDoc*、*MyST*）。
4. **AI 生态接入深度不够**：外部编码 Agent 还不能通过 MCP 精准查询某项架构的失效边界与反例；读者在首页无法按自己的项目目标自动拼装阅读路线（对照 `mcp-ts-sdk`、`trustgraph`、`llms.txt`）。

---

## 二、四阶段全景开发路线

### Phase 1：HCI 体验深化（消除跳动、收敛首屏、图文双向联动）
**目标**：让读者从“面对一堆工具栏”变成“顺着自己的阅读意图零跳动地看图、核对原文与追问”。

| 任务编号 | 具体改造项 | 目标文件 | 知识库依据 | 验收标准 |
| :--- | :--- | :--- | :--- | :--- |
| **P1-1** | **右侧滑出式追问抽屉**：桌面端从右侧滑出 `420px` 抽屉（左侧图谱或正文保持可见），移动端改为底部半屏 Sheet，彻底消除点击追问时的页面滚底跳动 | `OntologyAskPanel.tsx`、`OntologyProjection.tsx` | `ag-ui`、`assistant-ui` | 点击任意节点/边界按钮后，页面滚动条位置 `scrollY` 保持不变，按 `Esc` 关闭抽屉 |
| **P1-2** | **AI 回答双向高亮锚点与证据隔离**：流式回答中命中本文本体节点名称时自动渲染为可点击胶囊，点击后脉冲高亮左侧 `CausalDagCanvas` 节点；将「本文实测依据」与「边界外延伸推断」拆成独立视觉区块 | `OntologyAskPanel.tsx`、`ontologyStore.ts`、`CausalDagCanvas.tsx` | *Graphologue* (`2305.11473`)、*Show Me the Work* (`2502.09083`) | 点击回答中的节点胶囊，左侧图谱对应节点高亮并居中；越界内容带浅灰虚线框提示 |
| **P1-3** | **首屏收敛与顶部 3 意图入口**：把引用、金句卡、幻灯片下载、自由白板收进「更多」下拉菜单；首屏顶部提供 3 个轻入口（「30 秒看骨架与边界」「对照我的项目排雷」「安静精读全文」） | `BlogPostDetailPage.tsx`、`BlogPostHeader.tsx`、`AiContextExportBar.tsx` | *Elicitive UI* (`2609.23642`)、*Gradual GenUI* (`2601.17975`) | 首屏可视操作按钮控制在 3 个以内；切换 3 个意图入口自动聚焦对应模块 |
| **P1-4** | **全文精读模式划词轻浮层**：在 Markdown 正文中划选文本时，在选区上方弹出 2 键轻浮层（「定位到结构图」「问 AI 这段怎么改」），并把选中原句作为上下文带入右侧追问抽屉 | `BlogMarkdownRenderer.tsx`、`BlogPostDetailPage.tsx` | `hypothesis/client`、*PaperPlain* (`2203.00130`) | 划选任意 8 字以上正文弹出浮层，点击后直接打开右侧抽屉并预填该段上下文 |
| **P1-5** | **桌面快捷键与移动端单手底栏**：桌面端支持 `1`/`2` 切视图、`J`/`K` 切叙事卡、`Esc` 关抽屉；移动端（`<768px`）收拢顶部零碎控件到底部 3 键窄栏（「看结构」「问 AI」「导出」） | `BlogPostDetailPage.tsx`、`ScrollytellingStage.tsx` | *Tufte CSS*、移动端防滚动劫持规范 | 桌面端键盘操作无冲突；手机 375px 视口无横向溢出、单手可触发全部核心动作 |

---

### Phase 2：认知巩固与跨篇记忆（助记媒介、语义缩放与画像延续）
**目标**：把被动扫读转为轻快的主动校准，并让系统记住读者的真实工程语境。

| 任务编号 | 具体改造项 | 目标文件 | 知识库依据 | 验收标准 |
| :--- | :--- | :--- | :--- | :--- |
| **P2-1** | **节点三级语义缩放**：升级 `L0 / L1 / L2` 开关，不仅控制显示节点数量，同时联动单节点信息密度（`L0` 仅短标题 → `L1` 标题+白话解释 → `L2` 附加原文证据摘录与失效边界） | `CausalDagCanvas.tsx` | *Sensecape* (`2305.11483`)、*Qlarify* (`2310.07581`) | 切换缩放级别时节点展开内容清晰无重叠，缩放后自动 `fitView` |
| **P2-2** | **实证基准图盲猜与群体猜错率对照**：在 `EvidenceChart.tsx` 为真实基准数据增加可选的 2 秒基准线盲猜；在 `ScenarioDiffTabs.tsx` 揭晓结果时拉取匿名统计展示「有 X% 读者第一次也选了这个节点」 | `EvidenceChart.tsx`、`ScenarioDiffTabs.tsx`、`src/server/app.ts` | *Your Brain on ChatGPT* (`2506.08872`)、*Orbit*、*Contrastive Explanations* (`2410.04253`) | 用户可选择盲猜或直接看图；后台遥测满 10 条样本后自动显示真实群体比例 |
| **P2-3** | **跨篇项目画像记忆**：将读者在 `ProjectReadinessFork` 勾选的技术栈、团队规模与已有门禁持久化至 `localStorage`（登录用户同步至 DB），切换其他文章时自动置顶高相关风险边界 | `ProjectReadinessFork.tsx`、`OntologyBoundariesCard.tsx` | *Malleable Workspaces* (`2610.30893`)、`easydistill` (CRV) | 在 A 文填写技术栈后打开 B 文，无需重填即可看到匹配的高亮边界提示 |
| **P2-4** | **15 秒行动确认与节点「已用上 / 留个问号」标记**：阅读进度 ≥85% 时，底部展示从本文 `constraint` 生成的 3 选 1 行动确认卡；任意节点支持一键标记状态并同步进个人 Vault | `BlogPostDetailPage.tsx`、`CausalDagCanvas.tsx`、`PersonalVault` | *Orbit* 助记媒介、*Humans' ALMANAC* (`2606.06388`) | 标记的问号节点与行动确认卡可在个人 Vault 中集中筛选回看 |

---

### Phase 3：v3.0 跨文章本体图谱与一源五出编译管线
**目标**：打破单篇文章边界，让全站核心文章构成可检验、可演化、多目标编译的工程知识库。

| 任务编号 | 具体改造项 | 目标文件 | 知识库依据 | 验收标准 |
| :--- | :--- | :--- | :--- | :--- |
| **P3-1** | **跨文章权威概念合并与冲突检测**：在 `schema.ts` 增加 `canonicalConceptId` 与 `supersedes`；升级 `blogConcepts.ts` 为权威词表；在 `check-blog-quality.mjs` 自动检测跨文章参数或结论冲突 | `schema.ts`、`blogConcepts.ts`、`scripts/check-blog-quality.mjs` | `DiscourseGraphs`、`graphiti`、`From Prompts to Context` (`2605.29675`) | 两篇文章对同一概念给出不同默认参数且未标注 `supersedes` 时，构建校验主动告警 |
| **P3-2** | **概念悬停演化卡片与 `/concepts/:slug` 时间线**：正文中出现全站共享概念时，鼠标悬停就地弹出微型演化卡（展示作者在不同文章中对该概念的修正轨迹），点击进入概念演化页 | `BlogMarkdownRenderer.tsx`、概念详情页组件 | `mystmd`、*ScholarPhi* (`2009.14237`) | 悬停共享概念即可看到跨文章时间线与最新权威结论，不离开当前阅读位置 |
| **P3-3** | **一源五出编译管线**：扩展 `compiler.ts` 与 `scripts/build-blog-index.mjs`，同一份 `.ontology.yaml` 构建期同步产出：网页数据、DOM 镜像、AI 协读 `.md`、Marp 幻灯片骨架（`.slides.md`）与可落盘 `.mdc` 门禁规则 | `compiler.ts`、`scripts/build-blog-index.mjs`、`scripts/build-blog-registry.mjs` | *ViviDoc* (`2603.01912`)、`living-papers`、`penrose`、`observable-framework` | 运行 `npm run build:blog` 后自动产出合法 `.slides.md` 与 `.mdc` 规则片段 |
| **P3-4** | **内容资产扩容与健康度清零**：用升级后的 `ontology:extract` 将核心长文 Ontology 覆盖率从 5 篇扩展至 15 篇（覆盖全部 7 类原型），并清零 `check:blog` 中残留的 12 条 `wikilink` 告警 | `src/data/ontology/posts/*.ontology.yaml`、`src/data/blogPosts.ts` | `MAIC-UI` (`2604.25806`)、*ViviDoc* Evaluator | `npm run check:blog` 做到 `0 ERROR` 与 `0 wikilink WARN`，15 篇核心长文全部具备交互本体 |

---

### Phase 4：AI 原生协议、动态路线拼装与迷思数据反哺
**目标**：让博客同时成为外部编码 Agent 的可信约束源、读者的个性化路线生成器、以及课程的迷思雷达。

| 任务编号 | 具体改造项 | 目标文件 | 知识库依据 | 验收标准 |
| :--- | :--- | :--- | :--- | :--- |
| **P4-1** | **MCP 精准本体约束工具**：扩展 `blogMcpService.ts`，暴露 `get_concept_boundaries`、`get_failure_scenarios`、`export_project_rules` 三个只读工具，供 Cursor / Claude Code 在改代码前精确查边界 | `src/server/services/blogMcpService.ts`、`src/server/app.ts` | `mcp-ts-sdk`、`trustgraph`、`llms.txt` | MCP 客户端可查询任意权威概念的失效边界并导出可直接落盘的 `.mdc` 规则 |
| **P4-2** | **按项目目标确定性拼装阅读路线**：在 `/blog` 顶部增加目标选择器（任务类型 + 团队规模 + 现有基建），用 `graphology` 按 `depends_on` 与 `boundaries` 确定性筛选 3–4 篇文章拼装专属启动手账 | `BlogListPage`、服务端图过滤模块 | `graphology`、*Selenite* (`2310.02161`)、*Synergi* (`2308.07517`) | 选定目标后 `<200ms` 返回确定性串联路线（不依赖大模型临场编造），支持一键导出或存 Vault |
| **P4-3** | **讲师后台读者迷思热力表**：在 `/api/blog/telemetry` 持久化写入 `bayesianTelemetryLogs`（或独立遥测表），在 `InstructorCockpit` 展示各文章猜错率前三节点与高频追问边界，指导作者局部修订 `.ontology.yaml` | `src/server/app.ts`、`InstructorCockpit` | *Humans' ALMANAC* (`2606.06388`)、`HumanAITeamsAndCI` | 教师端可按文章查看猜错率排行与边界提问热点，一键导出为课程迷思条目 |
| **P4-4** | **开放协议与本地优先同步预研**：在现有 ActivityPub 联邦接口基础上，评估 Personal Vault 离线优先同步（参考 `automerge`）与 ATProto 便携文章导出（参考 `whitewind-blog`） | `PersonalVault`、`blogFederationService` | `automerge`、`whitewind-blog`、`Ghost ActivityPub` | 输出技术可行性验证与离线导出格式规范，不破坏现有账号同步体系 |

---

## 三、全阶段工程红线与统一验收门禁

1. **防伪科学铁律**：无真实公式来源（`formulaSource`）禁止使用 `mafs` 连续曲线；无真实基准来源（`metricsSource`）禁止使用柱状图或自编 0–100 评分，由 `npm run check:blog` 强制拦截。
2. **界面零黑话纪律**：面向读者的界面文案、节点标签、AI 追问提示词严格遵守 `.agent/rules/zh-expression.md`，所有新增文档必须通过 `lint_zh_style.py` 做到 `0 ERROR(s)`。
3. **性能与包体积红线**：交互组件保持 `React.lazy` 按需加载；单图谱组件 chunk 压缩前不超过 `350 kB`；移动端（`<768px`）严禁出现画布拖拽劫持页面滚动。
4. **每阶段必跑验证命令**：
   - `npm run typecheck`
   - `npm run check:blog`
   - `npx tsx --test tests/blogOntology.test.ts`
   - `npx vite build`
