# Blog 系统开发知识库索引（Blog System KB）

本知识库收录了《未来博客研究：核心参考文献与开源项目完整索引指南》中对应的开源仓库文档与协议规范，作为本仓博客系统演进的直接工程参考。所有原始文件存放在 [sources/blog-system-kb](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb) 与 [sources/ontology-v3-kb](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb)。提炼后的交互设计指南见 [HCI_NEXTGEN_BLOG_PATTERNS.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/HCI_NEXTGEN_BLOG_PATTERNS.md)，六层架构全景见 [NEXTGEN_BLOG_ARCHITECTURE_LANDSCAPE.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/NEXTGEN_BLOG_ARCHITECTURE_LANDSCAPE.md)。

---

## 一、经验包与开放源码注册表

| 项目 / 规范 | 本地存档 | 提炼的关键工程模式 | 本仓复用位置 |
| :--- | :--- | :--- | :--- |
| **`agentskills.io` 规范** | [agentskills-spec.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/agentskills-spec.md) | 最小目录 `SKILL.md` + `scripts/` + `references/` + `assets/`；`name` 限 `a-z0-9-`（1–64 字符且与父目录同名），`description` 限 1024 字符 | `scripts/build-blog-registry.mjs` 校验与打包 `.agent/skills/` |
| **`obra/superpowers`** | [obra-superpowers.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/obra-superpowers.md) | 把意图澄清、排错、TDD 与核查做成透明可组合的纯文本方法论 Skill 集合 | `/packs` 专区内容结构（动机、对照组、失效边界、核查脚本） |
| **`anthropics/skills`** | [anthropics-skills.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/anthropics-skills.md) | 渐进式披露指令 + 确定性辅助脚本 + 跨宿主兼容结构 | 与 `agentskills.io` 保持兼容，支持多客户端复用 |
| **`shadcn/ui` Registry** | [shadcn-registry-docs.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/shadcn-registry-docs.md) / [shadcn-ui.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/shadcn-ui.md) | 静态 `/r/*.json` 清单 + 透明源码交付（不打包黑盒依赖），天然契合大模型上下文局部性 | 编译输出 `/public/r/<pack>.json` 与详情页 `MountBar` |

---

## 二、数字花园、可探索文档与过程溯源

| 项目 / 文献 | 本地存档 | 提炼的关键工程模式 | 本仓复用位置 |
| :--- | :--- | :--- | :--- |
| **Digital Garden 史与伦理** | [maggie-digital-garden.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/maggie-digital-garden.md) | 区分时间流博客与常青花园，使用 `seedling → budding/growing → evergreen` 表达成熟度，公开修订演化 | `BlogMaturityStage`、`ProvenanceDrawer` 与 `/concepts` 词条页 |
| **`Quartz` v4/v5** | [quartz-v4-v5.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/quartz-v4-v5.md) | 双向引用（Backlinks）、悬停卡片预览与轻量图谱组织 | `/concepts/:slug`、正文概念悬停浮层与 `wikilinks` 双向导航 |
| **`marimo`** | [marimo.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/marimo.md) | 响应式 DAG 内核 + 纯函数隔离 + 浏览器无服务器计算，同时兼顾静态快照可读性 | 冻结的 4 个可探索原语（`InlineVar` / `ParamExplorer` / `CausalGraph` / `DepthLens`） |

---

## 三、开放社交、对话端点与代理微支付

| 项目 / 协议 | 本地存档 | 提炼的关键工程模式 | 本仓复用位置 |
| :--- | :--- | :--- | :--- |
| **`microsoft/NLWeb`** | [microsoft-nlweb.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/microsoft-nlweb.md) | 复用现有 RSS 与 `Schema.org` 数据，暴露标准 `ask` 自然语言端点并原生充当只读 MCP Server | Phase 3 `/api/blog/ask` 与只读 MCP Tool 清单（基于 `BlogPosting` / `FAQPage`） |
| **`TryGhost/ActivityPub`** | [ghost-activitypub.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/ghost-activitypub.md) | 基于联邦协议的 Actor / Outbox / Inbox，让独立博客直接与 Mastodon/Threads 互通并回收回复 | `activityPubService.ts` 与已有的 Inbox/Outbox 回归测试 |
| **`coinbase/x402`** | [x402.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/x402.md) | HTTP `402 Payment Required` 开放协议，支持机器按次微支付调用数据集与 API 端点 | Phase 3 高价值 MCP / 数据端点按次计费预留策略 |

---

## 四、Ontology 知识编译、GenUI 与互动课件仓库（`sources/ontology-v3-kb/`）

| 项目 | 本地存档 | 提炼的关键工程模式 | 本仓复用位置 |
| :--- | :--- | :--- | :--- |
| **`a2ui-project/a2ui`** | [gh-a2ui.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-a2ui.md) | Agent 只下发受安全目录（Catalog）约束的声明式 JSON 数据，禁止执行任意 HTML/JS | `OntologyProjection` 白名单组件目录 |
| **`ag-ui-protocol/ag-ui`** | [gh-ag-ui.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-ag-ui.md) | 智能体与前端双向事件流、人类挂起确认（HITL）与 Controlled/Declarative GenUI | `/api/blog/ask-ontology` 节点上下文追问抽屉 |
| **`CopilotKit`** / **`assistant-ui`** | [gh-copilotkit.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-copilotkit.md) / [gh-assistant-ui.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-assistant-ui.md) | 无冗余聊天框的 Headless 上下文对话原语 | `OntologyAskPanel.tsx` 轻追问体验 |
| **`THU-MAIC/MAIC-UI`** | [gh-maic-ui.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-maic-ui.md) | 内容结构与视觉呈现分离，支持 10 秒内局部 Diff 增量更新交互课件 | `.ontology.yaml` 局部修订而不重绘全页 |
| **`trustgraph-ai/trustgraph`** | [gh-trustgraph.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-trustgraph.md) | `OntologyRAG`：用版本化本体规则约束事实抽取，拒绝越界幻觉 | `boundaries` 失效边界一等公民与后校验护栏 |
| **`getzep/graphiti`** / **`cognee`** | [gh-graphiti.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-graphiti.md) / [gh-cognee.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-cognee.md) | Pydantic/YAML 定义本体类型，支持时间有效窗口（`supersedes`）避免新旧事实冲突 | v3.0 跨文章权威概念合并与结论取代检查 |
| **`uwdata/living-papers`** / **`evidence`** / **`codehike`** / **`leaflet`** | [gh-living-papers.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-living-papers.md) / [gh-evidence.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-evidence.md) / [gh-codehike.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-codehike.md) / [gh-leaflet.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-leaflet.md) | 统一 AST 多目标编译、Markdown+SQL 实证图表、滚动联动与双栏对照阅读 | v3.0 一源五出编译管线 |
| **`foundation-interface/graphologue`** | [gh-graphologue.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-graphologue.md) | 流式文本与交互关系图实时同步，节点与原文句子双向悬停高亮 | `OntologyAskPanel` 与结构图双向定位 |
| **`DiscourseGraphs/discourse-graph`** | [gh-discourse-graphs.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-discourse-graphs.md) | 科研与知识综合论证图谱，将长文拆分为 `Question / Claim / Evidence` 模块节点 | v3.0 跨文章权威概念合并与结论演化 |
| **`jupyter-book/mystmd`** | [gh-mystmd.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-mystmd.md) | 可扩展科学出版引擎，单源编译网页、PDF 与跨文档悬停引用预览 | 跨文章概念悬停卡片与多端导出 |
| **`observablehq/framework`** / **`quarto-dev/quarto-cli`** | [gh-observable-framework.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-observable-framework.md) / [gh-quarto-cli.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-quarto-cli.md) | 构建期多语言计算数据 + 前端响应式运行时，零服务端成本交互推演 | `ParameterSandbox` 确定性推演与零假曲线 |
| **`hypothesis/client`** | [gh-hypothesis-client.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-hypothesis-client.md) | W3C Web Annotation 标准划词批注与模糊段落锚定 | 全文精读模式划词轻浮层与段落定位 |
| **`SALT-NLP/GenUI`** | [gh-salt-genui.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-salt-genui.md) | 结构化界面表征与自适应奖励，将查询转为任务专用界面 | 7 类文章原型界面分发与评测 |
| **`nonlinear-chat`** / **`obsidian-canvas-llm`** | [gh-nonlinear-chat.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-nonlinear-chat.md) / [gh-obsidian-canvas-llm.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-obsidian-canvas-llm.md) | DAG 分支对话画布与白板文件挂接，支持分支比较与合并 | 多场景反事实分支对比与 Vault 导出 |
| **`modelscope/easydistill`** | [gh-easydistill.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-easydistill.md) | `CRV` 机制按读者认知容量动态调整推理细度（繁简自适应） | 追问回答深浅度随读者项目画像调节 |
| **`riedlc/HumanAITeamsAndCI`** / **`SALT-NLP/collaborative-gym`** | [gh-human-ai-teams.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-human-ai-teams.md) / [gh-collaborative-gym.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-collaborative-gym.md) | 贝叶斯心理理论干预与人机协同真实贡献解耦评估 | 读者迷思遥测与协作效果量化 |
| **`modelcontextprotocol/typescript-sdk`** | [gh-mcp-ts-sdk.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-mcp-ts-sdk.md) | Model Context Protocol 官方 TypeScript SDK，将知识库暴露为标准工具与资源 | `blogMcpService.ts` 暴露只读本体约束工具 |
| **`penrose/penrose`** | [gh-penrose.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-penrose.md) | Domain / Substance / Style 三层分离的声明式数学与概念绘图引擎 | `.ontology.yaml` 语义与呈现解耦参考 |
| **`andymatuschak/orbit`** | [gh-orbit.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-orbit.md) | 将间隔回忆提示直接嵌入长文的助记媒介（Mnemonic Medium） | 「3 秒先猜后看」与文章末尾行动确认设计 |
| **`distillpub/template`** / **`edwardtufte/tufte-css`** / **`idyll-lang/idyll`** | [gh-distill-template.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-distill-template.md) / [gh-tufte-css.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-tufte-css.md) / [gh-idyll.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-idyll.md) | 旁注无跳动排版、悬停引用与响应式交互长文标准范式 | 全文精读模式旁注与交互图组件设计 |
| **`whtwnd/whitewind-blog`** / **`automerge/automerge`** | [gh-whitewind-blog.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-whitewind-blog.md) / [gh-automerge.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-automerge.md) | ATProto 去中心化便携博客与本地优先 CRDT 协作同步引擎 | 个人 Vault 本地优先与开放协议分发参考 |

---

## 五、核心学术论文摘要归档（`sources/ontology-v3-kb/`）

| 论文 | 本地存档 | 核心启发点 |
| :--- | :--- | :--- |
| ***From Prompts to Context* (`arXiv:2605.29675`)** | [arxiv-2605.29675.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2605.29675.md) | 用共享机器可读本体（CCAI）把零散对话转化为可查询、可审计、带约束上下文的协作轨迹 |
| ***Elicitive User Interfaces* (`arXiv:2609.23642`)** | [arxiv-2609.23642.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2609.23642.md) | 用极简诱导交互控件把用户的真实需求与困惑“引出来”，替代空白输入框和高维黑话滑块 |
| ***Humans' ALMANAC* (`arXiv:2606.06388`)** | [arxiv-2606.06388.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2606.06388.md) | 从动作级轨迹无感识别人类心智模型偏差，用于 `POST /api/blog/telemetry` 迷思捕捉 |
| ***MAIC-UI* (`arXiv:2604.25806`)** | [arxiv-2604.25806.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2604.25806.md) | 内容分析与视觉呈现分离的互动课件流水线与局部增量编辑 |
| ***Jelly* (`arXiv:2503.04084`)** | [arxiv-2503.04084.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2503.04084.md) | 由演化中的任务数据模型驱动多视图同步联动，而非拼凑孤立组件 |
| ***Contrastive Explanations* (`arXiv:2410.04253`)** | [arxiv-2410.04253.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2410.04253.md) | 预判人类常见迷思并给出对比式解释（「为什么直觉 A 会错、根因 B 才对」） |
| ***Your Brain on ChatGPT* (`arXiv:2506.08872`)** & ***AI Assistance Reduces Persistence* (`arXiv:2604.04721`)** | [arxiv-2506.08872.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2506.08872.md) / [arxiv-2604.04721.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2604.04721.md) | 实证直接给总结会积累认知债务、削弱独立表现；必须保留「3 秒先猜后看」与防总结协读协议 |
| ***ViviDoc* (`arXiv:2603.01912`)** | [arxiv-2603.01912.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2603.01912.md) | 用 State / Render / Transition / Constraint（SRTC）中间规范编译交互文档，人先审规范再生成 | `.ontology.yaml` 状态切换与逻辑校验 |
| ***Graphologue* (`arXiv:2305.11473`)** | [arxiv-2305.11473.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2305.11473.md) | 将模型线性回答转为节点图，并支持图谱节点与原文句子双向高亮对照 | 追问抽屉与结构图双向锚定 |
| ***Sensecape* (`arXiv:2305.11483`)** | [arxiv-2305.11483.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2305.11483.md) | 画布与层级双视图结合语义缩放（关键词、摘要、全文），在广度扫读与深度理解间切换 | `L0 / L1 / L2` 节点信息密度分级 |
| ***Selenite* (`arXiv:2310.02161`)** | [arxiv-2310.02161.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2310.02161.md) | 面对陌生领域先给「选项 + 评判标准」总览表作为脚手架，随选择动态展开 | `comparison` 与 `enterprise_strategy` 首屏选型 |
| ***Interactive Verification of LLM Reasoning* (`arXiv:2510.22922`)** | [arxiv-2510.22922.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2510.22922.md) | 实证 `iGraph` 等交互图形界面可将人类发现推理错误的准确率提升至 85% 以上 | 坚持图谱 + 边界卡片交互的核心实证 |
| ***Show Me the Work* (`arXiv:2502.09083`)** | [arxiv-2502.09083.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2502.09083.md) | 事实核查三项底线：显式推理路径、锚定原始证据片段、主动标出不确定性 | AI 回答中“本文实测”与“延伸推断”视觉隔离 |
| ***PaperPlain* (`arXiv:2203.00130`)** & ***Qlarify* (`arXiv:2310.07581`)** | [arxiv-2203.00130.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2203.00130.md) / [arxiv-2310.07581.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2310.07581.md) | 引导问题、就地摘要与可递归展开术语，不离开正文即可看懂前置概念 | 全文精读模式概念悬停卡与就地展开 |
| ***Texterial* (`arXiv:2603.00452`)** | [arxiv-2603.00452.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2603.00452.md) | 把文本当作可塑材料而非线性聊天流，保留作者控制感与局部修改能力 | 写作后台局部修订 `.ontology.yaml` 节点 |
| ***Gradual GenUI* (`arXiv:2601.17975`)** & ***Generative Interfaces* (`arXiv:2508.19227`)** | [arxiv-2601.17975.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2601.17975.md) / [arxiv-2508.19227.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2508.19227.md) | 随任务渐进生成可塑界面，而非一次性堆砌复杂控件 | 博客首屏渐进式意图分流设计 |
| ***The GenUI Study* (`arXiv:2501.13145`)** | [arxiv-2501.13145.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2501.13145.md) | 调研交互设计从业者使用生成式界面工具时的可控性与调试需求 | 讲师端与作者端本体编辑体验参考 |
| ***CanvasConvo* (`arXiv:2605.15848`)** & ***Malleable Workspaces* (`arXiv:2610.30893`)** | [arxiv-2605.15848.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2605.15848.md) / [arxiv-2610.30893.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2610.30893.md) | 日常非线形空间对话与人机协同可塑工作区，让表征承载思考过程 | 交互推演视图与个人 Vault 协同工作区 |
| ***ScholarPhi* (`arXiv:2009.14237`)** & ***Synergi* (`arXiv:2308.07517`)** | [arxiv-2009.14237.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2009.14237.md) / [arxiv-2308.07517.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/arxiv-2308.07517.md) | 位置敏感的就地术语定义气泡与人机混合主动文献综合 | 全文术语悬停解释与跨文章主题综合 |
