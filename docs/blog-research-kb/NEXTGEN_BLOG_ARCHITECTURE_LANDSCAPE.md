# 下一代博客（Next-Gen Blog）完整形态与六层架构全景

传统博客的本质是“按时间排序的静态 HTML 文档列表”。当大模型可以在几秒内改写和压缩长文时，静态文字的传输优势已大幅削弱。结合本地知识库归档的 50 余份前沿论文与开源仓库，下一代博客应当被重新定义为：**面向人类思考校准与 AI 精准调用的六层活体知识系统**。

---

## 一、六层架构全景对照

| 架构层次 | 核心使命 | 代表论文与开源参考 | 本仓现有与演进落点 |
| :--- | :--- | :--- | :--- |
| **1. 知识建模层**<br>(Ontology & Discourse) | 把隐含在段落里的主张、前提、反例与失效边界显性化、结构化，并与呈现样式分离 | `From Prompts to Context` (`2605.29675`)、`DiscourseGraphs`、`penrose`（Domain / Substance / Style 分离）、`graphiti`、`trustgraph` | `src/data/ontology/schema.ts`、`.ontology.yaml`、`boundaries` 失效边界、`canonicalConceptId` |
| **2. 创作与编译层**<br>(Authoring & Compiler) | 一份源数据经静态逻辑校验，构建期同时产出网页、AI 协读包、幻灯片与可执行规则，杜绝黑盒生成 | `ViviDoc` (`2603.01912`, SRTC 规范)、`Texterial` (`2603.00452`)、`living-papers`、`mystmd`、`observable-framework`、`quarto-cli`、`marimo` | `compiler.ts`、`extract-ontology.mjs`、`check-blog-quality.mjs`、一源五出管线 |
| **3. 排版与交互阅读层**<br>(Reading Surface) | 消除页面跳动与视图割裂，支持按意图分流、语义缩放、旁注对照与就地术语展开 | `tufte-css`（旁注排版）、`distill-template`、`Sensecape` (`2305.11483`)、`PaperPlain` (`2203.00130`)、`Qlarify` (`2310.07581`)、`ScholarPhi` (`2009.14237`)、`idyll`、`codehike` | `BlogPostDetailPage.tsx` 宽屏推演、`CausalDagCanvas.tsx` 语义缩放、`ArchetypeViews.tsx` |
| **4. 人机协同与记忆层**<br>(Human-AI & Mnemonic) | 防止 AI 替人思考造成认知债务；用“先猜后看”、对比解释、图文锚定与间隔回忆巩固真实理解 | `Elicitive UI` (`2609.23642`)、`Graphologue` (`2305.11473`)、`Show Me the Work` (`2502.09083`)、`Interactive Verification` (`2510.22922`)、`Your Brain on ChatGPT` (`2506.08872`)、`andymatuschak/orbit`、`a2ui`、`ag-ui`、`Humans' ALMANAC` (`2606.06388`) | `ScenarioDiffTabs.tsx` 先猜后看、`OntologyAskPanel.tsx` SSE 追问、`/api/blog/telemetry` 迷思遥测 |
| **5. AI 发现与工具接入层**<br>(AI-Native Discovery) | 让外部编码 Agent 与搜索引擎无损读取文章边界、查询失效前提并挂载可复用规则 | `AnswerDotAI/llms-txt`、`modelcontextprotocol/typescript-sdk`、`microsoft/nlweb`、`agentskills`、`shadcn/ui` Registry | `/llms.txt`、`/blog/:slug.md`、`blogMcpService.ts`、`/public/r/*.json` 透明经验包 |
| **6. 所有权与跨站传播层**<br>(Ownership & Federation) | 文章归作者长期拥有，支持段落级划词批注、本地优先笔记同步与开放社交协议分发 | `hypothesis/client`（W3C 划词锚定）、`whtwnd/whitewind-blog`（ATProto）、`Ghost ActivityPub`、`automerge`（本地优先 CRDT）、`x402` | `PersonalVault` 存库、`ActivityPub` 联邦接口、划词批注与跨篇画像 |

---

## 二、从“静态文章”到“下一代博客”的五项范式转移

1. **从“写完即凝固”转向“Domain / Substance / Style 三层分离”**
   - 借鉴 `Penrose` 与 `ViviDoc`，文章的核心概念关系（Domain）、本篇具体论据（Substance）与前端交互呈现（Style）完全解耦。升级交互组件时，无需重写历史文章。
2. **从“被动阅读 + 盲目收藏”转向“助记媒介 + 合意困难”**
   - 借鉴 `Orbit`（助记媒介）与 *Your Brain on ChatGPT*，在文章关键转折点嵌入 3 秒先猜后看、基准盲猜与末尾 15 秒行动确认，把“看过就忘”变成“带走一条明确判断”。
3. **从“线性翻页”转向“语义缩放 + 旁注就地展开”**
   - 借鉴 `Sensecape`、`Qlarify`、`ScholarPhi` 与 `Tufte CSS`，读者在同一视口内就能完成「标题 → 一句话白话 → 原文实证摘录」的缩放与术语查阅，不打断心流。
4. **从“通用聊天框”转向“可核验的上下文协读抽屉”**
   - 借鉴 `Elicitive UI`、`Graphologue` 与 *Show Me the Work*，所有 AI 追问由具体节点、失效边界或划词触发；回答自带图谱节点高亮锚点，并把“本文实测”与“边界外延伸推断”在视觉上严格隔离。
5. **从“只给人类看”转向“人机双轨共用”**
   - 借鉴 `llms.txt`、MCP 与 `DiscourseGraphs`，人类读交互图谱与实证对比，外部 AI 代理通过 `/blog/:slug.md` 与 MCP 接口精确读取前提与约束，双方共享同一份权威本体数据源。

---

## 三、本仓下一代博客演进路线速查

- **已完成（v2.0 – v2.1）**：强类型 Ontology Schema、防伪科学校验门禁、同步分层布局宽屏视图、3 秒先猜后看、失效边界卡片、双态 AI 协读导出、Vercel 持久化缓存与 SSE 流式追问、Batch B 三类专属视图。
- **近期推进（HCI 体验深化）**：右侧滑出追问抽屉 + 首屏按钮收敛 + AI 回答节点高亮联动 + 全文划词轻浮层 + 顶部 3 意图入口。
- **中期演进（v3.0 原生能力）**：详见 [BLOG_ONTOLOGY_V3_NATIVE_CAPABILITIES.md](file:///g:/antiproject/AICodingCourse/docs/BLOG_ONTOLOGY_V3_NATIVE_CAPABILITIES.md)（跨文章概念演化图谱、按项目目标动态拼装阅读路线、MCP 精准约束库、迷思热力图反哺创作、一源五出编译管线）。
