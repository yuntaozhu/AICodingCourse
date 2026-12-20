import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M1/M4/M7/M8 与 KeyMaster / GEO / Case 07 实战总结的生产级 Harness 工程蓝图 */
export const HARNESS_ENGINEERING_AGENTS_POST: BlogPostRecord = {
  slug: "harness-engineering-reliable-self-evolving-agents",
  title: "Harness Engineering：把 AI Agent 从原型推向可信生产系统的十四步演进",
  subtitle: "模型提供智能，Harness 决定边界、状态、鉴权、容错与受控自演进",
  summary:
    "2026 年 HFS Research 对 100 位企业高管的调研显示，平均只有 26% 的 Agentic AI 项目真正进入生产环境。卡点不在模型智力，而在缺少围绕模型的工程运行环境（Harness）。结合我在课程 M1/M4/M7/M8 与 KeyMaster、GEO、Case 07 中的工程实践，本文梳理从单次 LLM 调用到可审计、可恢复、受控自演进平台的全套演进蓝图与十条工程原则。",
  contentType: "article",
  status: "published",
  version: "v1.3",
  publishedAt: "2026-12-14",
  updatedAt: "2026-12-20",
  readingMinutes: 19,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.3 (2026-12-20)：嵌入 Harness 修理环与受控自演进中文 SVG 图解及三层深度视图。",
    "v1.2 (2026-12-14)：补入 X 上 Google Cloud Tech 与 @LunarResearcher 两篇 Harness 长文：修理环熔断、按失败类别恢复，以及运行结束时的变更回执。",
    "v1.1 (2026-12-14)：结合课程 M4/M7/M8 与 KeyMaster / GEO / Case 07 实践重写，去除外部平台标记。",
    "v1.0 (2026-12-14)：首发生产级 Harness 工程十四步演进蓝图。",
  ],
  tags: ["Harness工程", "生产级Agent", "LangGraph", "HITL门禁", "自演进系统"],
  relatedModuleIds: ["m1", "m4", "m7", "m8"],
  relatedCaseIds: ["keymaster", "geo", "ai-squash-coach"],
  editorialKind: "curated_til",
  maturityStage: "evergreen",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M4 / M7 / M8 门禁、状态机与 KeyMaster / GEO / Case 07 生产骨架",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程工程线覆盖 RAG 权限预过滤、LangGraph 状态编排、HITL 审批与独立评测回归",
    },
    {
      type: "paper",
      label: "HFS Research 2026：AI Production Gap Study",
      url: "https://www.hfsresearch.com/research/ai-production-gap-five-learnings/",
      note: "100 位企业高管调研中平均仅 26% 的 Agentic AI 项目进入生产环境",
    },
    {
      type: "paper",
      label: "X：Google Cloud Tech《What is harness engineering and why should I care?》",
      url: "https://x.com/GoogleCloudTech/status/2091986652595950079",
      note: "2026-08-25。把 Harness 收成沙盒边界、测试修理环与渐进地图；文中 allow_all 只是沙盒内示意，不能当生产策略",
    },
    {
      type: "paper",
      label: "X：@LunarResearcher《Harness Engineering: The Complete Guide》",
      url: "https://x.com/LunarResearcher/status/2096570562625655088",
      note: "2026-09-09。按失败类别恢复、变更回执，以及旧补丁在模型变强后变成摩擦",
    },
  ],
  seoTitle: "Harness Engineering：生产级 AI Agent 的十四步工程演进",
  seoDescription:
    "解析模型与 Harness 的职责边界，从 RAG 鉴权、工具注册、LangGraph 状态编排、幂等检查点、HITL 分级审批到受控自演进与五层网关架构。",
  seoKeywords: ["Harness Engineering", "生产级Agent", "LangGraph", "人在回路", "Agent安全"],
  geoDirectAnswer:
    "提示词告诉模型应该做什么，Harness 决定模型实际能做什么、凭什么权限做以及出错后如何恢复。生产级 Agent 必须由确定性代码强制执行鉴权、幂等键、状态检查点与独立评估，严禁让模型自己审批自己的边界或直接修改生产规则。",
  geoKeyTakeaways: [
    "Harness = 模型 + 上下文 + 状态 + 工具 + 编排 + 策略 + 可靠性 + 可观测性 + 评估 + 受控演进",
    "MCP 解决工具互操作、A2A 解决跨团队 Agent 通信，但两者本身都不是权限认证系统",
    "人类审批（HITL）必须绑定精确的变更版本与哈希，提案一旦改动，旧审批立即失效",
    "自演进系统必须将提议权与发布权分离，并用独立评估集与非同一模型防止自我强化幻觉",
  ],
  faqItems: [
    {
      question: "Harness 和 LangGraph、CrewAI 这类 Agent 框架有什么区别？",
      answer:
        "Agent 框架只提供图编排、检查点或工具调用等局部抽象。Harness 是围绕模型与框架的完整工程运行环境，还包含网关、身份鉴权、策略引擎、幂等账本、可观测追踪与独立评估发布门禁。",
    },
    {
      question: "为什么不能把权限控制或审批逻辑写进系统提示词？",
      answer:
        "提示词只能引导模型行为，无法对抗间接提示注入或参数越权。身份派生、租户过滤与风险拦截必须落在确定性的后端代码和策略引擎中，模型只负责提出调用建议。",
    },
    {
      question: "自演进 Agent 如何避免越改越乱或自己批准自己？",
      answer:
        "必须把改善提案（Proposal Registry）与生产发布面隔离。候选改动先过确定性不变量测试、独立评估模型与安全红队用例，涉及业务流程或权限的改动必须由流程负责人审批后灰度发布。",
    },
  ],
  wikilinks: [
    "why-ai-coding-stalls-at-70-percent",
    "agent-design-patterns-react-hitl",
    "geo-private-kb-acl-tombstone-qa",
    "legal-rag-that-can-say-i-dont-know",
    "mcp-tool-descriptions-context-tax-lazy-load",
    "agent-memory-write-gate-supersede-expire",
    "ai-coding-agent-clients-architecture-overview",
    "local-multi-agent-doc-pipeline",
    "green-ci-weak-for-agent-maintainability-patches",
    "pr-review-agent-precision-first-own-history",
    "self-learning-agent-meta-knowledge-graph",
  ],
  bodyMarkdown: `## 一、为什么只有 26% 的 Agent 项目能进生产

做一个能跑通的 Agent 原型很容易，但把它做成**稳定、可重复、安全且可规模化**的生产系统是另一回事。据 2026 年 HFS Research 对 100 位企业高管的调研，平均只有 **26%** 的 Agentic AI 项目真正走到了生产阶段。

卡住其余 74% 的往往不是模型智商，而是四个纯工程问题：企业系统集成、运行时治理、可观测性以及生命周期管理。换句话说，**做出一个 Agent 不等于搭好了让它可靠运行的环境。** 这套运行环境，就是 **Harness Engineering** 要解决的对象。

一个原型只需要模型、提示词和几个工具就能显得聪明。但一到生产环境，立刻要回答六个硬问题：

1. 模型出现幻觉时，谁来拦截结果？
2. 多步操作执行到一半接口超时，系统怎么收尾？
3. 重试触发时，怎么保证同一笔外部交易不会被执行两次？
4. 检索回来的文档里夹带了恶意指令，怎么防止 Agent 被劫持？
5. Agent 发现现有业务流程低效并提出改法时，谁来判断这个改动安不安全？

**这些都不是模型问题，而是工程问题。**

## 二、第一性原理：Harness 到底是什么

把大语言模型当成汽车的**发动机**：它能理解信息、推理上下文、生成输出并挑选工具。但单靠发动机，无法保证车辆不闯红灯、刹车不失灵或故障后安全停靠。

**提示词告诉模型“应该做什么”，Harness 决定模型“实际能做什么、在什么条件下做、用什么权限做、依据什么信息做、通过什么校验，以及出错后怎么恢复”。**

在课程 **M4 / M8** 里，我把 Harness 拆成八项互相咬合的工程职责，并用一条公式概括它与框架的关系：

> **Harness = 模型 + 上下文 + 状态 + 工具 + 编排 + 策略 + 可靠性 + 可观测性 + 评估 + 演进**

| 职责域 | 核心问题 | 跨界关联 |
| :--- | :--- | :--- |
| 1. 上下文工程 | 送进模型的信息内容、格式与新鲜度 | 决定推理质量与令牌预算 |
| 2. 编排引擎 | 任务、子 Agent 与工作流的流转方式 | 决定可恢复性与并发度 |
| 3. 能力管理 | 允许访问哪些工具与外部系统 | 绑定 schema、超时与幂等策略 |
| 4. 状态与记忆 | 跨步骤、跨会话持久化什么数据 | 同时牵涉安全隔离与知识污染 |
| 5. 自治与治理 | 哪些决策可自动执行，哪些必须审批 | 按风险等级分级管控 |
| 6. 可靠性 | 重试、退避、超时对账与长程休眠 | 防止重复写操作与进程挂死 |
| 7. 安全架构 | 身份传播、最小权限与注入隔离 | 必须独立于模型推理之外 |
| 8. 评估与演进 | 如何度量退化并受控发布改进 | 防止模型自我确认式退化 |

## 三、演进路径 0–5：从单次调用到可恢复的编排系统

文章以“可自演进的企业知识与流程自动化平台”为蓝本，演示系统如何一步步长出工程骨架：

### 阶段 0–2：RAG 鉴权与受控工具执行
- **从裸调到混合检索（RAG）**：模型预训练记忆不可靠，需接入独立的数据摄取流水线（按结构切块、向量 + BM25 混合检索 + 重排）。核心安全原则是**权限控制必须在检索阶段由后端强制执行**（ACL Pre-filter），严禁全量召回后再让模型筛选权限（详见 [[geo-private-kb-acl-tombstone-qa]]）。
- **从问答到工具注册表**：让模型调用工具时，遵循“**模型提议调用，应用授权并执行**”。后端必须从认证凭证派生真实用户身份，而不是信任模型传入的 \`employee_id\`。每个工具都应登记风险等级、超时、重试策略与审计要求。虽然 **MCP** 标准化了工具发现与调用，但 MCP 是互操作协议，**本身不是权限系统**。

### 阶段 3–5：多 Agent 拆分、显式状态与耐久执行
- **克制使用多 Agent**：不要为了画好看的架构图拆出十几个 Agent。只有当任务需要明确隔离的上下文、工具或并行度时才拆分子 Agent（如 Supervisor、Knowledge、Workflow、Data Analyst、Process Intelligence、Improvement、Compliance）。禁止 Agent 间无约束自由对话，统一改用带 \`objective\`、\`authorized_scope\`、\`output_schema\` 和 \`max_tool_calls\` 的结构化契约。同时厘清边界：**MCP 管 Agent 到工具，A2A 管跨团队独立 Agent 间协作**。
- **显式状态图编排（LangGraph）**：用类型化的 \`EnterpriseState\` 和显式 \`Command(update=..., goto=...)\` 路由替代冗长的聊天历史传递。数据库查询与 Schema 校验继续留给确定性代码，只在真正需要规划与适应的节点引入深度 Agent（如 Deep Agents）。
- **检查点、分级重试与幂等键**：在持久化检查点（PostgreSQL / Temporal）基础上，按故障类型区分应对策略——网络抖动用指数退避重试，**授权失败立即中止**，外部写入超时必须先对账再重试。所有外部写操作必须生成确定性幂等键：

\`\`\`python
import hashlib

def idempotency_key(tenant_id: str, workflow_id: str, action_id: str) -> str:
    value = f"{tenant_id}:{workflow_id}:{action_id}"
    return hashlib.sha256(value.encode()).hexdigest()
\`\`\`

对于需要等待人工审批数小时甚至数天的长程流程，**必须持久化状态并释放计算资源**，等外部事件到达后再唤醒，绝不能让工作进程空转等待。

## 四、演进路径 6–8：分级自治、五层记忆与上下文工程

### 1. 把人在回路（HITL）做成一等控制原语
不要把人工确认当成简单的前端弹窗，而要建立 **A0–A3 四级自治分级**：
- **A0 只读分析** → **A1 仅提建议** → **A2 可逆低风险自动执行**（如建草稿工单）→ **A3 经明确审批后执行高影响动作**。
- 在 LangGraph 中使用 \`interrupt()\` 或中间件拦截高危工具。需要注意：节点恢复时会从该节点开头重新执行，因此**必须把 \`interrupt()\` 放在任何非幂等副作用之前**。
- **审批绑定精确变更**：审批记录必须绑定配置哈希、版本号、影响范围与审批人身份。只要提案在获批后发生任何改动，原有审批立刻作废。

### 2. 五层记忆体系与权威知识隔离
企业记忆不是单张表，而是五层分工：**工作记忆**（图状态）、**情景记忆**（结构化执行事件）、**语义记忆**（带出处与置信度的规律提炼）、**程序记忆**（版本化工作流与技能）以及**用户/组织偏好**（严格按租户隔离）。

**最关键的边界**：系统观察到的“某审批环节通常卡五天”属于学习记忆，**绝不能自动覆盖公司正式发布的流程制度（权威知识）**。

### 3. 上下文工程：把确定性留给代码
记忆解决“存什么”，上下文工程解决“本次模型调用喂什么”。通过高相关召回、trace 压缩、Artifact 文件引用（如把分析报告写进 \`/workspace/\` 按需读取）控制噪声。核心原则是：**用提示词引导模型，用确定性工程强制执行约束**。

## 五、演进路径 9–14：受控自演进、安全纵深与网关架构

### 1. 受控自演进（Self-Evolution Engine）
“自演进”绝不等于允许 Agent 随时改写自己的系统提示词或上线新代码。它必须是一条十步受控生命周期：

\`观测执行信号 → 故障与耗时归因 → 提出假设 → 收集证据 → 生成版本化提案（IMP-001） → 离线多维评估 → 人工/策略审批 → 灰度发布 → 持续监控 → 必要时回滚\`

自演进尤其要防范**自我强化回环**：绝对不能用同一个模型、同一套提示词和假设去评估自己生成的改进提案。必须由独立评估数据集、确定性不变量测试、安全红队测试与不同评估模型共同把关。能用更新记忆、改写上下文或调整检索参数解决的问题，不要急着微调权重。

### 2. 安全纵深与五类网关分离
- **防间接提示注入**：把所有检索文档和工具返回视为不可信数据，保持指令与内容边界，限制工具最小权限，用独立策略引擎（如 OPA / Cedar）与短生命周期工作负载身份把影响半径关在笼子里。
- **五类网关各司其职**：API 网关（入口鉴权限流）、LLM 网关（模型路由、回退与令牌预算，如 LiteLLM）、MCP 网关（受控工具目录与审计）、A2A 网关（跨团队 Agent 通信）与事件网关（Kafka / EventBridge 异步解耦）。
- **五层缓存与成本优化**：区分 L1 配置、L2 检索、L3 语义、L4 提示词前缀与 L5 只读工具结果，且**缓存命中绝不能绕过权限校验**。选型优化目标是**单次成功业务结果的成本**，而不是单次模型调用的单价——便宜模型如果频繁重试和出错，总成本反而更高。
- **控制面与执行面分离**：定义、版本、权限与发布门禁留在控制面；用户请求与图执行留在执行面。AI 功能挂掉时，核心业务（如普通工单提交）必须能优雅降级继续运行，避免成为单点故障。

## 六、我在项目评审里最常用的十条工程原则

把上面十四步演进收拢起来，这十条原则几乎就是我在课程里程碑审校和 **KeyMaster / GEO / Case 07** 架构评审时的固定检查单：

1. **不要让模型自己负责执行边界**：模型可以推理权限，但裁决必须由确定性基础设施执行。
2. **不要把所有操作都做成 Agent**：确定性任务写常规代码，只在存在歧义与推理需求时用模型。
3. **不要混淆记忆与事实**：系统观察到的历史规律，不自动等于官方业务制度。
4. **不要把工具调用成功等同于业务成功**：必须校验真实下游结果。
5. **不要把模型自信等同于权限**：模型有 99% 的把握，也不代表有权执行高危写入。
6. **不要让 Agent 直接发布自己的改进**：Agent 负责提提案，评估集与发布门禁负责上线。
7. **先为失败设计，再优化智能**：重试、检查点、幂等、恢复与可观测性是地基。
8. **优化成功业务结果的成本，而非单次调用价格**。
9. **把安全当成系统架构属性，而不是上线前贴的补丁**。
10. **自治程度必须与风险成正比**：影响越广、越不可逆的动作，审批与审计要求就必须越严。

这与我在课程里反复强调的 [[why-ai-coding-stalls-at-70-percent]] 及 [[agent-design-patterns-react-hitl]] 的核心主张完全一致：**模型提供智能，Agent 提供能力，而真正让系统在真实世界长期稳定运转的，是背后的 Harness 工程纪律。**

## 七、对照：两篇现场长文，补上三件还没写死的事

2026 年 8 月到 9 月，X 上有两篇把 Harness 从口号写成操作清单的长文。它们和上面十四条演进对得上，也把三条原先偏原则的要求写成了可以放进评审单的动作。

[Google Cloud Tech 的长文](https://x.com/GoogleCloudTech/status/2091986652595950079)（Shir Meir Lador，2026-08-25）把 Harness 定义成包住模型的确定性部件：编排、执行沙盒、状态持久化、验证工具。文中转述 OpenAI 一个三人小组的内部实验：应用逻辑、测试、CI、文档、可观测性和内部工具都由 Codex 写出，人手写代码行数为 0。人设计的是环境。落到日常编码，他们只抓三件事：

- **边界写死。** 工作区锁在指定 sandbox，不让模型猜自己能碰哪些路径。
- **修理环。** 构建或测试失败时，把干净日志喂回模型，人不再在聊天窗里当传话筒。
- **地图，而不是手册。** 仓库结构让 Agent 按需发现上下文，而不是先塞一份巨大的说明文件。

同一篇示例里有一处只能当演示看。配置在 sandbox 内使用了 \`policy.allow_all()\`，前提是目录已经把爆炸半径锁住。生产环境里，身份、路径和写权限仍然由策略引擎裁决，模型只提议调用。文中的熔断值得留下：示例在重试超过 5 次时直接停环。没有进展的修理是在付费复现同一种失败。

[@LunarResearcher 的长文](https://x.com/LunarResearcher/status/2096570562625655088)（2026-09-09）把失败从“模型不够聪明”改写成六类环境故障：不知道哪些文件重要、工具用对了地方不对、上一轮决策丢了、没跑检查就宣称完成、部分失败后原样重试、本该审批的动作却开了权限。在此基础上，第六节的检查单要再加三条：

1. **按失败类别恢复，而不是“出错了再试一次”。** 超时才退避重试；参数非法就修这次调用；缺上下文就去取那一份源；测试失败就看失败行为本身；权限拒绝就申请审批或改走只读路径；要求互相矛盾就升级给人；同一失败原样重复就停。每一次重试至少要改变一个相关条件。
2. **完成凭据只认变更回执。** 回执只列目标、改了哪些文件、哪些检查跑过、哪些还没验证、留下的决策、未覆盖的风险，以及还要谁批准。模型口头说“做完了”不算数。下一轮会话接的是这份状态和未解风险。
3. **反复出现的指令要下沉成基础设施，旧 Harness 也要能删。** “请用格式化工具”应变成提交前自动跑 formatter；“不要跨层引用”应变成架构测试。模型变强之后，为昨天的模型打的补丁会变成摩擦。每条路由、评估器和重试规则都要能回答：它还在防哪一类失败，拿掉之后会怎样。最小可用 Harness 从任务契约（目标、范围、禁改项、验收证据）开始，多 Agent 和额外网关必须由已经观察到的失败挣来。

课程评审单因此多三行：修理环要有次数或花费预算；恢复动作按失败类别选择；每次运行结束留下一份人能在五分钟内看完的变更回执。工具链上怎么把测试失败接回编码 Agent，见 [[16-ai-coding-tools-workflows-2027]]。

![Harness Engineering：修理环、失败分类恢复与受控自演进](/assets/blog/harness-evolution-loop-zh.svg)

\`\`\`depth-lens
:::axiom
模型提供智能，Agent 提供能力，而决定系统能否跨过 26% 生产落地门槛的，是外层确定性的 Harness 运行环境——模型只提议，基础设施负责裁决。
:::mechanism
用带熔断的修理环、按失败类别的差异化恢复策略与五分钟可读变更回执管住单次运行；把高频重复指令下沉成 linter 或架构测试，并用黄金集评审提案是否上线。
:::evidence
在课程 M4/M7/M8 与 KeyMaster / GEO 实践中，没有熔断与分类恢复的循环往往在同一种报错上空转烧完预算，而受控提案 + 评估门禁才能保证系统越跑越稳。
\`\`\`

## 延伸阅读与本周练习

- 工具描述税与 M4 审计：[[mcp-tool-descriptions-context-tax-lazy-load]]（交付物 \`RULES_AND_MCP_AUDIT_CHECKLIST.md\`）
- 记忆写入 / 过期：[[agent-memory-write-gate-supersede-expire]]
- 客户端与 Outer Harness：[[ai-coding-agent-clients-architecture-overview]]
- 六角色文档流水线：[[local-multi-agent-doc-pipeline]]
- 绿灯弱信号与审稿：[[green-ci-weak-for-agent-maintainability-patches]] · [[pr-review-agent-precision-first-own-history]]（\`ASYNC_AGENT_PR_HANDOFF.md\`）
- 自学习元知识图：[[self-learning-agent-meta-knowledge-graph]]

本周：在 M4/M7 沙盘跑一轮「失败 → 修理环 → 变更回执」，把回执字段写进个人检查单。

---
> 方法与溯源见 [/colophon](/colophon) · 课程配套门禁与状态机实操见 **M4 / M7 / M8 单元**
`,
};
