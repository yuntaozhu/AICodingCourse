import type { BlogPostRecord } from "../blogPosts";

/** 面向 Agent 的本体论（Ontology）实战导论（对应课程 M2 / M12 与 GEO 语义层实践） */
export const ONTOLOGY_INTRO_FOR_AGENTS_POST: BlogPostRecord = {
  slug: "ontology-intro-make-agents-smarter",
  title: "让 Agent 更懂你：用咖啡店例子理解本体与图记忆",
  subtitle: "业务词、技术实体与执行轨迹三层语义层，歧义指令先查关系再猜",
  summary:
    "天天点冷萃加香草蛋白奶泡，某天只说「来杯咖啡」，Agent 却端上卡布奇诺。本体给出共享概念与规则，知识图谱存放「某人通常点什么」这类事实。进一步可做成工程团队的第二大脑：业务本体、技术本体与执行轨迹，用 Neo4j + LangGraph 一类栈落地，并用漂移检测与冻结题集做维护。",
  contentType: "article",
  status: "published",
  version: "v1.3",
  publishedAt: "2026-12-13",
  updatedAt: "2026-12-14",
  readingMinutes: 10,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.3 (2026-12-14)：补入 X 上的 SCHEMA 与别名表：先写节点类型，先消歧再画边；节点须两份独立来源才算核实。",
    "v1.2 (2026-12-14)：结合课程 M2 / M12 语义层设计与 GEO 企业系统实践，重写为主讲人第一人称视角。",
    "v1.1 (2026-12-14)：扩写三层语义层、构建步骤与维护门禁。",
    "v1.0 (2026-12-13)：首发 Agent 本体论导论。",
  ],
  tags: ["本体入门", "Agent记忆", "知识图谱", "Neo4j", "语义层"],
  relatedModuleIds: ["m1", "m2", "m4"],
  relatedCaseIds: ["geo"],
  editorialKind: "curated_til",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "case_study",
      label: "课程 M2 / M12 与 GEO 企业知识层语义实践",
      note: "从 SKU 歧义到多源系统口径统一：用属性图区分已陈述事实与推断，并控制同步成本",
    },
    {
      type: "repo",
      label: "Neo4j + LangGraph 属性图语义层（课程概念原型）",
      note: "用属性图存业务/技术/轨迹节点，边携带 source、confidence 等属性，便于验收追责",
    },
    {
      type: "paper",
      label: "X：@polydao《300 AGENTS, ONE GRAPH, AND A LOOP THAT EDITS THE LOOP》",
      url: "https://x.com/polydao/status/2096128417108287566",
      note: "2026-10-06。SCHEMA.md 先钉节点与边类型；别名表在图外；置信度低于 0.6 的候选边丢掉；节点须两份独立来源才算核实",
    },
    {
      type: "paper",
      label: "X：@cyrilXBT《How to Become a Graph Architect With Zero Experience》",
      url: "https://x.com/cyrilXBT/status/2088088373642539490",
      note: "2026-08-14。抽取、消歧、组装、查询四段；消歧不能靠字符串匹配；每条三元组带出处",
    },
  ],
  seoTitle: "本体入门：咖啡店例子与 Agent 图记忆三层",
  seoDescription:
    "用「常规咖啡」说明本体与知识图谱分工，并给出业务本体、技术本体、执行轨迹三层，以及构建、漂移检测与 CI 冻结题集的维护做法。",
  seoKeywords: ["本体", "Ontology", "Agent记忆", "知识图谱", "Neo4j"],
  geoDirectAnswer:
    "用户说「咖啡」时，字面匹配会选错 SKU。本体是共享概念、关系与规则的语义模型，「某人通常点冷萃」这类事实落在知识图谱。匹配弱时应追问「还是常规冷萃？」而不是瞎猜。",
  geoKeyTakeaways: [
    "本体管词汇与规则，图谱管可检索事实，二者一起给 Agent 个人或团队上下文",
    "工程第二大脑可拆成业务本体、技术本体、执行轨迹，边应带出处、置信度与有效期",
    "维护靠代码化业务层 + 技术层再同步，并对孤儿节点与零命中别名做漂移检测，题集进 CI",
  ],
  faqItems: [
    {
      question: "本体和提示词里写「记住我的口味」有何不同？",
      answer:
        "提示词依赖会话记忆，易丢、难审计。本体把概念与规则写成共享模型，具体惯例作为图谱事实可版本化，并可被多个工作流复用。",
    },
    {
      question: "为什么匹配弱时要追问而不是直接下单？",
      answer:
        "我们在课程 M12 里反复提醒：从关系推断也会错。好的 Agent 应区分「已陈述事实」与「推断」，弱匹配时问「还是常规冷萃？」优于猜测。",
    },
    {
      question: "技术层每晚全量对账很贵吗？",
      answer:
        "webhook 加夜间 reconcile 会贵，在企业项目里必须提前算成本。我在 GEO 系统里采用幂等 MERGE、稳定 ID，并先对关键目录做增量同步。",
    },
  ],
  wikilinks: [
    "ontology-agent-which-parts-need-llm",
    "from-rag-to-oag-ontology-discipline",
    "nvidia-auto-ontology-enterprise-agents",
  ],
  bodyMarkdown: `## 一、场景：你的「常规」不是任意咖啡

你每天九点进店，点的是冷萃加香草蛋白奶泡。店里有个 Agent，按理说认识你。

某周五你只说：「来杯咖啡。」Agent 听到泛称 coffee，端上一杯卡布奇诺。

那不是你要的。你要的是**惯例中的那一杯**。

修法就在本体：当指令变短、变糊，系统仍需要一份共享的概念地图，才能把「咖啡」落到正确的 SKU 与配料约束。

## 二、本体与知识图谱各管什么

在课程 M2 与 M12 中，我给出一个工程化的工作定义：

> 本体是一种语义模型，让 Agent 对概念、关系与围绕它们的规则有共享理解。

用那套词汇表达的事实——例如「Abhirupa 最常点冷萃加香草蛋白奶泡」——放在**知识图谱**里。二者一起给出针对你个人或你所在团队的上下文。当你说「咖啡」时，Agent 可以沿关系解析到常规单，而不是字面匹配任意热饮。

这对团队级、需要上下文的 Agent 尤其要紧：语义能帮助解释请求，即使没有单条数据写全你的全部意图。它可能降低幻觉与上下文漂移，但应用测量验证，而不是默认成立。

**一条提醒**：从关系推断也会错。好的 Agent 要分清哪些事实是陈述、哪些是推断。匹配弱时，问一句「还是常规冷萃？」优于瞎猜。

我们主张：面向下单、结算或审批的 Agent，必须先有可版本化的共享概念，只靠「再提示一遍」不够。

## 三、再进一步：Agent 记忆与团队第二大脑

若要给工程团队做第二大脑，可把基于本体的语义层嵌进架构。数据库也能充当 Agent 记忆，但本体通常更适合作为**语义层**，甚至作为图形态的 Agent 记忆，让第二大脑更可发现、更可复用。

在设计这套语义层时，我要求系统遵守四条原则：

1. **发现**：能沿概念之间的关系找到相关信息。
2. **信任**：对信息出处、知识片段如何相连有结构化理解。
3. **DRY**：信息与关系可在不同 Agent 工作流间复用。
4. **自学习**：从执行中留下信号，改进后续运行。

（文中提到受 Emil Eifrem / Neo4j 相关讨论启发。）

## 四、三层语义层

可按 Neo4j 一类知识图谱思路，拆成三层：

1. **业务本体**：人说话的语言——术语、概念与关系。工程师说「checkout」，不说 pay-gateway。
2. **技术本体**：系统如何表示事物——schema、ID、仓库、表。两层必须映射，业务请求才能落到技术数据。
3. **执行轨迹**：每次 Agent 运行的记录，成为自学习信号。

实现上可用 **Neo4j + LangGraph**：图表达概念关系，Agent 工作流在执行时读取这份结构化上下文。也可对照企业语义目录路径 [[nvidia-auto-ontology-enterprise-agents]]，以及「生成时服从规范层」的 [[from-rag-to-oag-ontology-discipline]]。

\`\`\`mermaid
flowchart LR
  Biz["1. 业务本体（Concept / Alias）"] -->|映射| Tech["2. 技术本体（Service / Repo / Table）"]
  Tech -->|支撑执行| Run["3. 执行轨迹（Run 节点）"]
  Run -->|自学习反馈| Biz
\`\`\`

## 五、如何搭这条语义本体层

在 Neo4j 里用属性图建模，三类带标签的节点族：

- 业务：如 \`Concept\`、\`Alias\`
- 技术：如 \`Service\`、\`Repo\`、\`Table\`
- 轨迹：\`Run\`

每条边携带 \`source\`、\`createdBy\`、\`confidence\`、\`validFrom\`。

构建步骤（据原文）：

1. **从真实问题起步**：收集 10–20 个人们常问的问题，抽出关键术语与关系。可用 LLM 提议，由人批准。
2. **灌入技术事实**：从服务目录、CODEOWNERS、部署事件等系统记录加载。对稳定 ID 做幂等 \`MERGE\`，重跑不产生重复。
3. **连接两层**：先为明显别名加上 \`MAPS_TO\` 边。
4. **在 LangGraph 中接入 Agent**：解析术语时先查别名，再用嵌入相似度作回退。遍历两三跳取数并回答，引用每条边的 \`source\`，然后写入 \`Run\`。弱回退匹配视为低置信度，应追问而非猜测。
5. **冻结题集**：固定问题集合，对照「有图 / 无图」的回答质量。

自动抽概念时 LLM 该管哪一段，见 [[ontology-agent-which-parts-need-llm]]。

## 六、组织与术语在变，本体如何维护

把它当成**代码加数据管道**：

- 技术层：webhook 加夜间 reconcile 再同步——这类实时与对账组合会带来明显开销，要有预算预期。
- 业务层：用 git 版本化（YAML 或 Cypher 迁移），领域负责人审阅，术语变更走 PR。（个人或小团队初期可直接推主干以免审阅成为瓶颈，团队规模扩大后再启用强制审阅。）

异步任务应定期查漂移：

- 孤儿节点
- 没有 \`MAPS_TO\` 的技术实体
- \`lastVerified\` 超过 N 天的边
- 零命中的别名

Agent 未能解析的术语从轨迹进入审阅积压。每次本体变更在 CI 跑冻结评测集，坏改动在到达 Agent 前失败。

这与我在课程里反复强调的 [[why-ai-coding-stalls-at-70-percent]] 同一条线：先定边界与验收，再给模型有限权限。

## 七、对照：把第一节 SCHEMA 写成可合并的约定

第五节说先写本体再装事实。[2026 年 10 月 6 日 @polydao 的长文](https://x.com/polydao/status/2096128417108287566)把这句话钉成一份 \`SCHEMA.md\`：\`SCHEMA.md\` 里的一行，决定以后系统能答什么。节点是公司、人、备案还是协议，每种图只选一个主类型，其余当属性。边类型写死，例如共同投资人、依赖、取代、矛盾。候选边置信度低于 **0.6** 就丢掉。节点要有 **两份** 独立来源才算核实。写一次，以后对着每个市场跑出来的图才能合并、对比。别名表放在图外、每一次启动之前：\`Block\`、\`Square\`、\`Block Inc\` 若成三个节点，后面每个查询都会继承这次分裂。十分钟的 \`aliases.csv\` 护住三百个 Agent 上场的那一次运行。节点先全部落地，再画边；顺序反过来会让图偏向先读到的那几条。边上挂证据行，例如 \`sec:0001 p.14\`，客户追问时能走到出处，而不是凭感觉信。

[@cyrilXBT 2026 年 8 月 14 日的长文](https://x.com/cyrilXBT/status/2088088373642539490)把同一条流程收成四段：抽取、消歧、组装、查询。抽取用便宜模型按结构拉实体和主谓宾。消歧是新手最常低估的一步：“Edwin Aldrin” 与 “Buzz Aldrin” 字符完全不重叠，却是同一个人；只比字符串会拆成两个节点。组装时每条三元组带出处。查询时把相关子图交给模型，答案引用具体的边，而不是笼统地说“根据文档”。这和第二节「本体管概念、图谱管事实」、第六节「零命中别名进审阅积压」是同一道门：先约定类型与别名，再让 Agent 在图上走路。

---
> 方法与溯源见 [/colophon](/colophon)
> 本文结合课程 **M2 知识架构与 M12 OAG 语义层**，以我在 **GEO** 等项目里落地属性图与口径治理的实操经验整理。
`,
};
