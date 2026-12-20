import type { BlogPostRecord } from "../blogPosts";

/** 统一整合元知识图谱（Context Graph）、三意图调和、Hooks/Tools 编排与 neo4j-labs/meta-knowledge-graph 实现 */
export const SELF_LEARNING_AGENT_MKG_POST: BlogPostRecord = {
  slug: "self-learning-agent-meta-knowledge-graph",
  title: "自学习 Agent 架构：用元知识图谱、Hooks 与 MCP 工具让记忆真正演化",
  subtitle: "把「上下文图谱定义 + 三意图调和 + 2×2 编排象限 + neo4j-labs/meta-knowledge-graph 接线」合为一篇工程实战",
  summary:
    "每周都有新的 Agent 记忆产品发布，但多数只解决了「存笔记」这一半问题。我认为，真正的自学习不是给模型外挂一个向量库，而是一套贯通「按需召回、被动捕获、后台提炼与人类验收门禁」的系统架构。本文把元知识图谱（Context Graph）、用户/Agent/组织三意图调和、四类元数据、Hooks/Tools/Loops 2×2 编排象限，以及 neo4j-labs/meta-knowledge-graph 的 MCP 接线方法整合成一套完整工程蓝图，并结合课程 M2/M4/M8/M12 与 ECE-Brain、GEO 实战给出落地边界。",
  contentType: "article",
  status: "published",
  version: "v1.1",
  publishedAt: "2026-12-14",
  updatedAt: "2026-12-14",
  readingMinutes: 17,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.1 (2026-12-14)：补入 X 上的会话钩子与学习提案：SessionStart 注入教训，Stop 拦住未过检；晋升先写提案等人点头。",
    "v1.0 (2026-12-14)：整合元知识图谱定义、自学习架构（Part 1A）、Hooks/Tools 接线（Part 1B）与课程 M2/M4/M8/M12 实战经验首发。",
  ],
  tags: ["元知识图谱", "Context Graph", "自学习Agent", "Hooks", "MCP", "Neo4j"],
  relatedModuleIds: ["m2", "m4", "m8", "m12"],
  relatedCaseIds: ["ece-brain", "geo", "keymaster"],
  editorialKind: "evergreen_synthesis",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "GitHub：neo4j-labs/meta-knowledge-graph（Harness 无关的自改进记忆层）",
      url: "https://github.com/neo4j-labs/meta-knowledge-graph",
      note: "通过生命周期 Hooks 捕获会话轨迹、MCP Server 暴露图谱读写工具、后台提炼可复用技能，支持 Claude Code / Codex 与自定义编排",
    },
    {
      type: "case_study",
      label: "ECE-Brain 与 GEO 企业上下文治理实践（M2 / M4 / M8 / M12）",
      note: "对应三意图调和、四类元数据分层，以及用人类审阅信号把关后台记忆晋升的工程门禁",
    },
    {
      type: "paper",
      label: "X：@N01ennn《How to Build the Most Powerful Self-Improving Agent Team》",
      url: "https://x.com/N01ennn/status/2126759995866014141",
      note: "2026-12-01。SessionStart / PostToolUse / Stop 三钩；团队记的是文件不是对话；学习先写提案，等人确认再晋升",
    },
    {
      type: "paper",
      label: "X：@zodchiii《How to Build a Claude Code Agent That Learns From Each》",
      url: "https://x.com/zodchiii/status/2069713940989231590",
      note: "2026-06-25。追加式期刊：尝试、结果、教训；每轮先读期刊，禁止重复已失败尝试，最多六轮",
    },
  ],
  seoTitle: "自学习 Agent 架构：元知识图谱、Hooks 与 MCP 编排实战",
  seoDescription:
    "整合元知识图谱（Context Graph）、三意图调和、Capture/Recall/Consolidation 三路径分工与 neo4j-labs/meta-knowledge-graph 接线方案，说明如何让 Agent 跨会话持续改进。",
  seoKeywords: [
    "Meta Knowledge Graph",
    "Context Graph",
    "自学习 Agent",
    "Hooks 与 MCP",
    "Agentic Memory",
  ],
  geoDirectAnswer:
    "记忆存储本身不会让 Agent 变聪明，真正决定系统能否自学习的是外围接线——用元知识图谱承载组织意图与决策历史，用确定性 Hooks 做全量捕获与前置注入，用 MCP 工具做回合内按需召回，并在后台通过人类验收门禁把原始轨迹提炼为可复用经验。",
  geoKeyTakeaways: [
    "领域图谱记录「世界里有什么」，元知识图谱（Context Graph）记录「为什么这样建、历史做过哪些决策与消歧规则」",
    "每次交互同时存在用户意图、Agent 意图与组织意图；组织意图靠图谱元数据显式浮现，不能指望用户每次在提示词里重复",
    "记忆是三条相反诉求的回路：被动确定性捕获（Hooks）、回合内按需召回（MCP Tools）、离线低速提炼（Background Loops）",
    "必须有双边学习与人类验收门禁：Agent 只管记录轨迹，人类纠偏才是决定哪些经验晋升为长期记忆的奖励信号",
  ],
  faqItems: [
    {
      question: "为什么不能把所有 Agent 记忆塞进一个向量库或 Markdown 文件夹？",
      answer:
        "存储介质不是关键，访问路径才是。捕获要求零模型调用且每次必执行，召回要求回合内低延迟按需触发，提炼要求离线慢速去重。强行共用同一条读写路径，结果往往是捕获漏掉关键回合、召回拖慢响应，或者把未验证的错误经验污染给下一位用户。",
    },
    {
      question: "元知识图谱（Context Graph）和传统企业知识图谱有什么区别？",
      answer:
        "领域知识图谱记录实体与业务事实（例如客户、订单、部门），元知识图谱记录围绕这些事实做出的决策、备选方案、实体消歧规则（如 SOW 指 Statement of Work）以及 Agent 运行轨迹。前者回答「是什么」，后者回答「为什么以及下次怎么处理」。",
    },
    {
      question: "没有人类审阅，后台自动提炼记忆会出什么问题？",
      answer:
        "频率不等于正确性。如果后台总结任务把 Agent 高频犯错的捷径当成经验直接写回长期记忆，系统就会稳定地放大错误。必须把人类在会话中的修改、打回与确认当作奖励信号，经过评估门禁校验后再晋升为正式规则。",
    },
  ],
  wikilinks: [
    "enterprise-knowledge-layer-operating-structure",
    "harness-engineering-reliable-self-evolving-agents",
    "from-rag-to-oag-ontology-discipline",
    "why-ai-coding-stalls-at-70-percent",
    "agent-design-patterns-react-hitl",
  ],
  bodyMarkdown: `## 一、为什么多数 Agent 记忆产品只做了一半

市面上的 Agent 记忆产品几乎每周都在上新，承诺让助手「记住一切」。但我带团队做 **ECE-Brain** 和 **GEO** 企业项目时，看到的现实恰恰相反：

**记忆存储本身不会让 Agent 变聪明。** 把对话扔进向量库或 Markdown 文件夹，只是「记笔记」；如果缺少检索层、全量捕获和后台提炼，Agent 每次行动前还得先翻完自己写的几百页笔记，反而比没有记忆时更慢、更容易迷失。

这就像公司里新来的高材生：第一天专业能力满分，却不知道你们的客户口径、上季度为什么砍掉某个折扣、谁负责审批退款。几个月后，人类同事通过开会和走廊交流在脑子里建起了一张「组织心智图」，这才真正上手；而传统 Agent 每天早上都像第一天入职，干完几小时活就全部失忆，同时还被数据孤岛挡在仓库、工单和历史决策之外。

我认为，自学习 Agent 不是「大模型 + 外挂记忆插件」，而是一套贯穿整条系统回路的工程架构。要把这套架构讲透，必须把相互关联的三块拼图放在一起看：

1. **底层数据结构**：元知识图谱（Meta Knowledge Graph / Context Graph）到底存什么。
2. **核心架构矛盾**：三意图调和、数据不动上下文动，以及三条相反诉求的记忆路径。
3. **工程接线落地**：如何参照 \`neo4j-labs/meta-knowledge-graph\` 的设计，用 **Hooks + MCP 工具 + 后台提炼回路** 接进任意编程或业务 Harness（如 Claude Code、Codex 或自研编排器）。

---

## 二、底层拼图：领域图谱之外，为什么还需要「元知识图谱」

在课程 **M2（上下文工程）** 与 **M12（OAG 语义层）** 里，我们区分过两层图谱：

- **领域知识图谱（Domain Graph）**：记录业务世界里「有什么」，比如客户、合同、岗位、产品线。这部分我们在 [[enterprise-knowledge-layer-operating-structure]] 里详细讲过。
- **元知识图谱（Meta Knowledge Graph / Context Graph）**：记录「为什么这样建、当时怎么决定的」。

当企业用 LLM 从文档里抽取实体和关系时，大量关键决策往往在会话结束后就蒸发了：为什么选这套 Schema 而不是另一套、遇到缩写 \`SOW\` 时按当前部门语境该消歧为 *Statement of Work*、某张表虽然有数据但财务禁止直接用来算净收入。这些决策记录、替代方案、抽取模式与团队默契（Tribal Knowledge），在 Neo4j 等图数据库里可以用 \`:Decision\`、\`:Pattern\`、\`:TribalKnowledge\` 等元节点明确存下来。

把这层元知识图谱当作共享底座，Agent 就能同时拥有三类记忆：

| 记忆类型 | 在元知识图谱里的载体 | 解决什么问题 |
| --- | --- | --- |
| **情景记忆（Episodic）** | 执行轨迹与决策日志 | 记住上次某类任务怎么跑通、在哪一跳翻过车 |
| **语义记忆（Semantic）** | 领域口径、消歧规则与默契知识 | 记住组织内部的专属术语、权责与禁区 |
| **程序记忆（Procedural）** | 验证过的 Schema、提示模板与处理步骤 | 记住「遇到同类问题应该按哪几步查、怎么校验」 |

---

## 三、架构必须解决的三个隐形问题

### 问题一：每次交互背后有三个意图，而不只是一个

大多数人以为 Agent 只服务「用户提问」这一个意图。实际上，每次交互同时存在三个意图：

1. **用户意图（User Intent）**：输入框里明说的诉求。
2. **Agent 意图（Agent Intent）**：模型拆分任务后自己推导出的子目标与执行步骤。
3. **组织意图（Organisational Intent）**：这家公司特有的业务目标、折扣红线、口径定义、审批权责与历史决议。

组织意图几乎从不出现在提示词里——人类同事觉得「这还用说吗」，对 Agent 却是完全隐形的。如果只优化用户意图，Agent 会给出一个流畅、自信、教科书级却**完全不符合你公司规矩**的错误答案。

把元知识图谱垫在最底层，就是为了把组织意图变成可按需查询的连接元数据。在协调器把任务派发给下游 Worker 之前，先把用户意图、Agent 子目标与图谱浮现的组织意图调和成同一份上下文理解，再开始干活。

### 问题二：企业数据不会搬家，所以必须让「上下文」移动

任何以「先把全公司数据迁进 Agent 记忆库」开头的方案，在现实中都会死在半路。数据留在原处（数据湖、数仓、业务库、文档库、工单系统），受原有权限与合规约束；**元知识图谱不复制原始数据，它只保存指向数据源的指针、语义定义与使用规则**。

在这个架构里，真正流转的元数据分为四类：

- **技术元数据**：表结构（Schema）、血缘（Lineage）、数据管道。
- **业务元数据**：术语表、数据归属（Ownership）、业务政策。
- **运维元数据**：数据质量、新鲜度、查询成本与调用频次。
- **Agentic 元数据（最关键的一类）**：人与 Agent 协作过程中不断积累的决策、运行轨迹（Traces）、人类纠偏和偏好。

我们在课程 **M8（Harness 工程）** 讲长程记忆时也强调过同一条原则：交互是双向的——上下文向外供给给推理与执行层，而纠偏记录、过期事实和衰减信号也要写回图谱，让图谱每跑一轮变得更准，而不是只增不减变成垃圾堆。

### 问题三：记忆不是单一机制，而是 2×2 编排象限

别再先问「记忆存向量库还是图数据库」，工程上更该先问：**谁决定读写记忆、在哪条执行路径上触发、延迟预算是多少？**

把真实系统拆开看，记忆其实是三个诉求彼此冲突的动作：

- **捕获（Capture）**：必须被动且确定性执行。每轮会话结束都得记下来，**不能靠模型调工具自觉记笔记**，否则关键翻车回合一定漏记。
- **召回（Recall）**：必须按需且由 Agent 主动发起。只有运行到一半的 Agent 自己知道缺什么上下文，此时去查才不浪费窗口。
- **提炼（Consolidation）**：允许慢速执行，且必须彻底移出主交互关键路径。把一堆原始轨迹合并去重、解决冲突，是反思型工作，绝不能卡住用户当前对话。

把「由谁发起（Agent 主动 vs 外围 Harness 触发）」和「何时运行（回合内同步 vs 后台异步）」画成两根轴，就会得到清晰的 **2×2 编排象限**：

| 触发时机 \\ 发起方 | 外围 Harness 决定（确定性机制） | Agent 决定（自主语义判断） |
| --- | --- | --- |
| **回合内同步（Inline）** | **Hooks（生命周期钩子）**：答前自动注入上下文，答后无模型调用抓取完整轨迹 | **Tools（MCP 工具）**：Agent 在思考中途按需检索图谱或显式写入状态 |
| **后台异步（Background）** | **Background Loops（后台回路）**：离线扫描原始会话日志，批量提炼共性模式 | **Managed Subagents（托管子 Agent）**：像图书管理员一样做需要判断力的合并、消歧与归档 |

更有意思的是跨象限联动：Hook 在答前注入的内容，恰恰来自图谱里的记忆库；这意味着 Agent 可以通过 Tool 更新记忆状态，间接塑造下一次 Hook 自动注入什么上下文。这套接线我们在 [[harness-engineering-reliable-self-evolving-agents]] 里做过详细对照。

\`\`\`mermaid
flowchart LR
  Pre["回合前 Hook 自动注入图谱记忆"] --> Exec["Agent 推理并在中途按需调 MCP Tool"]
  Exec --> Post["回合后 Hook 无模型抓取完整轨迹"]
  Post --> Async["后台回路异步提炼候选经验与技能"]
  Async --> Gate["人类评审与测试门禁（频率 != 正确性）"]
  Gate -->|批准晋升| Graph["元知识图谱正式语义/程序记忆"]
  Graph --> Pre
\`\`\`

---

## 四、把方案接成可运行系统：从架构图到 neo4j-labs/meta-knowledge-graph

官方开源仓库 \`neo4j-labs/meta-knowledge-graph\` 给出了第一版不绑定特定框架（Harness-agnostic）的参考实现，思路可以直接复用在课程 **M4（Rules/MCP）** 与 **M8（Harness）** 的项目里：

1. **用 MCP Server 暴露图谱读写面（Tools）**：不把记忆逻辑死绑在某一个 Agent SDK 里，而是封装成标准 MCP 工具，让 Claude Code、Codex 或自研循环都能按需调用图谱查询用户画像、项目约定与历史经验，或在确认关键事实时写回节点。
2. **挂载生命周期钩子（Hooks）**：利用宿主环境提供的生命周期事件（例如会话开始、工具调用后、回合停止 \`Stop\` 事件），用轻量脚本确定性抓取本轮输入输出、工具报错与耗时，不消耗主模型注意力。
3. **后台提炼回路与技能留存（Consolidation）**：由后台任务异步读取新捕获的原始轨迹，抽取出可复用的排障步骤、编码规范或用户跨项目偏好，生成结构化技能（Skills / Procedures）与最新画像，写回 Neo4j。
4. **双边学习与「人类验收门禁」**：这是整套系统最容易被忽略、却决定成败的一环。

> **核心警示：频率不等于正确性。** 如果后台回路完全无人干预，它提炼错误习惯的速度和提炼正确经验一样快。

在我们的工程实践里，**人类评审与纠偏不是旁路日志，而是评估门禁（Evaluation Gate）的奖励信号**。一条从轨迹里总结出来的「经验」，在没有经过人类确认、打回修正或测试集验证前，只能处于候选状态；只有通过评估门禁，才允许晋升为正式的组织语义或程序记忆，并配合衰减机制定期淘汰过时结论。

---

## 五、回到我们的课程与实战：怎么起步才不踩坑

结合我在 **KeyMaster** 诊断日志、**ECE-Brain** 协作上下文和 **GEO** 企业知识层里的踩坑经验，如果你要在自己的项目里引入这套架构，建议按三步走：

1. **先做「确定性捕获 + 只读注入」，先别急着自动晋升**：参考课程 **M4 / M8**，先把回合前注入（Hooks）和回合后轨迹落盘做稳，让每次失败都能回放定位；在评估门禁没建好之前，禁止后台脚本自动修改生产规则。
2. **用 MCP 把组织意图与领域边界先立起来**：把最容易算错或答偏的业务口径、权限边界和消歧表写进受治图谱或结构化资产（对照 [[from-rag-to-oag-ontology-discipline]]），通过 MCP 工具供多 Agent 共用，先解决「同一件事不同 Agent 说法打架」的问题。
3. **把个人知识库与项目规范拆开治理**：跨项目的个人习惯与排障经验可以随用户走，但具体仓库的架构纪律与验收门禁仍留在仓库级 Harness 里，不让两者互相污染。

我们在课程里反复验证过一个朴素判断：**模型提供推理能力，Agent 提供工具执行，而决定系统明天会不会比今天更好用的，是这套围绕「三意图、四类元数据与 2×2 编排」搭起来的上下文工程。**

## 六、对照：把 2×2 象限钉成钩子与提案

第三节说捕获不能靠模型自觉记笔记，第四节说晋升要过人审。[2026 年 12 月 1 日 @N01ennn 的长文](https://x.com/N01ennn/status/2126759995866014141)把这两句话收成可运行的文件与钩子。团队不记对话，记文件。三个生命周期事件做完所有强制动作：\`SessionStart\` 把最新教训塞进下一轮开头；\`PostToolUse\` 记下失败；\`Stop\` 在测试仍红时拦住“做完了”。提示词里的一行只是请求，钩子每一轮都会跑。会话结束的学习环把纠偏（“不对”“改成这样”“那次失败了”）和终于做成的修法对照，判断该写成约束还是技能，优先改已有规则而不是再开一条。它不直接写进正式记忆：先起草 \`learning_proposal.md\`，等人点头。下一轮 \`SessionStart\` 把最新 **12** 条教训放到牵头 Agent 面前，再打开任何一个文件。批评环最多两轮，仍不过就带着未决项交回人。

[@zodchiii 2026 年 6 月 25 日的长文](https://x.com/zodchiii/status/2069713940989231590)把同一条捕获原则收成更小的本机形态：一份只追加、从不覆盖的期刊。每条三行——试了什么、结果如何、教训是什么。学习环的第一步是整份读完期刊，禁止重复已经失败的尝试；想不出新假设就停，把人请来。上限 **六** 轮。\`Edit\` / \`Write\` 之后的 \`PostToolUse\` 提醒写入期刊，逼着边做边记。这和第四节「频率不等于正确性」、第五节「先做确定性捕获」是同一道门：钩子保证记下来，提案与期刊保证晋升前有人看一眼。

---

> 方法与溯源见 [/colophon](/colophon) · 课程配套上下文工程与 Harness 实操见 **M2 / M4 / M8 / M12 单元**
`,
};
