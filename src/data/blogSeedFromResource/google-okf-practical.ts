import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M2/M4/M13-Eng 与 GEO 事实资产实践整理的 Google OKF v0.3 工程指南 */
export const GOOGLE_OKF_PRACTICAL_POST: BlogPostRecord = {
  slug: "google-okf-open-knowledge-format-v03",
  title: "Google OKF v0.3：把领域知识打成可交换的知识包",
  subtitle: "小 bundle、安全读取、信任档与认证计算，与 RAG 分工后用冻结题集验收",
  summary:
    "Agent 取到正确段落仍可能答错：口径、政策时效与未批准计算都会翻车。OKF 用带 YAML Frontmatter 的 Markdown 打包定义、出处、审阅、新鲜度、生命周期与已批准计算契约。结合我在课程 M2/M4 与 GEO 事实库中的实践，本文拆开小 bundle 结构、路径禁逃逸读取、信任档推导、认证计算与 RAG 混用，以及生产试点节奏。",
  contentType: "article",
  status: "published",
  version: "v1.5",
  publishedAt: "2026-12-13",
  updatedAt: "2026-12-15",
  readingMinutes: 15,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.5 (2026-12-15)：补入 X 上知识图工作流：文档稳定 ID、边带证据跨度、不足则指出缺口而非猜测。",
    "v1.4 (2026-12-14)：补入 X 上的声明—证据版本：过期先由确定性比对标出，整页核完才标已验证。",
    "v1.3 (2026-12-14)：结合课程 M2/M4 知识资产规范与 GEO 事实库实践重写，去除外部平台标记。",
    "v1.2 (2026-12-14)：补充小 bundle、安全读取、认证计算与评测。",
    "v1.1 (2026-12-14)：补充 Google Cloud v0.3 信任档、生命周期与扩展规则。",
    "v1.0 (2026-12-13)：首发 OKF v0.3 工程实践笔记。",
  ],
  tags: ["OKF", "知识包", "出处追踪", "认证计算", "Agentic RAG"],
  relatedModuleIds: ["m2", "m4", "m13-eng"],
  relatedCaseIds: ["geo"],
  editorialKind: "curated_til",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M2 / M4 知识包契约与 GEO 真实事实库实践",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程与 GEO 事实库均采用 Markdown + Frontmatter 元数据记录出处、版本与核验状态",
    },
    {
      type: "paper",
      label: "Google Cloud：Introducing OKF v0.3（2026-11-18）",
      url: "https://cloud.google.com/blog/products/data-analytics/introducing-okf-v0-3",
      note: "规范版本与信任档规则官方出处",
    },
    {
      type: "repo",
      label: "open-knowledge-format 规范仓库",
      url: "https://github.com/open-knowledge-format/open-knowledge-format",
      note: "规范、样例、reference agent、validator 与 okf-generate / okf-consume",
    },
    {
      type: "paper",
      label: "X：@colifran_《Building Self-Correcting Memory in OpenWiki》",
      url: "https://x.com/colifran_/status/2092280107033616451",
      note: "2026-08-26。每条声明绑证据版本，源文件变了就标过期；OKF 前言只带可携带的信任摘要，细粒度版本留在侧车",
    },
    {
      type: "paper",
      label: "X：@beamnxw《Local inspectable knowledge-graph workflow》",
      url: "https://x.com/beamnxw/status/2125708336100421923",
      note: "2026-11-25。文档稳定 ID；关系带 source/predicate/evidence；作答须展示支撑路径，图不足则列缺口不猜",
    },
  ],
  seoTitle: "Google OKF v0.3：知识包、认证计算与 RAG 混用",
  seoDescription:
    "据完整 walkthrough 说明 OKF 小 bundle、路径禁逃逸读取、信任档与新鲜度、认证计算收据，以及与 RAG 混用时如何用冻结题集验收，避免把格式当成检索引擎。",
  seoKeywords: ["OKF", "Open Knowledge Format", "认证计算", "知识包", "信任档"],
  geoDirectAnswer:
    "OKF 不是「更好的 RAG」。它是可交换的策展含义层——定义、出处、审阅、生命周期与已批准计算对人和 Agent 都可见。RAG 仍负责在大量未策展语料里找证据，重要数字应走确定性执行与可核验收据。",
  geoKeyTakeaways: [
    "三件工作要分开：策展含义、证据发现、批准过的执行。OKF 主要服务前两者的可交换表示与计算契约",
    "读取器必须禁路径逃逸、保留未知扩展键，并用「当前」核验推导信任档（过期不等于错误，只表示该再核）",
    "试点宜小：选一个高歧义域、五到十个概念做权限感知读取，对照现有 RAG，认证计算只先上一条代价高的指标",
  ],
  faqItems: [
    {
      question: "OKF 会取代向量数据库吗？",
      answer:
        "不会。规范与 walkthrough 都写明：OKF 是格式，不是搜索引擎或向量库，也不规定存储、服务与查询基础设施。",
    },
    {
      question: "校验器通过就等于定义正确吗？",
      answer:
        "不等于。校验只查格式一致性，不能证明定义真实、来源权威、SQL 安全或答案有据。通过结构门禁后，仍要领域审阅与应用测试。",
    },
    {
      question: "认证计算证明了什么、没证明什么？",
      answer:
        "证明「这次运行是否由批准过的计算、带声明参数产出」。不证明度量定义是否明智、仓数据是否完整、提问是否正确，或执行器是否安全沙箱。认证失败就不要把数值当已核验结果展示。",
    },
  ],
  wikilinks: [
    "from-rag-to-oag-ontology-discipline",
    "nvidia-auto-ontology-enterprise-agents",
    "why-ai-coding-stalls-at-70-percent",
    "ontology-agent-which-parts-need-llm",
  ],
  bodyMarkdown: `## 一、段落找对了，答案仍可能错

有人问「上个月毛利率多少？」系统需要的不只是语义相近的段落，还要知道：当前定义、成本包含什么、谁批准、数据源是什么、审阅后又是否改过、哪条计算被授权产出这个数。

RAG 能找回讨论这些事的文档。缺口在于事实常散落在 wiki、SQL 注释、表格、提示词与看板说明里。OKF 把知识制品写清楚、可链接：**一个概念一个 Markdown 文件**，Frontmatter 给机器读元数据，正文给人读说明、示例与链接。

当前规范为 **OKF v0.3**（2026-11-18）。\`type\` 是每个概念唯一必填字段。未知类型应作通用概念接受，并允许未知扩展字段，避免读者被迫齐步升级。

我们主张：没有出处与计算契约的「知识片段」，不应直接进入对外 Agent 的确定性回答路径。

## 二、它是什么，不是什么

把知识应用拆成三件工作：

1. **策展含义**：本组织里「活跃客户」「毛利率」「政策一」指什么
2. **证据发现**：大集合里哪些段落支撑某个答案
3. **执行**：该跑哪条批准过的工具或查询、输入是什么、如何核对结果

OKF 主要是策展含义与关系的可交换表示，也可描述受认可计算及其认证所需证据。RAG 是提问时找相关证据的检索模式。二者可并存，职责不同。

需要可读、可版本化的概念时，用 OKF 替代一堆无结构提示笔记或厂商专用目录导出。不要把它当成在大型、持续变化的档案上做语义搜索的替代品。规范把存储、服务与查询留给实现方。

官方入口：[v0.3 公告](https://cloud.google.com/blog/products/data-analytics/introducing-okf-v0-3)、[规范仓库](https://github.com/open-knowledge-format/open-knowledge-format)。

## 三、先搭一个小知识包

用虚构零售商 Acme（名称与数字均为示意）来说明，目录可简化为：

\`\`\`text
acme-retail-okf/
├── index.md
├── metrics/（revenue.md、gross-margin.md …）
├── policies/margin-standard.md
└── computations/gross-margin-month.md
\`\`\`

根 \`index.md\` 带 \`okf_version\`、\`description\`、\`license\`，供 Agent **渐进披露**：先读一句话再决定是否打开每个概念。

度量示例要点（Gross Margin）：

- \`type: Metric\`，\`status: stable\`
- \`generated\` 与 \`verified\` 分开记录，演员用 \`human:…\`
- \`stale_after\` 给绝对过期点
- \`sources\` 链到政策文件，路径在 v0.3 相对**概念文件所在目录**，以 \`/\` 开头则相对 bundle 根
- 正文写清定义，并规定：**回答报表毛利率时用批准过的计算，不要现场发明新 SQL。**

政策单独成文件，便于独立审阅。Markdown 链接是有向、无类型关系——旁边文字说明「由……定义」「与……关联」，父子层级只由目录树给出。

消费者**不得**读取解析后逃出 bundle 根的本地路径。旧 v0.2 包有兼容回退，故应声明版本并实现正确解析器。

## 四、参考仓库与「校验≠真理」

官方仓库含规范、样例、reference agent、可视化与 Agent Skills。README 写明 agent / visualizer 是让格式可感的示例，**不是**每个消费者的必装运行时。

可选 \`reference_agent enrich\`（BigQuery / web seed）可帮搭 starter bundle，但是概念验证。生成概念在当业务知识前必须审阅。validator 通过只是**结构门禁**：不能证明定义真、来源权威、SQL 安全或答案有据。通过后仍要领域审阅与应用测试。

## 五、安全读取与检索关系

教学级 Python 读取器应使用 PyYAML 解析 Frontmatter、跳过无 \`type\` 的保留文件（如 \`index.md\` / \`log.md\`）、拒绝逃出 bundle 根的本地路径。这不是官方 SDK。生产读取器还要支持完整 YAML 1.2、Markdown 链接解析、畸形字段处理，以及对照现行规范的测试。Agent 编辑文件时**不得默默丢掉**未知扩展键。

OKF **不规定搜索**。小包可先用透明词面匹配，便于检查为何命中，语料与查询模式上去后再上成熟关键词或向量索引。取到度量后，跟随链接到政策与计算：解析 Markdown 链接，用路径禁逃逸函数解析本地目标，只把**有界邻域**放进模型上下文。

有用的上下文包应包含：概念 ID、定义、来源链接、状态、新鲜度、信任档，以及相关概念短摘。要求模型引用概念 ID，若 bundle 缺少当前定义则弃权。这样证据可检查，而不必把每个文件塞进提示。弃权纪律可对照 [[ontology-agent-which-parts-need-llm]]。

## 六、信任档、新鲜度与生命周期

生成与核验分开记录。核验「当前」当且仅当其时间戳 ≥ \`generated.at\`（或没有生成时间）。消费者由当前事件推导信任档：无事件 → unverified，仅非人演员 → machine-confirmed，有当前 \`human:\` → human-reviewed。人审之后 Agent 再改，内容需再审。

新鲜度与信任分开：\`stale_after\` 到点即 stale——**过期不等于错误**，只表示该再核。生命周期分 \`draft\`、\`stable\`、\`deprecated\`，废弃概念可带 \`superseded_by\` 转发。

切勿把这些信号当成授权：人审文件仍可能含当前用户无权看的数据。加载进模型上下文前必须先做访问控制。

## 七、重要数字走认证计算

**Attested Computation** 描述受认可计算、运行时、类型化参数、执行器说明、期望收据字段与确定性 attester。OKF **不跑查询**——消费者执行，再核验证据。Agent 只提供允许的参数值，**不得改写**批准过的查询。

执行器返回收据。无 LLM 的确定性 attester 检查：执行查询是否匹配批准计算与声明参数，结果是否对上权威作业输出。认证失败就不要把数值当已核验结果展示。

认证回答的是：「这次运行是否由批准过的计算产出？」不回答定义是否明智、仓是否完整、提问是否正确、执行器是否安全沙箱。完整运行时协议与 attester ABI 在现行规范里仍属延后项。

\`\`\`mermaid
flowchart LR
  Bundle["OKF v0.3 知识包（概念 + 信任档 + 新鲜度）"] --> ACL["前置访问控制过滤"]
  ACL --> Path["路径防逃逸解析与有界邻域加载"]
  Path --> Query{"涉及关键数值计算？"}
  Query -->|是| Exec["消费端执行批准查询并生成收据"]
  Exec --> Attest["无 LLM 确定性 Attester 核验"]
  Query -->|否| Cite["模型仅引用概念 ID，缺定义则弃权"]
\`\`\`

企业语义目录路径另见 [[nvidia-auto-ontology-enterprise-agents]]，生成服从规范层见 [[from-rag-to-oag-ontology-discipline]]。

## 八、与 RAG 混用、评测与上线

多数团队应先测**混用**，再谈替换现有 RAG：策展概念管定义与关系，RAG 在大量流动文档里找证据。工程模式是先授权、取概念与段落、权威数字走确定性执行，再据证据生成答复。

- **OKF 更适合先查**：术语含义、当前政策、两资产如何关联、哪条计算获批
- **RAG 更适合**：答案依赖成千上万尚未策展成概念的工单、合同、报告、PDF、邮件
- **两者一起用**：定义需要新鲜支持证据时

验收不要靠 demo 或「有了格式」。要准备固定题集：直接题、歧义术语、过期概念、废弃定义、冲突文档、未授权请求、语料答不了的题。同一题集对照「仅文档 RAG / 仅 OKF / 混用」，量正确率、来源覆盖、引用精度、过期答比率、有用弃权、策略违规、延迟与成本。数字题还应故意改查询，测 attester 是否拦住。没有可复现测试与公开题集、模型、检索设置和打分方法，就不要宣称百分比提升。

生产风险清单（摘）：钉死规范版本（1.0 前次版本可含文档化破坏），在 CI 做语法与一致性检查，保留扩展键、约束路径、信任与访问分离，审阅生成编辑，绑定参数、最小权限凭证、记收据、确定性认证，把生证据仍交给 RAG。

实用试点宜小：选一个高歧义域，写五到十个概念并链到权威来源，校验后做权限感知读取，再并排对照现有 RAG。**只对一条答错代价高的指标**再上认证计算。

## 九、在课程与项目里的落地心智

OKF 不是「更好的 RAG」。它是可移植知识层，让策展含义、出处、审阅状态、生命周期与批准计算对人和 Agent 都可见。RAG 仍更擅长在大型、无结构、持续变化的集合里找证据。我们在做 **GEO 企业事实库** 和 **课程个人知识库** 时也是这个分工：能治理的概念写成 Markdown + Frontmatter 资产，无法预先整理的证据交给检索，关键计算走带可核验收据的确定性工具。

这与 [[why-ai-coding-stalls-at-70-percent]] 同一条线：稳定含义写成可审阅资产，变化证据在提问时检索，关键计算用可检查的执行围住。

## 十、对照：把「过期」写成声明和证据版本

第六节已经写过：\`stale_after\` 到点只表示该再核，过期不等于错误。[Colin Francis 2026 年 8 月 26 日的长文](https://x.com/colifran_/status/2092280107033616451)把同一条规则落到每一句事实上。OpenWiki 在写页面时同时记下材料性声明，以及支撑它的代码和当时的版本。例如页面写“失败任务默认重试三次”，旁边就挂着对应代码。下次更新开始时，运行时先走一遍全部声明，把存下的证据版本和当前源文件比对。这一步是确定性检查，不调用模型。版本不同就标成过期：不是已经判错，而是不能再默认它仍为真。声明一直保持过期，直到有人对照当前源再核：仍成立就只刷新证据版本，不成立就把正文和证据一起改。没核完的不悄悄删掉。

可携带的是页面级摘要，不是每一条声明。文中把声明证据投影进 OKF v0.2 的 sources，用 \`generated\` 记下最后改正文的生产者，整套声明都核对、复查并落盘之后才加 \`verified\`。根索引声明 \`okf_version: "0.2"\`。细粒度声明和精确证据版本留在侧车里，Markdown 前言只暴露一份标准信任摘要。课程包用的是 v0.3 信任档，分工相同：前言让别的工具读得懂这份文档现在可不可信，逐条版本不必塞进每一份交换包。

作者用同一段提交回放做了对照，这是他们自己的评测，不是第三方榜单。没有声明运行时时，过期声明 80 条、幻觉 15 条；加上之后过期降到 9 条、幻觉降到 0。其中一轮在第一个检查点有 17% 的声明过期、受支持的占 77%，下一检查点过期回到 0%、受支持回到 98%。更新成本跟着代码改了多少走，不跟着库里有多少条声明走。Agent 不自己扫全库：它读到某页时，该页上仍过期的声明和正文一起出现，能核的就地核，核不完的留给下次。

## 十一、对照：稳定文档 ID、边带证据，不足就列缺口

信任档解决「这页现在能不能信」。把多份源编成可答的图时，还要管抽取与作答纪律。[@beamnxw 2026 年 11 月 25 日贴出的工作流提示](https://x.com/beamnxw/status/2125708336100421923)把可检查的知识图收成硬规则：每份源文档给**稳定 ID**；实体有 ID/名/类型/有源描述；关系带 source、predicate、target 与证据引用；**合法 schema ≠ 事实正确**。抽取时保留文档 ID 与支撑文本跨度，不支持或含糊的候选单独记账；API 失败、拒答、截断与不完整输出必须显式处理，**绝不把失败文档静默算作已处理**。别名可逆映射；不确定合并进审阅。作答只依据现有证据，展示支撑路径与引用；图不够就指出缺什么，而不是猜。评测用 held-out 题检查「被引用的路径是否真的撑得住答案」。接到 OKF：前言里的信任摘要与侧车里的声明—证据版本，就是这份「路径可核」在交换包上的投影；缺证据拒答与路径门禁展开见 [[graphrag-cite-path-or-refuse-ontology-checks]]。

---
> 方法与溯源见 [/colophon](/colophon) · 课程知识资产规范见 **M2 / M4 / M13-Eng 单元**
`,
};
