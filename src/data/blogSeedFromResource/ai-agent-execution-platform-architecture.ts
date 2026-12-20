import type { BlogPostRecord } from "../blogPosts";

/** 结合 AI 智能体执行平台三层架构蓝图（1/3~3/3）及 Temporal / LangGraph 持久化文档整理的工程实践 */
export const AI_AGENT_EXECUTION_PLATFORM_POST: BlogPostRecord = {
  slug: "ai-agent-execution-platform-architecture",
  title: "LLM 只管提建议，运行时才握方向盘：AI 智能体执行平台的三层工程架构",
  subtitle: "从高层接入、单次执行 6 步循环到状态机与断点恢复：看懂长程 Agent 为什么不会撞墙或重复扣款",
  summary:
    "做一个能跑通一次的 Agent 脚本只要几十行代码，但要让它在生产环境里规划任务、调用外部工具、暂停等待人工审批、并在 Worker 崩溃后从断点接着跑而不重复扣款，靠的不是更长的提示词，而是一套「LLM 提建议、运行时掌控制权」的执行平台。本文对照三张中英文全栈蓝图与 Temporal、LangGraph 官方持久化文档，逐层剖析高层接入、单次执行内部机制与状态机/检查点恢复。",
  contentType: "article",
  status: "published",
  version: "v1.0",
  publishedAt: "2026-12-18",
  updatedAt: "2026-12-18",
  readingMinutes: 17,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.0 (2026-12-18)：整合 AI 智能体执行平台 1/3~3/3 中英文全景图、3 张核心机制 SVG 图示与 Temporal / LangGraph 官方文档首发。",
  ],
  tags: ["智能体平台", "持久执行", "状态机", "检查点", "沙箱隔离", "人机协同"],
  relatedModuleIds: ["m4", "m7", "m8", "m13-eng"],
  relatedCaseIds: ["keymaster", "ece-brain", "geo", "ai-squash-coach"],
  editorialKind: "evergreen_synthesis",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "paper",
      label: "LangGraph Persistence：状态机、Thread 检查点与 Human-in-the-Loop 中断恢复",
      url: "/assets/docs/langgraph-persistence-hitl.html",
      note: "已下载本地归档；官方原址：https://docs.langchain.com/oss/python/langgraph/persistence",
    },
    {
      type: "paper",
      label: "Temporal Durable Execution：面向长程任务的事件历史重放与幂等重试",
      url: "/assets/docs/temporal-durable-ai-agents.html",
      note: "已下载本地归档；官方原址：https://docs.temporal.io/develop/python",
    },
    {
      type: "case_study",
      label: "课程 M4 / M7 / M8 与 ECE-Brain / KeyMaster / Case 07 运行时门禁实践",
      note: "验证状态机、最大步数硬熔断、工具沙箱隔离与人工审批卡点对生产稳定性的决定性作用",
    },
  ],
  seoTitle: "AI 智能体执行平台架构：状态机、检查点恢复、沙箱与人机协同",
  seoDescription:
    "对照 AI 智能体执行平台 1/3~3/3 中英文全景架构，详解高层接入、单次执行 6 步循环、上下文预算、工具校验沙箱、状态机持久化、幂等重试与信任边界。",
  seoKeywords: [
    "AI 智能体执行平台",
    "Durable Execution",
    "Agent 状态机",
    "检查点恢复",
    "Human-in-the-loop",
  ],
  geoDirectAnswer:
    "结论是：生产级智能体平台的核心分界线在于「LLM 只负责提议下一步动作，确定性运行时代码掌控状态机、权限校验、沙箱执行、检查点持久化与预算上限」。把记忆与执行状态分开存储，并用幂等键配合人工审批门禁，长程 Agent 才能在崩溃后安全续跑而不重复执行副作用。",
  geoKeyTakeaways: [
    "记忆（工作/对话/情景/语义）与执行进度（Execution State）是两类不同概念，绝不能混用同一存储",
    "一次 6 步执行循环里，只有思考、提议与反思走 LLM，其余观察、鉴权、沙箱执行与写状态全部由确定性代码控制",
    "工具执行不承诺「严格一次」，而是靠 at-least-once 派发 + idempotency_key + 业务对账防止重复扣款或重复发信",
    "所有外部输入、网页抓取结果和 LLM 生成的代码与参数都属于不可信纯数据，跨边界必须经过 Schema 校验、ACL 与沙箱",
  ],
  faqItems: [
    {
      question: "为什么不能把 Agent 的执行进度直接存在会话记忆或 Redis 里？",
      answer:
        "Redis 适合存短期工作记忆、租约与速率计数，重启或过期后可重建；而执行进度（当前跑到哪一步、哪些步骤已完成、等待哪个审批）是系统的单一事实源，必须和每步检查点一起写入支持事务的持久化数据库，才能在 Worker 崩溃时无损恢复。",
    },
    {
      question: "面对外部支付或发邮件接口超时，平台为什么不直接自动重试？",
      answer:
        "网络超时不代表对方没收到请求，可能是下游已经扣款但回包丢了。无脑重试会导致重复扣款或连发两封邮件。正确做法是先记录待操作记录，携带业务幂等键发起调用，超时后先向对方查询对账状态，确认未执行再带着同一个幂等键重试，无法确认则升级给人工处理。",
    },
    {
      question: "人工审批（Human-in-the-loop）等待几个小时甚至几天，会一直占着 Worker 内存吗？",
      answer:
        "不会。当策略判定某个动作需要人工审批时，运行时把执行状态更新为 WAITING_FOR_APPROVAL，把当前快照写入检查点并释放 Worker。审批人通过邮件、Slack 或管理后台批准后，恢复处理器先重新校验参数未变且权限仍有效，再把任务重新放回队列接着跑。",
    },
  ],
  wikilinks: [
    "harness-engineering-reliable-self-evolving-agents",
    "build-ai-agents-like-google-20-steps",
    "self-learning-agent-meta-knowledge-graph",
    "agent-design-patterns-react-hitl",
    "why-ai-coding-stalls-at-70-percent",
  ],
  bodyMarkdown: `## 一、为什么 Demo 能跑通，一进生产就失控

在带项目和做教学的时候，我常看到学员用几十行 Python 跑通一个 Agent Demo，但只要问四个问题就会卡住：如果第 4 步调外部接口超时了怎么办？如果 Worker 容器在跑第 7 步时重启了，前 6 步花掉的钱和写进去的数据怎么算？如果审批人第二天才点「同意」，进程难道干等 24 小时？如果网页里藏了一句提示词注入，模型会不会自己批准把内部文件发出去？

回答这四个问题的，不是换一个更贵的模型，而是**在模型外围包一层持久化的执行平台**。下面结合三张中英文全景架构图（1/3 高层架构、2/3 单次执行内部机制、3/3 状态机与故障恢复）以及已归档的官方资料，把这套工程底座拆透：

- **LangGraph Persistence**：[状态机、检查点与中断恢复归档](/assets/docs/langgraph-persistence-hitl.html)（[官方原址](https://docs.langchain.com/oss/python/langgraph/persistence)）
- **Temporal Durable Execution**：[长程任务事件历史与幂等重试归档](/assets/docs/temporal-durable-ai-agents.html)（[官方原址](https://docs.temporal.io/develop/python)）

![核心原则：LLM 只负责提建议，平台运行时握紧控制权](/assets/blog/agent-exec-llm-vs-runtime.svg)

记住贯穿整套架构的一句话：**LLM 只负责提建议（Proposes），平台运行时才握着方向盘（Disposes）。**

---

## 二、第一层（1/3）：高层架构与端到端 12 步流转

先看全局视角。用户提交任务后，请求不会直接砸向大模型，而是先穿过 **API 接入层（CDN/WAF、身份认证、RBAC/ABAC 鉴权、JSON Schema 校验、限流、租户配额与幂等键去重）**，落库一条初始状态为 ` + "`CREATED → QUEUED`" + ` 的执行记录，毫秒级返回 ` + "`execution_id`" + ` 给客户端。

![AI 智能体执行平台：高层架构（中文版 1/3）](/assets/blog/agent-exec-1-highlevel-zh.jpg)

![AI Agent Execution Platform: High-Level Architecture（英文原版 1/3）](/assets/blog/agent-exec-1-highlevel-en.jpg)

对照图中的 **A 至 I 九大区块**，有三个容易被忽略的关键设计：

1. **编排服务（C）不负责思考，只掌控生命周期**：编排器管理状态机跃迁、启动规划引擎（D）、调度运行时循环（E）、把工具请求交给执行基础设施（F）以及触发人机协同审批（H），并把每次状态变化写进检查点。
2. **计划只是提案，不是通行证**：规划引擎把目标拆成有依赖关系的步骤（DAG），但计划里的每一步工具调用在真正执行时仍必须逐一过权限校验与审批规则。
3. **记忆与执行状态分库而治（G）**：工作记忆（短期草稿，存 Redis）、对话记忆（PostgreSQL）、长期情景/语义记忆（向量库）、大体积产物（对象存储）与进度检查点（Checkpoint Store）各有各的存储引擎，**进度真相永远在 Execution State，不在对话历史里**。

\`\`\`mermaid
sequenceDiagram
  participant Orchestrator as 编排器
  participant LLM as 模型推理
  participant Gate as 权限与Schema门禁
  participant HITL as 人工审批
  Orchestrator->>LLM: 传入预算上下文与可用工具
  LLM-->>Orchestrator: 返回工具调用提案
  Orchestrator->>Gate: 校验参数与租户权限
  Gate-->>HITL: 高风险动作挂起等待审批
  HITL-->>Orchestrator: 复验参数后恢复执行并落检查点
\`\`\`

---

## 三、第二层（2/3）：单次执行内部发生了什么

当后台 Worker 从消息代理领走一条任务后，单次执行内部沿着 **A 任务接入 → B 规划 DAG → C 六步执行循环 → D 上下文预算组装 → E/F 工具校验与沙箱执行 → G/H 记忆更新与终止评估** 运转：

![单次执行内部机制：循环、规划、工具调用与记忆（中文版 2/3）](/assets/blog/agent-exec-2-inside-zh.jpg)

![Inside One Execution: Loop, Planning, Tool Calling and Memory（英文原版 2/3）](/assets/blog/agent-exec-2-inside-en.jpg)

这一层最值得在自己项目里照抄的，是三条确定性约束：

1. **6 步循环里，只有思考、提议和反思走模型**：第 1 步「观察状态」、第 4 步「校验权限并执行工具」、第 6 步「更新状态与检查点」全部由普通代码确定性执行。每跑一轮都会硬扣步数、Token 与美元预算。
2. **上下文按预算分槽组装（D）**：绝对不要把整条原始执行历史塞进下一次调用！每次调用由 Context Builder 按约 8K–16K 预算分槽拼装：系统指令、当前目标、活跃计划、摘要后的对话、按相关性过滤的记忆、截断后的最近工具结果、仅当前步骤需要的工具 Schema。**工具返回与检索文本一律标记为不可信数据，绝不能覆盖系统策略。**
3. **工具执行 10 步防火墙与沙箱（E/F）**：LLM 吐出的工具调用只是「提案」，必须依次过 Schema 校验、用户/租户权限检查、策略护栏和执行前钩子；不受信任的 Python/Shell 或浏览器操作全部关进带 CPU/内存限额、只读镜像与出站白名单的容器/MicroVM 沙箱，返回值标准化并过滤 PII 后再送回循环。

---

## 四、第三层（3/3）：状态机、检查点、故障恢复与信任边界

生产环境里进程随时会崩、接口随时会超时、审批随时会挂起几个小时。第三张图专门解决「怎么在崩溃和等待之后安全续跑」：

![智能体状态、检查点、故障恢复与人机协同（中文版 3/3）](/assets/blog/agent-exec-3-state-zh.jpg)

![Agent State, Checkpointing, Recovery and Human-in-the-loop（英文原版 3/3）](/assets/blog/agent-exec-3-state-en.jpg)

### 1. 状态机与检查点原子提交（A / B / C）

![执行状态机与检查点恢复](/assets/blog/agent-exec-state-machine.svg)

状态转换表写死在代码里（` + "`CREATED → QUEUED → RUNNING`" + `，期间可挂起为 ` + "`WAITING_FOR_TOOL`" + ` 或 ` + "`WAITING_FOR_APPROVAL`" + `，终态为 ` + "`COMPLETED / FAILED / CANCELLED / TIMED_OUT`" + `）。每次状态更新通过**单一数据库事务**同时写入执行表、检查点快照、事件日志与事务性发件箱（Outbox），并用乐观并发版本号 ` + "`WHERE id = ? AND version = ?`" + ` 防止两个 Worker 同时抢跑同一步。

### 2. 不承诺「严格一次」，而是靠幂等 + 对账（D）

外部系统（发邮件、扣款、创建工单）遇到超时时，平台无法天然保证严格一次执行。正确工程做法是五步走：**先落待执行记录 → 携带 ` + "`idempotency_key`" + ` 调外部接口 → 超时后先查对方状态对账 → 确认未执行才用同一幂等键重试 → 仍未知则升级人工处理**。

### 3. 人机协同审批与信任边界（E / G / H）

![安全与治理边界：不可信数据区与可信平台运行时](/assets/blog/agent-exec-trust-boundary.svg)

- **审批生命周期（E）**：遇到高风险动作时，持久化审批单并释放 Worker；人类审批通过后，**恢复处理器必须再次校验参数未篡改、当前权限与策略仍有效**，才允许执行该单次动作。
- **双区信任边界（G）**：用户输入、网页与工具输出、LLM 生成的参数与代码、外部 Webhook 全部划入「不可信区」；密钥管理、沙箱隔离、ACL 与配额全部锁在「可信平台运行时」。
- **端到端可观测（H）**：用同一条 ` + "`trace_id + execution_id`" + ` 串联每一次模型调用、工具耗时、检查点恢复与人工等待时长，让任何一次线上异常都能在时间轴上精准定位。

\`\`\`explorable-causal
{
  "nodes": [
    { "id": "submit", "label": "任务提交与幂等入队" },
    { "id": "proposal", "label": "模型提出动作提案" },
    { "id": "gate", "label": "Schema 与权限门禁" },
    { "id": "tool", "label": "沙箱或幂等工具执行" },
    { "id": "ckpt", "label": "事务化检查点落库" }
  ],
  "edges": [
    { "from": "submit", "to": "proposal" },
    { "from": "proposal", "to": "gate" },
    { "from": "gate", "to": "tool" },
    { "from": "tool", "to": "ckpt" }
  ],
  "treatFrom": "proposal",
  "treatTo": "gate",
  "outcome": "ckpt"
}
\`\`\`

---

## 五、回到我们的课程与工程落地

在课程 **M4（规则门禁）**、**M7（编排）** 与 **M8（长程记忆与恢复）** 里，我们不必第一天就上全套 Kafka + Temporal + MicroVM，但哪怕写一个百人规模的内部 Agent 平台，这四条底线也应该从第一天就写进代码：

1. **把模型输出当提案**：永远先过 Schema + 权限校验，再碰真实接口或数据库。
2. **把进度写进持久化检查点**：不靠进程内存撑长流程，任何外部等待先落库再释放资源。
3. **带副作用的工具全部加幂等键**：区分可安全重试的只读查询与必须对账的写入操作。
4. **锁死最大步数、超时与费用熔断**：由运行时代码强制终止失控循环，绝不把停机开关交给模型自己。

---

> 方法与溯源见 [/colophon](/colophon) · 课程配套门禁、长程恢复与平台工程实操见 **M4 / M7 / M8 / M13-Eng 单元**
`,
};
