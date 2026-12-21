import type { BlogPostRecord } from "../blogPosts";

/** 结合 Google Cloud 架构中心三份官方指南、ADK 文档与课程 M1/M2/M4/M7/M8 实战经验整理的 20 步构建规范 */
export const BUILD_AI_AGENTS_LIKE_GOOGLE_POST: BlogPostRecord = {
  slug: "build-ai-agents-like-google-20-steps",
  title: "像 Google 一样构建 AI Agent：从单 Prompt 到多 Agent 团队的二十步工程秩序",
  subtitle: "先问要不要上 Agent，再按复杂程度逐级加码：工具瘦身、上下文隔离、进出口门禁与 ADK 落地",
  summary:
    "大多数人构建 AI Agent 的习惯，是先抓一个框架把所有工具塞进去，然后指望模型自己理顺。我在课程 M4/M7 与 KeyMaster、ECE-Brain 实战里反复踩过这个坑。结论是：真正决定系统能不能上线的不是框架，而是从「不用 Agent」到「单 Agent + 少量清晰工具」，再到「固定流程、评审把关、协调者与人机协同」的逐级升级秩序。本文结合 Google Cloud 架构中心三份官方指南与 ADK 工具包，把这 20 步工程动作串成可直接照做的设计清单。",
  contentType: "article",
  status: "published",
  version: "v1.0",
  publishedAt: "2026-12-18",
  updatedAt: "2026-12-18",
  readingMinutes: 14,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.0 (2026-12-18)：结合 Google Cloud 架构中心三份官方指南（核心组件、设计模式、多 Agent 安全运行）、ADK 官方文档及课程 M1/M4/M7/M8 实战首发。",
  ],
  tags: ["AI Agent", "Google Cloud", "ADK", "MCP", "多Agent架构", "安全门禁"],
  relatedModuleIds: ["m1", "m2", "m4", "m7", "m8"],
  relatedCaseIds: ["keymaster", "ece-brain", "geo", "ai-squash-coach"],
  editorialKind: "evergreen_synthesis",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "paper",
      label: "Google Cloud 官方指南（一）：Choose your agentic AI architecture components（9 大核心组件与工具膨胀治理）",
      url: "/assets/docs/google-agentic-architecture-components.html",
      note: "已下载本地归档；官方原址：https://docs.cloud.google.com/architecture/choose-agentic-ai-architecture-components",
    },
    {
      type: "paper",
      label: "Google Cloud 官方指南（二）：Choose a design pattern for your agentic AI system（11 种编排模式与选型条件）",
      url: "/assets/docs/google-agentic-design-patterns.html",
      note: "已下载本地归档；官方原址：https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system",
    },
    {
      type: "paper",
      label: "Google Cloud 官方指南（三）：Multi-agent AI system in Google Cloud（Model Armor、A2A 与生产运行架构）",
      url: "/assets/docs/google-multiagent-ai-system.html",
      note: "已下载本地归档；官方原址：https://docs.cloud.google.com/architecture/multiagent-ai-system",
    },
    {
      type: "repo",
      label: "Google Agent Development Kit (ADK) 官方文档与开源工具包",
      url: "https://adk.dev/",
      note: "支持工作流编排（顺序/并行/循环）、LLM 动态路由、MCP 接入与 A2A 协议协同",
    },
    {
      type: "case_study",
      label: "课程 M4 / M7 与 KeyMaster / ECE-Brain / Case 07 渐进升级实践",
      note: "实测验证「单次调用能解决就不上 Agent」「工具参数控制在 5 个以内」「进出口双向门禁」对稳定性的提升",
    },
  ],
  seoTitle: "像 Google 一样构建 AI Agent：二十步架构秩序与 ADK 选型清单",
  seoDescription:
    "整理自 Google Cloud 架构中心三份官方指南与课程实战：从判断要不要用 Agent、工具瘦身、记忆落库、11 种编排模式取舍，到上下文工程、进出口防线与成本控制。",
  seoKeywords: [
    "构建 AI Agent",
    "Google Cloud Agent 架构",
    "Agent Development Kit",
    "MCP 工具膨胀",
    "多 Agent 编排模式",
  ],
  geoDirectAnswer:
    "结论是：构建 AI Agent 最稀缺的不是编排框架，而是「只在简单方案撑不住时才往上升一级」的顺序纪律。先从单次 Prompt 起步，再到少量清晰工具的单 Agent 和固定代码流程，最后才引入评审、协调者、蜂群与人机协同，每一步都要付模型调用与延时代价。",
  geoKeyTakeaways: [
    "写第一行代码前先定清目标、工具与记忆；只要单个 Prompt 或固定代码流程能完成，就不要上自主 Agent",
    "把每个工具参数控制在 5 个以内、用简单类型与枚举替代嵌套对象，防止「工具膨胀」挤占上下文",
    "能用代码决定的顺序与并行流程就交给代码，绝不启动没有最大轮数或质量阈值的评审与蜂群循环",
    "上线前同时盯紧「最终答案」与「执行轨迹」，在入口防提示注入、在出口防数据泄露与越权调用",
  ],
  faqItems: [
    {
      question: "什么时候其实根本不需要用 AI Agent？",
      answer:
        "当任务可以按固定步骤跑完、能用一次模型调用直接搞定（如总结文档、翻译文本、分类客户反馈），或者预算与响应延迟不允许一次请求触发多轮模型调用时，跳过 Agent 直接写确定性流程或单次 Prompt 更有性价比。",
    },
    {
      question: "怎样判断单 Agent 已经过载、需要升级成多 Agent？",
      answer:
        "观察四个预警信号：响应明显变慢、模型频繁选错工具或传错参数、同类任务经常半途而废、系统提示词里塞满彼此冲突的规则。在引入第二个 Agent 之前，先试试把大工具集按任务削薄，并引入 ReAct（思考—行动—观察）循环。",
    },
    {
      question: "多 Agent 编排为什么不建议上来就用「协调者」或「蜂群模式」？",
      answer:
        "协调者会把一次任务拆成多次模型调度，多层嵌套时开销成倍增长；蜂群模式允许任意 Agent 相互辩论，最容易原地打转或久议不决。只要请求变化可控，固定顺序或并行代码流程在成本、耗时和排错上都更稳。",
    },
  ],
  wikilinks: [
    "agent-design-patterns-react-hitl",
    "harness-engineering-reliable-self-evolving-agents",
    "self-learning-agent-meta-knowledge-graph",
    "choose-right-llm-for-ai-agent-8-steps",
    "why-ai-coding-stalls-at-70-percent",
  ],
  bodyMarkdown: `## 一、先定秩序，再选框架

大多数团队做 AI Agent 的第一反应，是先挑一个热门框架，把能找到的工具全塞进去，再指望大模型自己想明白。我在课程 **M4（规则与门禁）** 和 **M7（多 Agent 编排）** 带项目和做教学的时候，见过太多系统卡在这一步：模型不是不够聪明，而是第一天就被塞进了过载的工具和模糊的职责里。

Google Cloud 架构中心发布过三份很务实的官方指南，我已把完整原文下载归档到站内，方便在阅读本文时直接对照：

1. **《Agent 核心组件》**（*Choose your agentic AI architecture components*）：[站内原文归档](/assets/docs/google-agentic-architecture-components.html) · [Google Cloud 原版](https://docs.cloud.google.com/architecture/choose-agentic-ai-architecture-components)
2. **《Agent 设计模式（11 种编排模式）》**（*Choose a design pattern for your agentic AI system*）：[站内原文归档](/assets/docs/google-agentic-design-patterns.html) · [Google Cloud 原版](https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system)
3. **《多 Agent 系统参考架构》**（*Multi-agent AI system in Google Cloud*）：[站内原文归档](/assets/docs/google-multiagent-ai-system.html) · [Google Cloud 原版](https://docs.cloud.google.com/architecture/multiagent-ai-system)

方法论并不绑定某一家云或模型，不管你用 Gemini、Claude 还是 GPT 都适用。我结合这三份文档与自己的课程实操，把这套方法整理成从第 1 步到第 20 步的工程清单。

---

## 二、起步四步：确定边界与工具设计

### 1. 明确 Agent 的核心组件（概念三件套 vs 架构九大块）

写第一行代码之前，先把概念层三件事画在纸上：**模型**负责推理与规划，**工具**负责执行动作与读取外部系统，**记忆**负责保留上下文并跨越会话留存经验。三者缺一不可，也各自有清晰的职责边界。

而在[《Agent 核心组件》](/assets/docs/google-agentic-architecture-components.html)的工程落地视图里，Google 把生产系统进一步展开为 9 块组件：**Agent 开发框架（ADK）、前端框架、安全与治理控制、工具层、短期/长期记忆、设计模式、AI 模型、模型运行时（Model Runtime）与 Agent 运行时（Cloud Run / GKE / Agent Engine）**。先把这 9 块各归其位，后面才不会把业务逻辑、鉴权和提示词全搅成一团。

![Agent 三大核心工作组件：模型、工具与记忆](/assets/blog/agent-core-components.svg)

### 2. 先问自己：真的需要 Agent 吗？

动工前先核对四个问题：
- 任务能按固定步骤跑完，还是开放式的？
- 你需要快速响应，还是愿意多等一会儿换更好结果？
- 预算够不够一次请求多次调用模型？
- 中间有没有哪一步必须人工审批？

如果工作流程可预测，或者调用一次模型就能搞定（比如总结文档、翻译文本、分类客户反馈），跳过 Agent 反而更划算。**如果一个 Prompt 就能搞定全部工作，就别上 Agent。**

### 3. 从单个 Agent 起步

最稳的起点是「一个模型 + 一组精简工具 + 一份详尽的系统提示词」，写清楚 Agent 要干什么、何时调用哪个工具。只有当单 Agent 出现**响应变慢、选错工具、调用频繁报错、任务半途而废**这四个预警信号时，再考虑升级。第一步修复方案往往也不是加新 Agent，而是引入 **ReAct（思考 → 行动 → 观察）** 循序推进，并设置步数上限。

![ReAct 循环：思考、行动、观察](/assets/blog/react-loop.svg)

> **原则**：只有当单个 Agent 出现预警信号时，才考虑引入第二个 Agent。

### 4. 写出模型选得准的工具

工具让模型从「写文本的」变成「能干活的」。赋予工具能力有四种常见路径：

| 你的需求 | 选用方案 |
| --- | --- |
| 网页搜索、代码执行等常见通用动作 | 内置工具 |
| 多个 Agent 共享同一批工具与上下文 | MCP Server |
| 需要统一鉴权、限流与管控的企业 API | API 管理平台 |
| 没有现成 MCP 的私有业务逻辑 | 自定义函数工具 |

写自定义函数时，用大白话把功能、输入参数和返回结果写清楚——**标准是让一个刚入职的新人一看文档就知道什么时候该调用它**。同时务必选可观测、报错清晰的接口，出错时才能追查 Agent 到底做了什么。

---

## 三、降噪与选型：在加第二个 Agent 之前，先把单 Agent 调稳

在拆成多 Agent 团队之前，先把单个 Agent 的工具噪音、记忆持久化、模型成本与拒答边界压实，往往就能省掉一半不必要的复杂度。

### 5. 通过 MCP 连接跨系统工具

把 MCP 当作电脑上的通用接口标准：往 MCP Server 里新增一个工具，接入它的多个 Agent 无需逐个重写配置就能直接发现。在项目里遇到多个 Agent 复用同一套数据或能力时（例如我们在 **GEO** 里共享事实库查询工具），优先走 MCP。

### 6. 砍掉「工具膨胀」

往上下文里塞几十个工具，模型很难从噪音里挑出正确的那一个，甚至会触发隐蔽的工具调用死循环，同时把成本和延迟拉高。我们在 **KeyMaster** 早期版本吃过这个亏，后来把 Google 判断「模型能否驾驭该工具」的检查清单写进了代码评审标准：

- 每个工具少于 **5 个参数**；
- 使用简单数据类型（字符串、数字、布尔），不要嵌套对象；
- 用**固定枚举选项**替代自由文本；
- 每项任务只配一个精简工具集（庞大工具集按需通过工具搜索、Skills 或交接加载）。

> **原则**：只给 Agent 完成当前任务所需的极简工具集。

### 7. 同时配置短期与长期记忆

**短期记忆**服务单次对话（当前消息、工具返回与中间状态）；**长期记忆**跨越多次会话，记录用户偏好与有效经验（对应我在 [[self-learning-agent-meta-knowledge-graph]] 里讲过的图谱双层记忆）。测试阶段可以暂存内存，但**上线面向真实用户时必须落入外部数据库或持久化存储**，确保任何实例重启都能无缝续接。

### 8. 按任务挑选合适模型

复杂规划与多步协调需要强推理模型（如 Gemini Pro），但这会同步拉高延迟与费用。工程上的解法是**模型路由**：把分类、摘要、结构化抽取交给便宜快速的轻量模型，只把高难度推理留给大模型。我在 [[choose-right-llm-for-ai-agent-8-steps]] 里也反复强调：从最便宜的模型起步，评估集过不去时再往上升级。

### 9. 提前规划「答不上来」的场景

在用户踩坑前，先把边界兜底写进系统：把事实回答锚定在可靠数据源上；让 Agent 识别并反问模糊提问；对超出能力范围的跑题请求直接给出明确拒答路径。同时让每个 Agent 清晰汇报「正在做什么」和「推进到哪一步」，不让用户或下游 Agent 盲猜。

---

## 四、编排升级：从固定流程到 11 种官方设计模式

我们在 [[agent-design-patterns-react-hitl]] 里对照过多种模式的实测成本。[《Agent 设计模式》](/assets/docs/google-agentic-design-patterns.html)完整定义了 11 种官方模式（单 Agent、ReAct、顺序、并行、循环、评审与批评、逐轮精炼、协调者、层级任务分解、蜂群、人机协同），并给出一条核心选择纪律：**能用代码决定的顺序，就别交给模型现场调度。**

### 10. 能用固定步骤，就用固定步骤（顺序与并行）

- **顺序模式**：按既定次序接力（例如：提取数据 → 清洗数据 → 加载入库），大幅降低成本与耗时，代价是无法动态跳过不必要的步骤。
- **并行模式**：让多个独立子任务同时开跑（例如同时把一条客户反馈分给情感倾向、关键词、分类、紧急度四个 Agent 处理，最后由汇总 Agent 整合），显著压低端到端延迟。

![并行模式 Fan-out 与 Fan-in 示例](/assets/blog/parallel-fanout-fanin.svg)

### 11. 加上评审者与循环上限（Loop / 评审与批评）

在「循环」与「评审与批评」模式中，一个 Agent 负责产出，另一个按既定规则（事实、格式、安全漏洞、单元测试是否通过）把关并决定批准或打回重写。**绝对不要启动一个没有最大轮数限制或质量达标线的循环**，否则账单会在死循环里失控。

### 12. 让它自己打磨作品（逐轮精炼：生成器—评估器—增强器）

写代码、拟长方案或长文档很难一遍完美，可以由生成器出初稿、质量评估器按白纸黑字的清单打分、提示词增强器改写指令再生成一版。我在课程 **M7** 里要求学员必须用显式评分表而不是「凭感觉」触发下一轮，且同样要锁死最大轮数。

![逐轮精炼模式：生成器、评估器、增强器](/assets/blog/iterative-refinement-loop.svg)

### 13. 让协调者按需分发任务（Coordinator 与层级任务分解）

当用户意图千变万化、固定代码流程罩不住时，再引入协调者 Agent 统一读取请求、划分任务并路由给专属子 Agent（如订单咨询、退货、退款各自独立）；面对金融投研、多源深度调研等大型开放任务，还可以用**层级任务分解**把协调者多层嵌套，结合 **A2A（Agent2Agent）协议**跨运行时调度。代价也很直接：调用次数与延时成倍上升。

### 14. 把蜂群模式留到最后

在蜂群模式里，所有 Agent 相互对话、彼此挑刺并交接任务（例如市场、研发、财务围绕功能与成本辩论直至达成共识）。这是**最复杂、最昂贵**的模式，没有主控中心极易原地打转，只有在问题真的需要多方辩论时才启用，并且必须设死轮数、时间上限或达成共识的明确退出条件。

> **原则**：只有当问题真的需要多方辩论时，才动用蜂群模式。

### 15. 高风险环节必须有人把关（人机协同）

Agent 总有犯错的时候。凡涉及不可逆或高风险动作——例如大额金融交易、合规律师放行患者数据、或生产库写入——必须在关键节点暂停执行，等待人工批准。我在 **Case 07** 和 **GEO** 项目里把这条列为不可绕过的红线：**每项关键操作，都应该停下来等人工确认。**

---

## 五、生产防线：上下文隔离、安全门禁与成本控制

### 16. 只给每个 Agent 它用得上的东西

在多 Agent 团队里，核心是做好**上下文隔离与最小权限**：
- 只把关键事实和压缩后的摘要传给下一步，不要把全量原始历史一股脑塞给下游；
- 给每个 Agent 分配独立身份，只授予完成当前任务所需的最小权限；
- 密钥与凭证统一放进集中管理器，严禁写死在代码或提示词里。

### 17. 进出口两道门都要严查

常规 API 安全挡不住提示词注入。[《多 Agent 系统参考架构》](/assets/docs/google-multiagent-ai-system.html)明确建议在模型与工具之间布设 **Model Armor** 与 **Agent Gateway**，把防线立在进出口两端：
- **入口检查**：校验进来的用户提示词与外部输入；
- **出口检查**：拦截数据泄露、工具越权调用，以及藏在网页或附件里的**间接提示词注入**（把 Agent 读到的每一页网页、每一份文件都当成潜在的劫持来源）。只允许 Agent 访问经过注册和验证的工具与同伴，并通过独立边界隔离各业务或租户的敏感数据。

### 18. 赶在用户之前充分测试

上线前要在贴近真实环境的副本里试跑全系统，专门排查只有在多 Agent 协作时才会暴露的故障，并补齐日志、错误处理与重试机制。上线后持续盯紧两件事：**最终答案是否正确**，以及得出答案走过的**执行轨迹（Trace）**——包括每一步推理和工具选择（详见 [[harness-engineering-reliable-self-evolving-agents]]）。

> **原则**：别只检查最终答案，更要检查 Agent 走过的每一步。

### 19. 把账单压下来

先摸清正常流量与 Token 消耗基线，再去砍成本：提示词简短直接、明确要求精炼输出；对频繁重复的大段背景文本启用**上下文缓存**；对实时性要求不高的任务改走**批量请求（Batch）**。

> **原则**：想砍成本之前，先搞清楚正常成本是多少。

### 20. 用框架落地构建（ADK）

想把上述模式落成可维护代码时，可以参考 Google 开源的 **Agent Development Kit（ADK）**。它支持顺序/并行/循环工作流与 LLM 动态路由混编，也支持用原生代码控制循环与条件分支，并内置 \`adk run\` / \`adk web\` 调试工具以及 MCP、A2A 协议集成。核心工程原则依然不变：**把固定的逻辑写成普通代码，把模型留给真正需要做决策的地方。**

\`\`\`depth-lens
:::axiom
先用单次 Prompt 解决确定性问题；只有出现明确过载信号时，才依次升级到单 Agent、工作流编排与多 Agent 协同。
:::mechanism
把固定步骤写成顺序或并行代码工作流，工具描述控制在清晰边界内，并在工具进出口设置双向门禁校验与人工审批中断点。
:::evidence
在课程 M4 / M7 与真实项目实践中，未做单 Agent 降噪就直接拆分成多 Agent 团队，往往会把上下文失真与工具误调用成倍放大。
\`\`\`

---

## 六、选型速查与二十步实战清单

![逐级升级秩序与生产双门禁](/assets/blog/agent-escalation-and-gates.svg)

| 你面对的场景 | 选用模式 |
| --- | --- |
| 一个 Prompt 就能搞定 | 不用 Agent |
| 清晰任务 + 少量工具 | 单 Agent |
| 固定先后顺序的步骤 | 顺序模式 |
| 可同时独立运行的子任务 | 并行模式 |
| 容错率低、必须做对的产出 | 评审与批评 |
| 请求类型千变万化 | 协调者模式 |
| 需要多方辩论的开放决策 | 蜂群模式 |
| 涉及不可逆或高风险操作 | 人机协同 |

### 二十步实战检查清单

1. 明确 Agent 核心组件（模型、工具、记忆）与 9 大生产架构块
2. 先问自己：真的需要 Agent 吗？
3. 从单个 Agent 起步，出现预警再用 ReAct
4. 写出模型选得准、可观测且报错清晰的工具
5. 多 Agent 复用工具时通过 MCP 连接
6. 砍掉工具膨胀（参数 < 5、简单类型、固定枚举）
7. 同时配置短期记忆与落库的长期记忆
8. 按任务复杂度做模型路由，简单活交给小模型
9. 提前规划「答不上来」与跑题拒答兜底
10. 能用固定顺序或并行代码步骤，就交给代码
11. 加上评审者，并设好最大轮数退出条件
12. 复杂产出采用生成器—评估器—增强器逐轮精炼
13. 请求变化太大时再引入协调者按需分发
14. 把最贵、最难控的蜂群模式留到最后
15. 高风险环节必须设置人机协同审批卡点
16. 做好上下文隔离，按角色授予最小权限与托管密钥
17. 在入口（防注入）与出口（防泄露/间接注入）两道门严查
18. 上线前在真实副本充分测试，上线后盯紧最终答案与执行轨迹
19. 先测出成本基线，再用短提示、上下文缓存与批量请求压账单
20. 用 ADK 等工程框架把固定逻辑写回普通代码，模型只留给决策

我认为，这 20 步里最值钱的不是某一个具体技巧，而是**「升级顺序」本身**：每次只往上升一级模式，且仅在更简单的方案确实撑不住时才升级。每向上迈一步换来的是灵活性，代价则是更多的模型调用、更长的等待时间，以及更多可能出故障的零件。

---

> 方法与溯源见 [/colophon](/colophon) · 课程配套边界、编排与门禁实操见 **M1 / M2 / M4 / M7 / M8 单元**
`,
};
