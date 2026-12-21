import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M2/M4/GEO：研究报告要先有证据账本与引用核对，再谈文笔 */
export const RESEARCH_EVIDENCE_LEDGER_CITATION_PASS_POST: BlogPostRecord = {
  slug: "research-evidence-ledger-citation-pass",
  title: "研究 Agent：先写证据账本，再跑引用核对；流畅答案不算研究",
  subtitle: "目标不是多读几页，而是少交无支撑声称；搜索片段不是引用",
  summary:
    "带浏览器的流畅总结常把搜索摘要、过期页与模型补全缝成「像研究」。结合课程 M2/M4 与 GEO 拒答纪律，对照 X 上研究工程长文与多代理研究设置：证据账本、声称状态、矛盾与时效检查，以及独立 citation pass——说明研究报告必须能指出打开过的原文段落。",
  contentType: "article",
  status: "published",
  version: "v1.0",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-15",
  readingMinutes: 10,
  series: "Agent 记忆与长程上下文",
  changelog: [
    "v1.0 (2026-12-15)：首发。对照 X 上证据账本与 citation pass，接到 GEO cite-or-refuse 与缺证据门禁。",
  ],
  tags: ["研究Agent", "证据账本", "引用核对", "GEO", "拒答"],
  relatedModuleIds: ["m2", "m4", "m12"],
  relatedCaseIds: ["geo"],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 GEO 缺证据待核验与 M2/M4 事实约束",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程要求答案可追溯；无路径或未打开源不得当作已引用证据",
    },
    {
      type: "paper",
      label: "X：@0xjmori《Research Engineering: Build an AI Research Machine》",
      url: "https://x.com/0xjmori/status/2112164048766668923",
      note: "2026-10-19。六阶段流水线；证据账本；Supported/争议/未核验/过期；搜索摘要不是引用；评 Support/Coverage/Freshness 等",
    },
    {
      type: "paper",
      label: "X：@undefinedKi《How to build an AI agent》研究设置与 citation pass",
      url: "https://x.com/undefinedKi/status/2108911763257254302",
      note: "2026-10-10。并行子代理交压缩摘要；独立 citation 代理核对声称与来源；内部评测约 +90.2%，约 15× token",
    },
  ],
  seoTitle: "研究 Agent：证据账本与 citation pass",
  seoDescription:
    "说明如何用证据账本、声称状态与独立引用核对，把流畅带链接的答案升级为可审计研究报告，并接到 GEO 拒答纪律。",
  seoKeywords: ["研究Agent", "证据账本", "citation", "GEO", "引用"],
  geoDirectAnswer:
    "研究 Agent 的产出必须以证据账本为中心——每条事实声称挂到打开过的原文段落，并标支持/争议/未核验/过期。搜索摘要不能当引用；独立 citation pass 负责丢掉无支撑句。缺证据就拒答或标待核验。",
  geoKeyTakeaways: [
    "目标是减少无支撑声称，不是最大化打开页数",
    "账本字段：声称、来源、段落、状态；报告只写账本撑得住的句子",
    "独立 citation pass 可显著抬升评测，但 token 可能到十余倍——按问题价值启用",
    "与 GraphRAG cite-or-refuse、ACL 预过滤同一条证据纪律",
  ],
  faqItems: [
    {
      question: "两源矛盾时怎么办？",
      answer:
        "写入账本为 contested，在报告里单独列出分歧，禁止揉成一句「共识」。需要裁决时写清裁决规则与日期，而不是让模型默默选边。",
    },
    {
      question: "每次研究都要上多代理 + citation 吗？",
      answer:
        "不必。高风险、对外、要归档的问题才上满配；日常查事实可用单代理 + 账本最小字段。成本账要单独算。",
    },
    {
      question: "和私有知识库问答什么关系？",
      answer:
        "同一原则：先检索授权证据，再生成；无片段则拒答。外网研究多了「打开原文」与「时效/矛盾」两维。",
    },
  ],
  wikilinks: [
    "graphrag-cite-path-or-refuse-ontology-checks",
    "geo-private-kb-acl-tombstone-qa",
    "legal-rag-that-can-say-i-dont-know",
    "long-run-context-offload-compaction-middleware",
  ],
  socialLinks: {
    wechat: "/blog/research-evidence-ledger-citation-pass",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：流畅 + 链接 ≠ 研究

你问模型一个行业或论文问题，几秒后得到干净结论和「像样」的链接。点开才发现：一条只是搜索结果页；一条原文从没说过那句话；一条半年前已过时。模型把它们缝好，再用一句听起来像研究的话填洞。

课程 **M2/M4** 与 **GEO** 的纪律是：没有授权证据就不得当默认答案。外网研究同理——**目标不是让 AI 多读几页，而是让它少交无支撑声称。**

## 二、对照：六阶段 + 证据账本

[@0xjmori 2026 年 10 月 19 日的长文](https://x.com/0xjmori/status/2112164048766668923)把研究工程写成模型无关流水线：

\`Brief → Plan → Retrieve → Evidence ledger → Claim review → Sourced report\`

关键约束：

- **搜索摘要是线索，不是引用。** 必须打开原文（或允许的持久快照），保留有用段落。
- **账本居中**：每条事实声称挂精确证据；状态至少区分 Supported / Contested / Unverified / Stale。
- **报告只写账本撑得住的话**；其余标未知或拿掉。未打开的页面不得生成引用。
- **评测维度**分开打：Support、Coverage、Freshness、Contradictions、Calibration、Efficiency。错误要按类型记（例如「两条声称只引用通稿、没打开论文」），才能改具体环节。
- **固定小题集**保存查询、源 ID 与最终声称；改提示、搜索、模型或检索规则后整集回跑——否则更快的版本可能更不准，你还不知道。

这与 [[graphrag-cite-path-or-refuse-ontology-checks]] 的「有路径才作答」同构：图上是路径，研究上是**打开过的段落**。

\`\`\`mermaid
flowchart LR
  Brief["研究问题 Brief"] --> Plan["拟定检索计划"]
  Plan --> Read["打开原文段落（非仅摘要）"]
  Read --> Ledger["写入证据账本（Supported / Contested / Unverified / Stale）"]
  Ledger --> Pass["独立 Citation Pass 核对引用"]
  Pass --> Report["只输出账本支撑的结论"]
\`\`\`

\`\`\`depth-lens
:::axiom
搜索摘要只是线索，打开过的原文段落与证据账本才是研究结论的唯一合法来源。
:::mechanism
在检索与成稿之间强制插入结构化证据账本和独立的 citation pass，所有未打开原文或处于 Contested/Unverified 状态的论断一律不得写入最终结论。
:::evidence
对照实验显示，加入规划与独立引用核对的多阶段研究流程相对单次强模型调用效果提升约 90.2%，同时日常任务可降级为「单代理 + 最小账本」控本。
\`\`\`

## 三、对照：并行研究 + 独立 citation pass

[@undefinedKi 2026 年 10 月 10 日的长文](https://x.com/undefinedKi/status/2108911763257254302)里的研究设置更「贵」也更硬：

- Lead 规划并落盘计划；
- 并行子代理各搜一个角度，**只交短摘要**；
- **单独的 citation 代理**在最后把每条声称对到来源；
- 文中转述 Anthropic 内部口径：相对单 Opus，约 **+90.2%**；代价约 **15×** token，且 token 用量 alone 解释了约 **80%** 的表现差。

课程落地：高价值问题才上满配；日常用「单代理 + 最小账本」。子代理摘要之后，父上下文仍要能回读原文——见 [[long-run-context-offload-compaction-middleware]]。

## 四、GEO / 私有库对照清单

| 研究 Agent | GEO / 私有问答 |
| :--- | :--- |
| 打开原文段落 | 检索已授权切片 |
| 账本状态：支持/争议/未核/过期 | 缺证据 → 待核验或拒答 |
| citation pass 丢掉无支撑句 | 代码校验 cite 路径 |
| 矛盾单独列出 | Tombstone / 时效字段 |

权限仍走 [[geo-private-kb-acl-tombstone-qa]]：**检索前 ACL**，不是召回后再让模型「注意保密」。法律场景的「宁可说不知道」见 [[legal-rag-that-can-say-i-dont-know]]。

最小验收：抽 20 个问题，人工点开引用——**声称是否被段落直接支持**；不过关的句子比例进周报，而不是只看「有没有链接」。

---
## 本周练习

打开 **runtime-kb-rag** / GEO 答疑路径：写一条无出处声称，确认必须进「待核验」或拒答；对照 [[geo-private-kb-acl-tombstone-qa]]、[[legal-rag-that-can-say-i-dont-know]]、[[from-rag-to-oag-ontology-discipline]]。

---
> 方法与溯源见 [/colophon](/colophon) · 证据与拒答见 **M2 / M4 / GEO**
`,
};
