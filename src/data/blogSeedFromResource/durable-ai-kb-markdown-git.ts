import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M1/M2/M4 与个人知识库/哲学研究平台实践整理的耐用 Markdown + Git 知识库设计 */
export const DURABLE_AI_KB_MARKDOWN_GIT_POST: BlogPostRecord = {
  slug: "durable-ai-knowledge-base-markdown-and-git",
  title: "用 Markdown 与 Git 搭一座耐用的 AI 知识库：目录契约、陈述分级与确定性校验",
  subtitle: "检索只能找回碎片，不能维持记忆——如何把不可篡改的证据、可修订的综合与 Agent 协议分开",
  summary:
    "普通 RAG 每次提问现拼片段，结论聊完就散、纠偏从不留存。结合我在课程 M1/M2/M4 与个人知识库（Personal Vault）、哲学研究平台中的分层实践，本文展示如何用 10-inbox 到 90-archive 的变更契约隔离原始证据与可改综合，用陈述分级阻止模型压缩失真，并用确定性脚本跑通结构校验。",
  contentType: "article",
  status: "published",
  version: "v1.3",
  publishedAt: "2026-12-14",
  updatedAt: "2026-12-15",
  readingMinutes: 12,
  series: "第二大脑与本地知识工程",
  changelog: [
    "v1.3 (2026-12-15)：补入 X 上 AGENTS.md 与知识库分流：规则≤200 行，runbooks/decisions 按 grep 友好拆文件。",
    "v1.2 (2026-12-14)：补入 Karpathy 2026-04-02 在 X 上的 LLM 知识库操作记录：raw 目录、约 100 篇 / 40 万词的索引阈值，以及查询回写不能进入证据目录。",
    "v1.1 (2026-12-14)：结合课程个人知识库（Personal Vault）与哲学研究平台实践重写，去除外部平台标记。",
    "v1.0 (2026-12-14)：首发耐用 Markdown + Git AI 知识库设计方案。",
  ],
  tags: ["个人知识库", "Markdown", "Git", "AGENTS.md", "确定性校验"],
  relatedModuleIds: ["m1", "m2", "m4"],
  relatedCaseIds: [],
  editorialKind: "curated_til",
  maturityStage: "evergreen",
  sourceOrigin: "seed",
  coverImageUrl: "/assets/blog/durable-ai-kb-3layer-zh.svg",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 Personal Vault 双层隔离与哲学研究平台原典防幻觉实践",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程将只读来源快照与个人可改笔记按版本锚点隔离，避免权威更新覆盖个人复盘",
    },
    {
      type: "paper",
      label: "Andrej Karpathy：LLM Wiki Proposal（2026-04-04）",
      url: "https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f",
      note: "在原始资料与用户之间维护持久互联 Markdown Wiki 的参考提案",
    },
    {
      type: "paper",
      label: "X：Andrej Karpathy《LLM Knowledge Bases》（2026-04-02）",
      url: "https://x.com/karpathy/status/2039805659525644595",
      note: "raw/ 编译成 Markdown wiki；约 100 篇文章、40 万词时靠索引和短摘要即可，查询结果再归档回 wiki",
    },
    {
      type: "paper",
      label: "X：@Arindam_1729《How I give every coding agent the same memory》",
      url: "https://x.com/Arindam_1729/status/2112892916159111359",
      note: "2026-10-21。AGENTS.md 只放每会话都真的规则（宜<200 行）；runbooks/decisions/api/incidents 按主题拆文件，先给 grep 再给 Agent",
    },
  ],
  seoTitle: "Markdown + Git 耐用 AI 知识库：目录契约与确定性校验",
  seoDescription:
    "阐明检索与记忆的本质区别，给出原始证据与综合结论分离的目录变更契约、五类陈述分级、AGENTS.md 协议及向量检索引入阈值。",
  seoKeywords: ["AI知识库", "Markdown", "Git", "LLM Wiki", "AGENTS.md"],
  geoDirectAnswer:
    "搜索只是导航层，不应悄悄变成事实层。耐用的 AI 知识库必须把「不可静默改写的原始证据（sources）」与「随新证据修订的综合结论（knowledge）」隔离，并用 AGENTS.md 协议与确定性校验脚本管住 Agent 的每次写入。",
  geoKeyTakeaways: [
    "不可修订的结论会变成教条，可任意篡改的证据会毁掉审计轨迹——目录树首先定义的是变更契约",
    "最隐蔽的模型错误是压缩失真：经过三次改写，作者观点被总结成已验证事实，假设丢掉了不确定性标签",
    "语义审校归模型，机械校验（必填字段、重号 ID、断链、漏编索引）必须交给确定性代码",
    "第一天不需要向量数据库：只有当索引难以导航、词汇错配或关系查询成为核心时，再叠加可重建的检索层",
  ],
  faqItems: [
    {
      question: "耐用的 Markdown Wiki 会取代 RAG 吗？",
      answer:
        "不会。Wiki 保存跨对话留存的结论、关系与未解决分歧，RAG 负责在语料变大时于查询阶段找回相关原料。两者互补：Wiki 是持续维护的认知层，检索是可随时重建的导航层。",
    },
    {
      question: "为什么第一天不建议直接上复杂的本体和向量库？",
      answer:
        "第一天建起的庞大本体往往只是伪装成准备工作的维护账单。先用极简前端元数据（id、type、status、created、updated、tags）和索引文件起步，等真正出现词汇错配、重复页面或索引过大时再引入向量检索。",
    },
    {
      question: "多个 AI Agent 同时编辑同一个 Git 知识库安全吗？",
      answer:
        "当仓库明确了命名规范、引用出处、只追加日志与修改边界，并配合 Git 分支/Diff 审阅与确定性检查时，协作会稳定得多。但 Git 不能替代备份策略，高影响变更仍需人工复核。",
    },
  ],
  wikilinks: [
    "from-okf-knowledge-base-to-local-knowledge-brain",
    "google-okf-open-knowledge-format-v03",
    "enterprise-knowledge-operating-system-governed-model",
    "harness-engineering-nextjs-nestjs-repo-practice",
    "why-ai-coding-stalls-at-70-percent",
  ],
  bodyMarkdown: `## 一、检索能找回片段，但不能维持记忆

多数 AI 文档工具遵循同一种套路：上传文件、提问时召回相关分块、让模型现场拼出答案。

这很有用，但极易被误当成“长期记忆”。如果一个问题横跨五份文档，系统每次被问到都要重新拼一遍。答案或许不错，可综合出来的结论往往随聊天记录一起消失——今天发现的矛盾下个月还得重新发现，修正过的解释也留不到下一次回答里。

2026 年 4 月 Andrej Karpathy 在 *LLM Wiki* 提案中给出另一条思路：在原始资料与人之间维护一层持久、相互链接的 Markdown Wiki。新资料进来时，Agent 不只是建索引，还要更新主题页、补交叉引用、记下分歧并修订既有结论。

**检索是导航层，不应该悄悄变成事实层。**

## 二、耐用的 AI 知识库靠目录定义“变更契约”

我在课程 **M2 / M4** 里教大家搭本地知识库时，从来不是从搜索框开始，而是从一棵带编号的目录树开始：

\`\`\`text
10-inbox      粗糙、未核验的临时摘录
20-sources    不可被静默改写的原始证据
30-knowledge  随新证据出现而持续修订的综合结论
40-projects   目标、约束与当前执行状态
50-research   待解问题、竞争解释与证据缺口
60-writing    草稿与公开发布记录
70-investing  观察、论点与资金决策
80-logs       只追加（append-only）的变更、决策与交接记录
90-archive    留作历史存档的非活跃材料
\`\`\`

分这些文件夹不是为了“整洁”，而是为了**给不同数据立下不同的变更契约**。一条零散对话可以不完整；一份来源记录必须忠实保留当时看到的内容；一份综合页必须保持可编辑，因为新证据可能推翻旧看法；一条日志则绝不能因为事后结果不好看而被改写。

**不可修订的结论会变成教条，可任意篡改的证据会毁掉审计轨迹。** 这种区分比选哪家大模型或哪款笔记软件重要得多。

## 三、三层最小骨架与“压缩失真”防线

![用 Markdown 与 Git 搭耐用 AI 知识库：三层目录与变更契约](/assets/blog/durable-ai-kb-3layer-zh.svg)

把复杂结构收拢，底层只有三层：**原始来源（raw sources）→ 持续维护的知识（maintained knowledge）→ Agent 协议（agent schema）**。

\`\`\`mermaid
flowchart LR
  Raw["raw sources（只读原始证据）"] -->|抽取与引用溯源| Wiki["maintained knowledge（可修订综合页）"]
  Proto["AGENTS.md + YAML Frontmatter"] -->|约束陈述分级与目录契约| Wiki
  Wiki --> Check["确定性脚本检查（ID / 路径 / 索引）"]
  Check --> Git["Git 版本审计与长期保存"]
\`\`\`

其中最容易被忽略的是 **Agent 协议**（放在 \`AGENTS.md\` 与每页极简 YAML Frontmatter 中，包含 \`schema\`、\`id\`、\`type\`、\`status\`、\`visibility\`、\`created\`、\`updated\`、\`tags\`、\`confidence\`）。没有协议时，每个新会话都在重新瞎猜规则，结果必然是页面重号、命名漂移和丢链接。

协议里还强制区分五类陈述，专门用来防备一种最隐蔽的模型失误——**压缩失真**（作者的个人观点经过三轮改写，被模型总结成了“已证实的事实”；试探性假说丢掉了不确定性标签）。我们在做 **哲学研究平台** 时也强制执行“界定 → 论点 → 反驳 → 原典出处”的分层，把这五类标签显式标出来：

- **Fact（事实）**：有原始来源直接支撑；
- **Inference（推断）**：从一条或多条事实推导出的结论；
- **Hypothesis（假说）**：仍待更多证据验证的判断；
- **Opinion（观点）**：明确的主观评价；
- **Decision（决策）**：带上下文与日期的选定动作。

此外，引文链接也必须能精确审计。如果只链接到一个人的主页或 Gist 列表总页，读者根本不知道哪一段支撑了结论。正确做法是精确链接到具体条目（如具体的 LLM Wiki Gist），并单独建来源卡记下作者、创建日期、访问日期、抓取方式与局限。**参考文献列表不等于证据溯源。**

## 四、语义审校与确定性检查各管一摊

自然语言提示词擅长做编辑判断（来源可信吗？摘要有没有抹掉分歧？结论过时了吗？），但用它去抓机械错误既慢又贵。我们通常用轻量脚本（如标准库 Python 工具配合 \`make verify\`）跑单元测试与结构检查：

- 是否缺少必填元数据字段；
- 是否存在重复 \`id\`；
- 相对路径链接是否失效；
- 文件是否放错了目录类型；
- 是否漏掉编入索引页。

检查通过不代表结论正确，只证明结构不变量成立。**语义判断留给模型与人，机械门禁交给确定性代码。**

## 五、何时才应该引入向量检索

**不要在第一天就上向量数据库。** 在中小规模下，一张索引表加全文搜索已经够用，过早搭建的复杂本体往往只是“伪装成准备工作的维护账单”。只有当你能明确说出下面五种反复出现的故障之一时，再把 BM25、嵌入检索或图数据库作为**可随时重建的加速层**叠上去：

1. 明明知道存在，却反复找不到；
2. 索引目录大到人工与 Agent 都难以遍历；
3. 词汇不匹配导致关键词搜索失效；
4. 近似重复的页面不断冒出来；
5. 跨节点关系查询成为核心工作流。

## 六、结合课程个人知识库的落地对照

在个人知识库（Personal Vault）与团队规范设计上，这与课程 [[why-ai-coding-stalls-at-70-percent]] 的双层记录法以及 [[from-okf-knowledge-base-to-local-knowledge-brain]] 的实践完全合拍：**把可读、可 diff 的 Markdown 与 Git 留作事实底座，把索引和检索当成可替换的外壳。** 真正衡量 AI 知识库价值的，从来不是第一天生成了多少页，而是半年后它能否保住证据、修正错误结论，并让下一轮对话接在依然可审计的工作之上。

## 七、对照：Karpathy 的操作记录，以及不能照搬的一句

2026 年 4 月 2 日，[Andrej Karpathy 在 X 上的帖子](https://x.com/karpathy/status/2039805659525644595)比两天后的 Gist 提案更像一份工作日志。它把“什么时候还不必上向量库”校准到一个具体规模：

- 原始资料进 \`raw/\`。网页用 Obsidian Web Clipper 存成 Markdown，相关图片也下到本地，方便模型按路径引用，而不是只留一个会过期的外链。
- 模型增量编译出 wiki：每份原料的摘要、反向链接、概念页。他很少亲手改这些编译页。
- 他手头一份研究 wiki 大约 **100 篇文章、40 万词**。到这个规模，模型自己维护索引和短摘要，就能读到相关材料。他原本以为必须上复杂 RAG。
- 问答结果不留在终端里。答案写成新的 Markdown、幻灯或图，再归档回 wiki，于是每一次探索都叠进库里，而不是随聊天窗口消失。
- 另外跑一轮模型“体检”：找前后不一致、补缺失、提名值得新写的文章。查询变大时，他先用一个很小的本地搜索做成 CLI，交给模型当工具，而不是先换向量库。

帖子里有一句只适合个人研究草稿：**“我几乎不直接改 wiki，它是模型的领地。”** 草稿阶段这样能加快编译。要审计的知识库里，\`20-sources\` 的原始证据仍由人拥有，保持不可静默改写。模型可以起草 \`30-knowledge\` 的综合页；Fact、Inference、Hypothesis 的标签和来源卡仍由人和协议升格。查询结果回写进综合页。证据目录保持只读。

这和第五节的阈值是同一条线：一百篇文章量级，先把索引、来源契约和陈述分级做硬；等词汇错配或目录大到走不动，再把向量库当作可重建的加速层。全景上这套编译循环处在哪一代知识系统里，见 [[evolution-of-ai-knowledge-systems-harness-and-wiki]]。

## 八、对照：规则进 AGENTS.md，知识进可 grep 的目录

目录契约写清「谁能改什么」之后，还要防止把整本 runbook 塞进 \`AGENTS.md\`。[@Arindam_1729 2026 年 10 月 21 日的长文](https://x.com/Arindam_1729/status/2112892916159111359)把分流写死：**不是每会话都为真的东西，就不该进 \`AGENTS.md\`**。部署手册、某次迁移备注、两个 API 怪癖进了指令文件，连「只改个变量名」的会话也要付上下文税。作者把 \`AGENTS.md\` 收成构建/测试、约定、Never，外加一节「知识在哪」的指针；厂商建议单文件大约 **200** 行以内。知识本身拆成 \`runbooks/\`、\`decisions/\`、\`api/\`、\`incidents/\` 与 \`glossary.md\`——Agent 靠搜索，不靠浏览；一题一文件，关键词放进文件名与首段。验收标准也很土：两个仓库、两个 Agent 问同一句「支付 API 重试策略是什么」，必须 grep 到同一路径。接到第二节变更契约：\`20-sources\` 与 \`30-knowledge\` 是变更权；\`AGENTS.md\` 只负责告诉 Agent 去哪搜、什么不许猜。跨客户端共享同一份记忆的落法见 [[agents-md-rules-vs-shared-knowledge-memory]]。

---
> 方法与溯源见 [/colophon](/colophon) · 课程个人知识库双层规范见 **M1 / M2 / M4 单元**
`,
};
