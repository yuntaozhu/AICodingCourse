import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M2/M4/GEO：图检索必须 cite 路径或拒答；本体裁判要算误报 */
export const GRAPHRAG_CITE_PATH_OR_REFUSE_POST: BlogPostRecord = {
  slug: "graphrag-cite-path-or-refuse-ontology-checks",
  title: "GraphRAG 的硬规矩：有路径才作答；本体裁判先算误报再当门禁",
  subtitle: "声称连接必须 cite 路径，否则拒答； curated 本体当检查器时，错答与正答的拦截率几乎一样差",
  summary:
    "多跳问答最容易假装有证据。结合课程 M2/M4 与 GEO 缺证据门禁，对照 X 上「cite a path or refuse」评测口径，以及本体当裁判时 18.9% 错答 / 16.8% 正答的误报研究，说明路径校验与假警报成本必须进工程账本。",
  contentType: "article",
  status: "published",
  version: "v1.0",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-15",
  readingMinutes: 9,
  series: "生产级 RAG 与企业知识层",
  changelog: [
    "v1.0 (2026-12-15)：首发。对照 X 上 cite-or-refuse 与本体检查器假警报研究，接到 GEO 拒答与 OAG 纪律。",
  ],
  tags: ["GraphRAG", "拒答", "本体治理", "GEO证据链", "引用路径"],
  relatedModuleIds: ["m2", "m4", "m12"],
  relatedCaseIds: ["geo"],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 GEO 缺证据待核验门禁与 M2/M4 事实约束",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程要求答案可追溯到已授权证据；无路径或越权片段不得进入默认回答",
    },
    {
      type: "paper",
      label: "X：@Connected_Data / @TheYotg《Parse, don't extract》cite-or-refuse",
      url: "https://x.com/Connected_Data/status/2127722669248262423",
      note: "2026-12-01。声称连接必须 cite 路径否则拒答；代码级检查拦无支撑声称与未检索页的引用",
    },
    {
      type: "paper",
      label: "X：@TheYotg《What Does an Ontology Catch?》",
      url: "https://x.com/TheYotg/status/2130986927109161180",
      note: "2026-12-10。curated 本体拦 18.9% 错答与 16.8% 正答；拦不住 MIN↔MAX 语义对换；假警报需计入成本",
    },
  ],
  seoTitle: "GraphRAG：cite 路径或拒答，本体检查先算误报",
  seoDescription:
    "说明多跳图问答为何必须用代码校验引用路径，以及把 curated 本体当裁判时假警报接近随机的研究数字，避免只加 schema 不测拦截质量。",
  seoKeywords: ["GraphRAG", "拒答", "引用路径", "本体检查", "GEO"],
  geoDirectAnswer:
    "图上的连接声称必须附可核验路径，否则拒答。把本体当答案裁判前，先测它对错答与正答的拦截率；假警报成本与漏检同等重要。",
  geoKeyTakeaways: [
    "cite a path or refuse：无支撑路径的连接声称应由代码改写为拒答",
    "评测要分开报准确率、引用精度、正确拒答与错误拒答",
    "curated 本体当检查器时，假警报可接近随机；语义对换（MIN/MAX）可能一个都抓不住",
  ],
  faqItems: [
    {
      question: "这和「会说不知道」的法律 RAG 是一回事吗？",
      answer:
        "同一拒答纪律，不同证据形状。法律 RAG 拒的是无出处段落；GraphRAG 拒的是无路径或路径未覆盖的连接声称。都要机器可拦截，不能靠模型自觉。",
    },
    {
      question: "是不是不该用本体做检查？",
      answer:
        "不是。本体仍可当规划地图与类型约束。问题在于把「schema 违规」直接当成「答案错误」时，假警报会打坏正确查询。发布前用数据摘要校验本体，并与「空结果重试」等成本对照。",
    },
    {
      question: "语料没有现成链接怎么办？",
      answer:
        "有链接/引用/分类时优先解析成边；稀疏语料才上抽取。无论解析还是抽取，作答层仍要路径或拒答。",
    },
  ],
  wikilinks: [
    "geo-private-kb-acl-tombstone-qa",
    "legal-rag-that-can-say-i-dont-know",
    "from-rag-to-oag-ontology-discipline",
    "google-okf-open-knowledge-format-v03",
    "nvidia-auto-ontology-enterprise-agents",
  ],
  socialLinks: {
    wechat: "/blog/graphrag-cite-path-or-refuse-ontology-checks",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：多跳答案最容易「看起来有出处」

GEO 与课程 **M2** 里，缺证据要待核验，不能靠模型补故事。图检索把问题换了形状：答案往往是一条路径，而不是一段更像的文字。Agent 仍会给出流畅结论，并随手点几个节点——**若代码不检查「声称的边是否真的走过」，引用就只是装饰。**

我们主张：连接类结论的最低门禁是 **cite a path, or refuse**；schema / 本体检查必须先量假警报，再当生产裁判。

## 二、对照：解析优先，声称连接必须有路径

[@Connected_Data 2026 年 12 月 1 日转述的蓝图](https://x.com/Connected_Data/status/2127722669248262423)（Year of the Graph 同步）把「语料已有链接时」的构图收成解析任务：维基式转储 → Parquet → DuckDB 边表 → 内存 CSR 跳数受限双向 BFS → BM25 找入口 → Agent 五工具搜/走/读 → 用图自身生成的多跳题评测。只读、整包加载、只需邻居与最短路时，可以先不上图数据库。

中心规则写得很短：**任何声称的连接都要 cite 路径，否则拒答。** 代码级检查会把无支撑的连接声称改成拒答，并标记「引用了 Agent 从未检索过的页」。评测分开跟踪准确率、引用精度、**正确拒答**与**错误拒答**。限制也诚实：解析边无类型，要靠读回原文核对；枢纽页路径合法但语义可能空；切片与未解析重定向会造成静默丢边；稀疏链接语料仍可能需要抽取补边。接到 [[legal-rag-that-can-say-i-dont-know]]：拒答是一等公民指标，不是失败掩饰。

\`\`\`mermaid
flowchart LR
  Q["多跳关联提问"] --> BM25["BM25 定位图入口节点"]
  BM25 --> BFS["双向受限 BFS 跳数寻路"]
  BFS --> Read["回读原文核对边语义"]
  Read --> Check{"存在完整路径且页面已检索？"}
  Check -->|是| Ans["输出结论并附完整路径引用"]
  Check -->|否| Refuse["代码级强制改写为拒答"]
\`\`\`

## 三、对照：本体当裁判，先看它拦对了多少、拦错了多少

正式 schema 常被当成「可靠裁判」。[@TheYotg 2026 年 12 月 10 日转述的研究](https://x.com/TheYotg/status/2130986927109161180)把裁判本身放上试验台：curated、数据派生、LLM 从数据摘要写成的三类本体，分别作提示上下文、答案检查器或两者兼用，在 UniProt / Rhea 等图上测多个模型。

关键数字：

- curated 本体引发的假警报，高于数据派生或掩码标识符上的 LLM 本体；
- 对真实 Agent 答案，它拦下约 **18.9%** 的错答，也拦下约 **16.8%** 的正答——精确度几乎接近随机；
- 假警报多来自 domain/range 公理与「每个词都必须已声明」；
- 三类本体都**抓不住**注入的语义对换（例如 MIN 换成 MAX）；
- 作上下文时，数据派生本体反而让 Agent 更准；
- 合并检查或把具体违规送回 Agent，未见增益；LLM 裁判能多抓错，但按其旗标重试会**弄坏更多本来正确的答案**。

建议很工程：发布前用数据摘要校验本体；开发侧把任何检查与「空结果就重试」比成本，**假警报与漏检同等入账**。接到 [[from-rag-to-oag-ontology-discipline]]：规范层值得上，但不能把「schema 红灯」默认等同于「业务答案错了」。

## 四、课程与 GEO 落地对照

| 门禁 | 拦住什么 | 实现形状 |
| :--- | :--- | :--- |
| ACL 预过滤 | 无权限片段进上下文 | 检索阶段裁剪，见 [[geo-private-kb-acl-tombstone-qa]] |
| cite-or-refuse | 无路径的连接声称 | 代码改写为拒答；统计正确/错误拒答 |
| 声明—证据版本 | 源变了仍当现行事实 | OKF / 侧车比对，见 [[google-okf-open-knowledge-format-v03]] |
| 本体检查 | 类型/公理违规 | 先测假警报；语义对换另设探针 |

可复制检查单：

\`\`\`markdown
- [ ] 连接类答案必须附 node 序列或边 ID；缺失则拒答
- [ ] 引用页 ∈ 本轮实际检索集，否则标记无效引用
- [ ] 评测报表含 correct_refusal / false_refusal
- [ ] 本体检查上线前：错答拦截率、正答误伤率、语义对换探针
- [ ] 假警报成本 ≥ 与「空结果重试」对照后再决定是否硬拦
\`\`\`

**路径是证据，schema 是地图；地图可以标错路，证据缺失时必须停。**

---
> 方法与溯源见 [/colophon](/colophon) · 课程事实门禁见 **M2 / M4 / M12 与 GEO**
`,
};
