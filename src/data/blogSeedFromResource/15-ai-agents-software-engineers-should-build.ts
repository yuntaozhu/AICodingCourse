import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M1–M13 与生产工程主线整理的 15 个 AI Agent 五层实战路线 */
export const FIFTEEN_AI_AGENTS_SHOULD_BUILD_POST: BlogPostRecord = {
  slug: "15-ai-agents-software-engineers-should-build",
  title: "别再只写聊天机器人了：工程师真正该动手搭建的 15 个 AI Agent 阶梯",
  subtitle: "从单次工具调用、SQL/RAG 接入到评测平台与安全沙盒：一份按工程复杂度递进的五层实操路线",
  summary:
    "调用一次大模型 API 做出聊天演示只需要半小时，但真正能进生产的 AI Agent 必须解决工具路由、记忆过期、权限边界、状态持久化、评测基线与沙盒隔离六大工程难题。结合我在 CodingEverything 课程 M1–M13 与项目实战中的教学路径，本文把 15 个实战 Agent 拆为五个递增层级，并指出其中最值得优先攻克的三个核心系统。",
  contentType: "article",
  status: "published",
  version: "v1.0",
  publishedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  readingMinutes: 16,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.0 (2026-12-22)：结合课程 M1–M13 控制面主线与生产级评测/沙盒要求发布五层 15 项实战路线。",
  ],
  tags: ["AIAgent", "Harness工程", "工具调用", "评测平台", "安全沙盒"],
  relatedModuleIds: ["m1", "m4", "m5", "m7", "m8", "m12"],
  relatedCaseIds: ["keymaster", "geo", "ai-squash-coach"],
  editorialKind: "evergreen_synthesis",
  maturityStage: "evergreen",
  sourceOrigin: "seed",
  coverImageUrl: "/assets/blog/15-ai-agents-5levels-zh.svg",
  evidenceChain: [
    {
      type: "case_study",
      label: "15 个 AI Agent 五层工程阶梯与门禁对照归档",
      url: "/assets/docs/15-ai-agents-roadmap-2027.html",
      note: "已归档本地技术栈与每项项目的核心确定性门禁清单",
    },
    {
      type: "repo",
      label: "本仓 M1–M13 课程实验与 KeyMaster / GEO / Case 07 生产骨架",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "覆盖受控文件白名单、SQL/RAG 权限预过滤、Worktree 沙盒与离线 Eval 回归",
    },
  ],
  seoTitle: "工程师真正该搭建的 15 个 AI Agent：五层工程阶梯与生产门禁",
  seoDescription:
    "从工具调用、RAG 与只读 SQL Agent 到多角色协同、AI Coding Agent、评测平台与安全沙盒，梳理工程师从 LLM 演示走向生产级系统的完整路线。",
  seoKeywords: ["AI Agent", "AI Coding Agent", "Agent评测", "安全沙盒", "软件工程"],
  geoDirectAnswer:
    "结论是：会调大模型接口只是做出聊天演示，真正决定工程师上限的是围绕模型搭建控制面。15 个必建 Agent 分为五层——前两层（工具调用、研究、记忆、RAG、只读 SQL、文档抽取）解决「能不能接入系统」，后三层（规划协同、编码审校、评测平台、安全沙盒、自我修正）解决「敢不敢进生产」。若只选三个优先动手：AI Coding Agent、Agent 评测平台与安全执行沙盒。",
  geoKeyTakeaways: [
    "普通 LLM 应用是线性请求-响应；Agent 则是「目标 → 选工具 → 观察结果 → 决定继续或终止」的有界循环",
    "先不用任何编排框架手写通一次工具调用循环，看清协议与状态流转后再引入框架",
    "多 Agent 并不天然优于单 Agent，必须用同题集对比单模型基线并证明增量收益",
    "AI Coding Agent、Agent 评测平台与安全执行沙盒是投资回报最高的三个工程练手项目",
  ],
  faqItems: [
    {
      question: "为什么不建议新手第一天就从多 Agent 协作开始搭？",
      answer:
        "多 Agent 会同步放大重复劳动、状态冲突、延迟与 Token 成本。在没有跑通单 Agent 工具循环、独立评测基线与状态持久化前，多角色只会让错误更难定位。",
    },
    {
      question: "这 15 个项目里如果时间有限，最先做哪三个？",
      answer:
        "优先做 10 号「AI Coding Agent」、13 号「Agent 评测平台」与 14 号「安全执行沙盒」。它们分别对应上下文与工具编排、客观质量度量以及生产级权限隔离。",
    },
    {
      question: "为什么强调先手写工具调用循环，再使用 LangGraph 等编排框架？",
      answer:
        "框架的价值在于简化状态管理与恢复，而不是掩盖底层边界。自己用几十行 Python 写过参数校验、路径限制与循环上限后，才知道框架替你管了什么、漏了什么。",
    },
  ],
  wikilinks: [
    "harness-engineering-reliable-self-evolving-agents",
    "agent-design-patterns-react-hitl",
    "agent-sandbox-idle-cost-autosleep",
    "ci-gates-over-agents-md-completion-evidence",
  ],
  bodyMarkdown: `## 一、先划清界限：聊天演示 vs 生产级 Agent

我在带 **CodingEverything** 课程时，几乎每位同学都跑通过几行代码调大模型接口、做过一个能对话的网页或基础 RAG 演示。但从「调用接口」跨到「构建 Agent」，工程复杂度会发生一次断崖式跃迁：

\`\`\`mermaid
flowchart LR
  Goal["1. 接收用户目标"] --> Runtime["2. Agent 运行时（带步数与权限边界）"]
  Runtime --> LLM["3. 模型决定下一步动作或工具"]
  LLM --> Exec["4. 确定性代码校验参数并执行工具"]
  Exec --> Obs["5. 观察返回结果并更新状态"]
  Obs --> Judge{"6. 是否达成验收或触发上限？"}
  Judge -->|未完成且在预算内| LLM
  Judge -->|完成或触顶熔断| Out["7. 输出可核对结论或交人工"]
\`\`\`

一旦进入这个循环，你就必须回答六个纯软件工程问题：模型如何选对工具、跨步如何记住状态、多角色怎样协同、怎样阻止危险动作、如何判断结果对不对，以及工具报错后怎样恢复。下面这 **15 个实战项目**，正是按这六个问题从浅入深排出来的五层阶梯。

![工程师必建的 15 个 AI Agent：从「给能力」到「保可靠」的五层阶梯](/assets/blog/15-ai-agents-5levels-zh.svg)

---

## 二、Level 1：理解执行循环与基础能力（第 1–3 项）

这一层只需要一台笔记本、Python 与本地 Ollama 或兼容接口，重点是看清「模型提议、代码执行」的边界。

| 序号 | 项目名称 | 建议周期与栈 | 核心实现要点 | 必守工程边界 |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **工具调用 Agent** | 3–5 小时 · Python / Ollama | 实现 \`list_files\`、\`read_file\`、\`search_code\` 三个只读工具与循环体 | **绝不让模型执行任意 Python 代码**；仅开放注册工具、校验参数、写文件必须人工审批且设最大步数 |
| **2** | **研究 Agent** | 5–7 小时 · Python / Search API | 规划子问题列表 → \`search_web\` → \`extract_page\` → 对比证据出报告 | 搜到的网页可能过时或互相矛盾；必须保存来源元数据与 URL，严格区分核验事实与模型推论 |
| **3** | **记忆增强 Agent** | 5–8 小时 · Python / SQLite / 向量 | 区分当前任务短期记忆与跨会话长期记忆（语言偏好、架构决策） | 记忆不是越多越好；必须实现过期淘汰（TTL）、重要度评分、去重与旧决策修正机制（对照 [[agent-memory-write-gate-supersede-expire]]） |

---

## 三、Level 2：接入真实数据与业务系统（第 4–6 项）

从这一层开始，Agent 接入真实文档库、关系型数据库与票据流，任何一次幻觉或越权都会直接伤及业务。

| 序号 | 项目名称 | 建议周期与栈 | 核心实现要点 | 必守工程边界 |
| :--- | :--- | :--- | :--- | :--- |
| **4** | **RAG 知识库 Agent** | 1–2 天 · PostgreSQL / pgvector | 文档解析 → 切块 → 嵌入入库；检索时注入上下文并声明「无证据即拒答」 | **系统上限由检索决定**，不在模型；重点调切块重叠、元数据前置过滤、混合检索与重排（见 [[enterprise-rag-ingestion-hybrid-retrieval]]） |
| **5** | **SQL 数据库 Agent** | 1–2 天 · PostgreSQL / SQLAlchemy | 先通过 \`information_schema\` 读取表结构，再生成查询并解释结果 | **永不因 SQL 看起来合理就放行**；必须限定只读数据库账号、仅允许 \`SELECT\`、强制超时与返回行数上限 |
| **6** | **文档智能抽取 Agent** | 1–2 天 · PyMuPDF / Pydantic / OCR | 从发票或合同抽取编号、供应商、金额与明细，并用 Pydantic 严格校验 | **JSON 结构合法不代表数字正确**；必须叠加算术校验（如税额加总）与低置信度/高金额人工复核 |

---

## 四、Level 3：规划、协同与持久化工作流（第 7–9 项）

当任务跨越多步骤、多系统且执行耗时拉长到分钟乃至小时级时，内存里的 \`while\` 循环会立刻失效。

| 序号 | 项目名称 | 建议周期与栈 | 核心实现要点 | 必守工程边界 |
| :--- | :--- | :--- | :--- | :--- |
| **7** | **任务规划 Agent** | 1–2 天 · Python / Pydantic | 将目标转为带 \`dependencies\` 与 \`status\` 的结构化任务列表并持久化 | 模型生成的计划可能缺依赖或成环；执行前必须做 DAG 无环校验，并允许运行时发现新信息后动态修订 |
| **8** | **多 Agent 研究系统** | 2–3 天 · LangGraph / 自定义编排 | 拆分为研究员、分析员、事实核查员与报告撰写员四角色协同 | **多 Agent 并不自动更强**；常见翻车是重复搜同一批词或结论打架，必须用同题集对照单 Agent 基线 |
| **9** | **工作流自动化 Agent** | 3–5 天 · Redis / PostgreSQL / 队列 | 用持久化状态机（\`PENDING → VERIFIED → ACCOUNT_CREATED → COMPLETED\`）驱动跨系统动作 | 应对进程崩溃与消息重放；每步落库状态、全局绑定幂等键（Idempotency Key），瞬态失败走指数退避有界重试 |

---

## 五、Level 4：软件工程专用 Agent（第 10–12 项）

这一层把能力反哺回研发流水线本身，也是我们在课程 **M5 / M6 / M9** 中重点演练的区域。

| 序号 | 项目名称 | 建议周期与栈 | 核心实现要点 | 必守工程边界 |
| :--- | :--- | :--- | :--- | :--- |
| **10** | **AI Coding Agent ★** | 4–7 天 · Ollama / Qwen3 / Git | 探索仓库 → 读文件 → 搜符号 → 提交局部 Diff → 跑测试 → 解释变更 | 能写片段不等于能安全改全仓；必须做读写权限分离、目录白名单、局部 Diff 交付与人工合入审批 |
| **11** | **自动代码审校 Agent** | 3–5 天 · GitHub API / 静态分析 | 只传 \`git diff\` 与必要上下文，输出带文件、行号与严重度的结构化评审 | 发布前校验行号确实存在于当前 Diff；核心指标是**精确度与人类采纳率**，防止噪声评论耗尽团队耐心（见 [[pr-review-agent-precision-first-own-history]]） |
| **12** | **自主测试 Agent** | 4–7 天 · pytest / Playwright | 分析函数分支与边界条件（零值、负数、超界、类型错误），在受限环境中执行测试并依据报错修正 | **高覆盖率可能是假象**，因为模型常照着实现里的错误假设写测试；需配合变异测试或手工边界集验证抓虫能力 |

---

## 六、Level 5：生产级 Agent 基础设施（第 13–15 项）

前两层让模型「能干活」，而真正决定系统「能不能上线」的，是第 13 到第 15 项底座。

\`\`\`explorable-causal
{
  "nodes": [
    { "id": "cap", "label": "仅做 Level 1–2（只管接工具与 RAG）" },
    { "id": "blind", "label": "升级提示词或换模型后质量回退无感知" },
    { "id": "eval", "label": "补齐 13. 评测平台（成功率/成本/延迟账本）" },
    { "id": "sandbox", "label": "补齐 14. 安全沙盒（Worktree 与容器隔离）" },
    { "id": "prod", "label": "可控、可回滚、成本可审计的生产级 Agent" }
  ],
  "edges": [
    { "from": "cap", "to": "blind" },
    { "from": "eval", "to": "prod" },
    { "from": "sandbox", "to": "prod" }
  ]
}
\`\`\`

### 13. Agent 评测平台 ★

不要凭「体感好像变好了」升级模型或改提示词。一个最小可用的评测平台需要用同一批固定任务集对照不同配置（例如「基础直调」vs「带仓库地图 + 有界重试」），并持久化记录模型版本、提示词版本与工具配置，长期追踪以下七项指标：

| 核心指标 | 度量含义 |
| :--- | :--- |
| **Task Success** | 多次重复运行下是否真正满足客观验收标准 |
| **Tool Accuracy** | 是否选对工具且传参符合 Schema |
| **Latency** | 端到端任务耗时分布（P50 / P95） |
| **Token Usage & Cost** | 单次成功结果实际消耗的 Token 与总费用 |
| **Retry Count** | 工具或格式出错后自我恢复的频率 |
| **Intervention Rate** | 多大比例的任务最终仍需人工接管 |

### 14. 安全执行沙盒 ★

只要 Agent 拿到了文件系统与终端权限，它就能删文件、装依赖、跑脚本甚至读取敏感环境变量。工程起步可以先用 **临时 Git worktree** 把变更锁在独立分支，生产级则必须引入容器与权限隔离：文件目录白名单、受限外网出口、CPU/内存硬限额、执行超时、严禁注入生产凭证，以及敏感动作二次审批。

### 15. 自我修正 Agent

把规划、实现、校验与失败恢复串进有界循环（例如 \`MAX_ATTEMPTS = 3\`）。关键点在于：**重试不等于修正**。如果只喂回一句「执行失败」，模型大概率换个姿势犯同一个错；必须把结构化报错堆栈、变更 Diff 留存与最后一次编辑后的测试结果回喂给模型，并在到达上限后立即熔断交人。

---

## 七、时间有限时怎么选：最值得优先攻克的 3 个项目

如果你不想一下子铺开 15 个项目，我在课程和带团队时最推荐先做通以下三项，它们覆盖了生产级 Agent 工程 80% 的核心矛盾：

1. **10 号：AI Coding Agent** —— 一次练全工具调用、仓库上下文收集、局部 Diff 与 Git 门禁。
2. **13 号：Agent 评测平台** —— 用可复现的任务集、多次采样与客观断言，终结「盲改提示词」。
3. **14 号：安全执行沙盒** —— 把爆炸半径锁在 Worktree 与隔离容器里，守住权限与成本红线。

\`\`\`depth-lens
:::axiom
会调大模型接口只能做出聊天演示；围绕模型搭建状态机、权限边界、客观评测与隔离沙盒，才是把能力变成工程系统的分水岭。
:::mechanism
先不依赖编排框架手写通工具调用循环（看清协议与报错传递），再按「能力接入 → 规划持久化 → 评测与沙盒」五层逐级补齐运行护栏。
:::evidence
在课程 KeyMaster 与 GEO 实战中，先立住目录白名单、只读检索边界与固定题集回归的学员，项目在第 70% 拐点的返工率远低于直接堆多 Agent 框架的团队。
\`\`\`

---

## 八、本周动手检查单（可直接存入个人知识库）

- [ ] 不用任何第三方 Agent 框架，手写一个包含 \`list_files\` / \`read_file\` / 步数上限的最小 Python 工具循环
- [ ] 为你的 SQL 或文件操作 Agent 加上只读权限边界与参数 Schema 校验，补一条越权拦截测试
- [ ] 准备 10–20 道带预期结果的固定评测集，记录改动提示词或工具前后的成功率与 Token 成本对比
- [ ] 给具备写代码或执行命令权限的 Agent 加上 Git worktree 或容器沙盒，剥离所有生产环境变量

---
> 方法与溯源见 [/colophon](/colophon) · 对应课程模块：**M1 / M4 / M5 / M7 / M8 / M12** · 实战案例：**KeyMaster / GEO / Case 07**
`,
};
