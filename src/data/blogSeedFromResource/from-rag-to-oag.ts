import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M2/M4 与 GEO / 哲学研究平台实践整理的 OAG 规范层与适用边界 */
export const FROM_RAG_TO_OAG_POST: BlogPostRecord = {
  slug: "from-rag-to-oag-ontology-discipline",
  title: "从 RAG 到 OAG：检索还不够，生成也要服从本体纪律",
  subtitle: "规范层可继承前五代能力，但本体供给、漂移与世界假设会决定值不值得上",
  summary:
    "Naive RAG、重排、ModularRAG、AgenticRAG 之后，OAG 把本体当作规范模式层：类、关系与 SHACL/OWL 约束先写清，检索与生成都在纪律内运行。结合我在课程 M2/M4 与 GEO 事实库、哲学研究平台中的经验，当源数据不可靠、规则全靠默会时，先做数据治理与规则显式化比急着上 OAG 更稳，同时必须正视供给、漂移、封闭世界假设与锁定四项风险。",
  contentType: "article",
  status: "published",
  version: "v1.5",
  publishedAt: "2026-12-13",
  updatedAt: "2026-12-20",
  readingMinutes: 12,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.5 (2026-12-20)：嵌入 RAG vs OAG 本体规范中文 SVG 图解与交互式因果干预图。",
    "v1.4 (2026-12-15)：补入 X 上查询门禁两条：只用 schema 已有关系、不确定就拒答，接到 OAG 规范层。",
    "v1.3 (2026-12-14)：补入 X 上从切片检索走到上下文图的九步：先写下 RAG 答不出的多跳问题，单跳查询不必建图。",
    "v1.2 (2026-12-14)：结合课程 M2/M4 与 GEO / 哲学研究平台实践重写，去除外部平台标记。",
    "v1.1 (2026-12-14)：扩写继承关系、适用边界与四项风险。",
    "v1.0 (2026-12-13)：首发 RAG 到 OAG 演进与本体规范层分析。",
  ],
  tags: ["OAG", "RAG演进", "本体纪律", "SHACL", "适用边界"],
  relatedModuleIds: ["m2", "m4"],
  relatedCaseIds: ["keymaster"],
  editorialKind: "curated_til",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M2 / M4 数据边界与 GEO / 哲学研究平台事实约束实践",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程强调先用显式 Schema 与规则约束业务口径，再让检索与生成在规范内运行",
    },
    {
      type: "paper",
      label: "OG-RAG 论文关于「高质量本体依赖领域专家供给」的讨论",
      note: "高价值场景若缺少专家共识与稳定口径，本体构建会成为主要人力瓶颈",
    },
    {
      type: "paper",
      label: "X：@0xMorlex《From RAG to Context Graphs: the 9-step roadmap》",
      url: "https://x.com/0xMorlex/status/2086754640968732729",
      note: "2026-08-11。多跳问题的答案是路径而不是段落；每条边上保留 chunk_id，单跳查询不必建图",
    },
    {
      type: "paper",
      label: "X：@noisyb0y1《只用 schema 已有关系；不确定就说不确定》",
      url: "https://x.com/noisyb0y1/status/2079982601498964218",
      note: "2026-07-23。译查询不得发明标签或属性；作答只用召回路径并点出支撑边，证据不足拒答",
    },
  ],
  seoTitle: "从 RAG 到 OAG：本体规范层、适用边界与风险",
  seoDescription:
    "说明 OAG 如何继承 GraphRAG 与 AgenticRAG，用本体约束检索与生成，并写清何时不该上、四项常见风险，避免把高价值混乱场景误判为最佳候选。",
  seoKeywords: ["OAG", "Ontology-Augmented Generation", "RAG", "SHACL", "本体"],
  geoDirectAnswer:
    "仅靠段落检索不够。OAG 把本体当作规范模式层，先写清类、关系与公理，再让检索与生成服从纪律。它不是通用解。若结构共识不存在，应先做数据治理与规则显式化，而不是把混乱固化成 schema。",
  geoKeyTakeaways: [
    "OAG 继承前几代召回、重排、编排与 Agent 能力，并新增语义规范维：子图检索、概念接地与约束解码",
    "业务价值高但源数据不可靠、规则全靠默会时，最容易被误当成 OAG 首选场景",
    "必须正视四项风险：本体供给靠人力、业务变则 schema 过时、封闭世界假设错配、以及平台锁定",
  ],
  faqItems: [
    {
      question: "OAG 和普通 RAG 差在哪里？",
      answer:
        "RAG 侧重按相似度取回段落。OAG 额外要求领域概念、关系与强制约束先以本体形式声明，检索与生成都要服从这套规范层，并可逐点追溯到事实。",
    },
    {
      question: "什么时候不该急着上 OAG？",
      answer:
        "本体是对既有结构共识的编码。若共识不存在，本体只会把混乱写成 schema，后续推理都建在流沙上。此时应优先数据治理与规则显式化。",
    },
    {
      question: "封闭世界假设错了会怎样？",
      answer:
        "企业内部、数据边界清楚的场景里，「没有数据≈否」可能成立。新闻、情报或跨组织开放场景里，缺数据应表示「未知」。主流 OAG 常押注封闭世界。若假设错配，系统会把「未知」当成「否」，风控场景可能致命。",
    },
  ],
  wikilinks: [
    "why-ai-coding-stalls-at-70-percent",
    "nvidia-auto-ontology-enterprise-agents",
    "ontology-intro-make-agents-smarter",
    "ontology-agent-which-parts-need-llm",
    "legal-rag-that-can-say-i-dont-know",
    "enterprise-knowledge-layer-operating-structure",
    "research-evidence-ledger-citation-pass",
    "agent-memory-write-gate-supersede-expire",
    "self-learning-agent-meta-knowledge-graph",
    "ai-content-homogenization-model-collapse",
    "geo-private-kb-acl-tombstone-qa",
    "graphrag-cite-path-or-refuse-ontology-checks",
  ],
  bodyMarkdown: `## 一、五代检索增强怎么串起来

在课程 **M2 数据边界** 与 **M12 运行时知识库** 中，我常把检索增强的演进画成一条五步线：

1. **Naive RAG**：问句嵌入 → 向量召回 → 拼上下文生成。
2. **带重排的 Advanced RAG**：召回后加 rerank，压低噪声段落。
3. **ModularRAG**：把索引、路由、压缩等拆成可替换模块。
4. **AgenticRAG**：规划、工具调用与自我批评进入回路。
5. **OAG（Ontology-Augmented Generation）**：在以上能力之外，加入本体规范层。

前四代主要回答「如何取到更相关的文本」。第五代追问另一件事：**取到的文本与生成的句子，是否仍服从领域已声明的概念与约束。**

## 二、OAG：把本体写成规范模式层

OAG（Ontology-Augmented Generation）的核心是把本体当成知识的「规范模式层（normative schema layer）」，在检索和生成之前预先声明：

- 领域概念（类）；
- 概念之间的关系；
- 强制约束或公理（例如 SHACL、OWL）。

检索与生成都在这套「本体纪律」里运行。也就是说，OAG 不是再叠一层提示词，而是要求业务含义先可声明、可检验，再谈模型自由发挥。

我们主张：若仓库里只有向量索引而没有可版本化的概念与约束，Agent 给出的数字与结论默认不可审计。

## 三、它如何继承前几代，又多了什么

OAG 并不是推倒重来，而是把前五代的能力汇合起来：

1. **来自 GraphRAG**：本体本质上是带约束与先验知识的图，比从原文直接抽出的图更规范、更易跨域一致。
2. **来自 AgenticRAG**：本体可充当 Agent 的语义层或「操作系统 API」，让 Agent 在规范内行动。
3. **保留 RAG / Advanced / Modular 能力**：分块检索、重排、模块编排仍是底座，但检索单位与生成约束被本体重塑。
4. **新增语义规范维**：检索限制在任务相关的本体子图；文本经 OAKgrounding 一类机制挂回概念；生成受 SHACL/OWL 约束（例如用 Outlines 做约束解码）；本体本身还可自演进。

角色分工可记成：

- RAG：知识时效与幻觉
- GraphRAG：全局意义理解
- 知识图谱 / 本体：结构化与推理
- Agent：多步编排
- **OAG**：专攻其余路径都没单独解决的交汇——在要求严密结构、严格规则与可追溯性的专业领域，让模型抓住领域语义、遵守公理，并把答案逐点追回事实

OAG 不是替换既有路径，而是把「本体」从配角推到台前。我们在做 **哲学研究平台**（要求严格遵循“界定 → 论点 → 反驳 → 原典出处”）与 **GEO 事实库**（缺证据待核验门禁）时，也深有体会——越是不能编造结论的专业领域，越需要这层硬约束。

## 四、OAG 不是铁板一块，也不是总更好

随着领域演进，OAG 衍生出不同技术路径，成熟度与适用场景差别很大。**把所有 OAG 做法混为一谈，是当下讨论里最常见的误判。**

OAG 也不总是好事。在某些强约束路径下，LLM 会被降级成「意图翻译器」——模型只负责把自然语言意图翻成对本体或规则引擎的调用，生成空间被压得很窄。是否可接受，取决于你要的是可审计强制（如金融与合规），还是开放探索。

## 五、什么时候值得上 OAG

答案很直接：**OAG 不是通用解。** 它是一笔权衡，只在特定条件下划算。

尤其要警惕一类假象：业务价值看起来很高，但源数据极不可靠、规则完全靠默会。这类场景最容易被误判成「最适合上 OAG」——恰恰因为价值高。

但本体是对**既有结构共识**的编码。若共识不存在，本体只会把混乱固化成 schema，后续推理都建在流沙上。对此应优先做数据治理与规则显式化，而不是先上 OAG。

适用象限原文以图说明。工程上可先自问三句：概念是否已有书面共识？约束能否写成可机检公理？答案是否必须逐点可追溯？三句里答「否」居多，就先别押宝 OAG。

与企业语义目录路径对照见 [[nvidia-auto-ontology-enterprise-agents]]，咖啡店例子理解「共享概念」见 [[ontology-intro-make-agents-smarter]]，自动抽概念时 LLM 边界见 [[ontology-agent-which-parts-need-llm]]。

## 六、四项必须正视的风险

落地 OAG 前，我建议团队先评估下面四项工程代价：

1. **本体供给链**  
   OG-RAG 论文已经指出，主要瓶颈是领域专家要产出高质量本体。企业级早期建模投入往往极高，没有本体就没有 OAG，而本体的构建与演进是人力密集过程，不服从摩尔定律。

2. **本体演进与漂移**  
   业务一变，schema 就过时。过时本体配上实时 LLM，会自信地输出过时世界观。「压缩」一派明确承认：本体变更后需要自动回归测试，但这仍是方向，不是成熟机制。

3. **世界假设的哲学裂缝**  
   封闭企业场景里，封闭世界假设（缺数据 ≈ 否）往往成立。开放场景（新闻、情报、跨组织）里，开放世界假设（缺数据 ≈ 未知）才对。主流 OAG 实现几乎全押封闭世界。假设错配时，系统把「未知」当成「否」，在风控里可能致命。

4. **厂商锁定与迁移成本**  
   一旦本体承载运营现实，成千上万逻辑依赖其上，换平台的成本会随时间单调上升。能力与枷锁是同一枚硬币。

这与我在课程里常讲的 [[why-ai-coding-stalls-at-70-percent]] 同一条线：先定边界与验收，再给模型有限权限。规范层值得上，但要先承认供给、漂移与假设成本。

## 五、对照：的九步：先写下 RAG 答不出的那一问

[2026 年 8 月 11 日 @0xMorlex 的长文](https://x.com/0xMorlex/status/2086754640968732729)把“什么时候离开切片检索”写成一条可以停下来的路。开头的例子是：问“Redis 挂了会坏什么”，切片检索交回语料里含有 Redis 的那一句。答案散在四份互相不点名的文档里，相似度没有边可走。多跳问题的形状是“依赖那个东西的那个东西”，答案是一条路径，不是一段更像的文字。

九步里和 OAG 决策直接相关的是这四道门：

1. **先写下当前检索失败的问句，再决定要不要建图。** 最难的问题如果都是单跳查找，图是多余的。只有问题本身是链条，实体和关系才有定义。
2. **每条三元组带上 \`chunk_id\`。** 这是以后能引用的回执。切片一旦被拼进提示词，出处往往就丢了。
3. **先做名称归一。** “Auth Service”“auth service”“AuthService”若是三个节点，路径就接不上。图是不是一张图，取决于这一步。
4. **检索改成从问题点名的实体走 k 跳，再给路径排序。** 交进模型的是子图：节点、边、每条边背后的切片编号。模型要做的事从“在一堆文字里找关联”收成“把这条已经连好的链说出来”。

这和上面四项代价是同一张检查单的正面。多跳问句写得出来、名称归得住、每条边都有出处，才值得付本体供给和漂移的账。单跳问答继续用混合检索。拒答和出处白名单怎么落成门禁，见 [[legal-rag-that-can-say-i-dont-know]]；研究报告的证据账本见 [[research-evidence-ledger-citation-pass]]；记忆过期与 Tombstone 同构见 [[agent-memory-write-gate-supersede-expire]]。

## 七、对照：的两句查询门禁：不许发明边，不确定就拒答

图建起来之后，最容易翻车的一步是生成端“补全”本体里没有的关系。[@noisyb0y1 2026 年 7 月 23 日的长文](https://x.com/noisyb0y1/status/2079982601498964218)把查询门禁收成两句可粘贴的规则：把用户问题译成查询时，**只用 schema 里已有的关系，不得发明标签或属性**；作答时只用召回的路径，每条结论点出支撑节点与关系路径，不确定就说不确定，不要从相关推出因果。放到 OAG：MCP / API 只暴露审过的实体、join 与已批准计算；Agent 猜出来的「看起来能连」的边，一律不进执行面。这和第二节「规范模式层」、第六节「缺证据≈未知」是同一道门——先说明用哪条定义、数据在哪、证据不足何时拒答。

![从 RAG 到 OAG：给检索与生成加上本体公理纪律](/assets/blog/rag-vs-oag-zh.svg)

\`\`\`explorable-causal
{
  "nodes": [
    { "id": "schema", "label": "书面本体与别名归一" },
    { "id": "triples", "label": "带 chunk_id 的实体关系" },
    { "id": "querygate", "label": "Schema 查询门禁（禁发明边）" },
    { "id": "subgraph", "label": "k 跳已核实子图" },
    { "id": "grounded", "label": "逐点可追溯回答" }
  ],
  "edges": [
    { "from": "schema", "to": "triples" },
    { "from": "triples", "to": "querygate" },
    { "from": "querygate", "to": "subgraph" },
    { "from": "subgraph", "to": "grounded" }
  ],
  "treatFrom": "triples",
  "treatTo": "querygate",
  "outcome": "grounded"
}
\`\`\`

## 延伸阅读与本周练习

- ACL / Tombstone：[[geo-private-kb-acl-tombstone-qa]]（打开 **runtime-kb-rag** 沙盘）
- GraphRAG cite-or-refuse：[[graphrag-cite-path-or-refuse-ontology-checks]]
- 自学习元知识图：[[self-learning-agent-meta-knowledge-graph]]
- 合成语料坍缩门禁：[[ai-content-homogenization-model-collapse]]

本周：在 M12 写一条「缺证据拒答」样例进个人知识页，并点名交付物里的运行时 KB 检查项。

---
> 方法与溯源见 [/colophon](/colophon) · 课程规范层与事实门禁见 **M2 / M4 / M12 单元**
`,
};
