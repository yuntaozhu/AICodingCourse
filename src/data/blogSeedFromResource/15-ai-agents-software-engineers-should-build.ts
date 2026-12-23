import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M1–M13 与生产工程主线整理的 15 个 AI Agent 五层实战路线 */
export const FIFTEEN_AI_AGENTS_SHOULD_BUILD_POST: BlogPostRecord = {
  slug: "15-ai-agents-software-engineers-should-build",
  title: "真正能进生产的 15 个 AI Agent：从工具调用到评测沙盒的五层实战路线",
  subtitle: "从单次工具调用、SQL/RAG 接入到评测平台与安全沙盒：一份按工程复杂度递进的五层实操路线",
  summary:
    "调用一次大模型 API 做出聊天演示只需要半小时，但真正能进生产的 AI Agent 必须解决工具路由、记忆过期、权限边界、状态持久化、评测基线与沙盒隔离六大工程难题。结合我在 CodingEverything 课程 M1–M13 与项目实战中的教学路径，本文把 15 个实战 Agent 拆为五个递增层级，逐一给出核心架构、最小代码骨架与关键工程门禁。",
  contentType: "article",
  status: "published",
  version: "v1.2",
  publishedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  readingMinutes: 22,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.2 (2026-12-22)：优化标题聚焦生产实战，补全 RAG 约束提示词、多 Agent 编排函数签名、代码审校结构化 JSON、沙盒测试执行器代码，并新增 Level 4–5 协同与路线技术栈两张中文 SVG 图表。",
    "v1.1 (2026-12-22)：补全全部 15 个 Agent 的独立架构流、最小 Python/SQL/Pydantic 代码骨架、工程挑战与课程映射。",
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
  seoTitle: "真正能进生产的 15 个 AI Agent：从工具调用到评测沙盒的五层实战路线",
  seoDescription:
    "逐一详解 15 个必建 AI Agent：工具调用、研究、记忆、RAG、只读 SQL、文档抽取、规划、多 Agent、工作流、AI Coding、代码审校、自主测试、评测平台、安全沙盒与自我修正。",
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

我在带 **CodingEverything** 课程时，几乎每位同学都跑通过几行代码调大模型接口、做过一个能对话的网页或基础 RAG 演示。那是一个不错的起点，但「给大模型发消息并拿回文本」与「构建一个能独立完成工程任务的 AI Agent」之间，隔着一整套软件工程边界。

普通 LLM 应用走的是一条直线：\`用户输入 → 模型 API → 生成回复 → 返回用户\`。而 Agent 必须理解目标、自主选择外部工具、观察真实返回并决定下一步继续还是结束：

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

一旦进入这个循环，六个躲不开的工程问题立刻浮出水面：
- 模型如何稳定选对工具？
- 跨步之间如何记住并淘汰信息？
- 多角色之间如何协调而不是互相打架？
- 怎样防止模型执行高危操作？
- 怎样证明输出真的对了？
- 工具报错或服务崩溃后怎样安全恢复？

下面这 **15 个实战项目**，按难度与系统复杂度分成五层，不需要一口气全做完，但每一层都在补齐一块真实的工程拼图。

![工程师必建的 15 个 AI Agent：从「给能力」到「保可靠」的五层阶梯](/assets/blog/15-ai-agents-5levels-zh.svg)

---

## 二、Level 1：理解执行循环与基础能力（第 1–3 项）

这一层只需要一台笔记本、Python 与本地 Ollama 或兼容接口，重点是看清「模型提议、代码执行」的边界。

### 1. 工具调用 Agent（Tool-Calling Agent）

- **难度**：初级 ｜ **预计工时**：3–5 小时 ｜ **技术栈**：Python、OpenAI 兼容接口、Ollama

普通聊天机器人被问到「列出我项目里的所有 Python 文件」时，只能教你用 \`os.walk()\`；而接了文件系统工具的 Agent 可以直接扫目录并返回真实结果。

**执行流程**：\`用户请求 → 模型选工具 → Python 路由分发（list_files / read_file / search_code）→ 回传结果 → 循环直至给出最终答案\`。

\`\`\`python
import os

def list_files(directory: str) -> list[str]:
    results = []
    for root, _dirs, files in os.walk(directory):
        for filename in files:
            results.append(os.path.join(root, filename))
    return results

def read_file(path: str) -> str:
    with open(path, "r", encoding="utf-8") as f:
        return f.read()

def search_code(directory: str, keyword: str) -> list[str]:
    matches = []
    for root, _dirs, files in os.walk(directory):
        for filename in files:
            if not filename.endswith(".py"):
                continue
            path = os.path.join(root, filename)
            if keyword in read_file(path):
                matches.append(path)
    return matches
\`\`\`

**工程难点与进阶**：绝不允许模型直接执行任意 Python 代码。它只能请求显式注册白名单里的工具，所有路径参数必须校验且限制在工作目录内；如果后续要加 \`write_file()\`，必须要求修改已有文件前经过人工确认，并设死最大循环步数（对应课程 **M1 / M4** 工具门禁）。

### 2. 研究 Agent（Research Agent）

- **难度**：初级 ｜ **预计工时**：5–7 小时 ｜ **技术栈**：Python、搜索 API、LLM

研究 Agent 不能靠模型背过的旧知识答「高并发事务场景下 PostgreSQL 与 MongoDB 的差异」，而必须走完：**问题规划 → 搜索网页 → 抓取正文 → 抽取证据 → 对比综合 → 输出带引用的报告**。

\`\`\`python
def search_web(query: str):
    """检索网页并返回候选链接与摘要"""
    pass

def extract_page(url: str):
    """打开原文并抽取可读正文"""
    pass
\`\`\`

规划器先产出子问题清单（如事务机制、索引差异、扩展权衡），逐条检索后再合并撰写。**工程难点**在于搜索结果往往过时、重复或夹带无依据吹嘘，必须在系统侧保存来源元数据与 URL，严格把「打开核验过的原文证据」与「模型自己的综合推断」分开（可对照 [[research-evidence-ledger-citation-pass]]）。

### 3. 记忆增强 Agent（Memory-Augmented Agent）

- **难度**：初中级 ｜ **预计工时**：5–8 小时 ｜ **技术栈**：Python、SQLite、嵌入模型、向量库

默认 Agent 每次会话结束就彻底失忆，但真实助手需要记住「团队后端用 Go」「已否决 Redis」「上线前必须人工审批」等长期事实。设计上至少分两层：**短期工作记忆**（近期消息与当前任务状态）与**长期记忆**（跨会话持久化事实）。

\`\`\`sql
CREATE TABLE memories (
    id INTEGER PRIMARY KEY,
    content TEXT NOT NULL,
    category TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

**工程难点**：记忆越多并不代表系统越聪明。过时、无关或互相矛盾的记忆会把回答带偏。从第一版起就要加上过期时间（TTL）、重要度评分、去重与旧决策取代机制（详见 [[agent-memory-write-gate-supersede-expire]]）。

---

## 三、Level 2：接入真实数据与业务系统（第 4–6 项）

### 4. RAG 知识库 Agent

- **难度**：中级 ｜ **预计工时**：1–2 天 ｜ **技术栈**：Python、PostgreSQL / pgvector、嵌入模型

让 Agent 基于工程文档、API 规格、产品手册与架构决策记录回答「为什么这个服务选了 Kafka 而不是 RabbitMQ」。

- **离线摄取**：文档解析 → 切块 → 生成向量 → 连同权限与来源元数据一起入库。
- **在线检索**：问题向量化 → 召回候选片段 → 在提示词中明确约束「仅依据给定上下文作答，信息不足必须直说不知道」。

\`\`\`python
RAG_GROUNDED_PROMPT = """
Answer the question using only the retrieved context below.
If the context does not contain enough evidence, say so explicitly.
Cite source file names and section titles for every factual claim.
"""
\`\`\`

**工程难点**：检索质量往往是整套系统的上限。如果关键段落根本没被召回，换再强的模型也只能靠猜填洞。重点要打磨切块大小与重叠率、权限元数据前置过滤、BM25 + 向量混合检索以及重排（见 [[enterprise-rag-ingestion-hybrid-retrieval]]）。

### 5. SQL 数据库 Agent

- **难度**：中级 ｜ **预计工时**：1–2 天 ｜ **技术栈**：Python、PostgreSQL、SQLAlchemy

后端开发最实用的 Agent 之一：把「上个月贡献收入最高的 5 位客户是谁」这类自然语言转成 SQL 并解释结果。核心流为：**自然语言 → 表结构探查 → SQL 生成 → 语法与规则校验 → 只读执行 → 结果解释**。

\`\`\`python
def get_schema(connection, table_name: str):
    query = """
        SELECT column_name, data_type
        FROM information_schema.columns
        WHERE table_name = :table_name
    """
    return connection.execute(query, {"table_name": table_name}).fetchall()
\`\`\`

**工程难点**：永远不要因为模型生成的 SQL「看起来很像对的」就直接放行。第一版就必须写死五道防线：仅允许 \`SELECT\`、使用**数据库级只读账号**、强制查询超时、限制最大返回行数、拒绝多语句拼接并锁定可访问的表白名单。

### 6. 文档智能抽取 Agent

- **难度**：中级 ｜ **预计工时**：1–2 天 ｜ **技术栈**：Python、PyMuPDF、Pydantic、OCR

给它一个发票目录，自动抽取发票号、供应商、开票日期、到期日、总金额、税额与明细行，并落入数据库或 CSV。

\`\`\`python
from pydantic import BaseModel
from decimal import Decimal
from datetime import date

class Invoice(BaseModel):
    invoice_number: str
    vendor_name: str
    invoice_date: date
    total_amount: Decimal
    tax_amount: Decimal
\`\`\`

**工程难点**：Pydantic 校验通过只说明「JSON 格式合法」，不代表「提取的数字真的对」。必须在抽取后增加算术恒等式校验（如明细之和与税额是否等于总额），以及低置信度、高金额单据的人工复核队列。

---

## 四、Level 3：规划、协同与持久化工作流（第 7–9 项）

### 7. 任务规划 Agent（Planning Agent）

- **难度**：中级 ｜ **预计工时**：1–2 天 ｜ **技术栈**：Python、Pydantic、持久化数据库

普通工具 Agent 走一步看一步；规划 Agent 先把「搭建图书管理 REST API」这样的大目标展开为可独立验收的子任务清单（勘察仓库 → 识别框架 → 设计数据模型 → 实现接口 → 写单测 → 跑测试）。

\`\`\`python
from pydantic import BaseModel
from typing import List

class Task(BaseModel):
    id: str
    description: str
    dependencies: List[str]
    status: str = "pending"
\`\`\`

**工程难点**：模型生成的计划经常缺依赖甚至循环依赖，且进程重启会丢计划。必须把计划持久化进数据库，调度器在执行前校验任务图（DAG）无环，并允许执行中途发现新事实后动态修订后续步骤。

### 8. 多 Agent 研究系统

- **难度**：中高级 ｜ **预计工时**：2–3 天 ｜ **技术栈**：Python、LangGraph 或自研编排

将复杂研究按职责分工：协调者（Coordinator）把任务派发给**研究员、分析员、事实核查员**，最后汇总交给**报告撰写员**。

\`\`\`python
def run_multi_agent_research(topic: str) -> str:
    raw_sources = research_agent(topic)
    structured_notes = analyst_agent(raw_sources)
    verified_claims = fact_checker_agent(structured_notes, raw_sources)
    return writer_agent(topic, verified_claims)
\`\`\`

**工程难点**：多个 Agent 并不自动带来更好的结果，反而容易重复劳动、各自搜出矛盾结论并成倍推高延迟与费用。给每个角色划清输入输出契约后，**必须用同一套题集对照单 Agent 基线**——如果单个模型配好提示词就一样好，就坚决不要多 Agent（见 [[agent-design-patterns-react-hitl]]）。

### 9. 工作流自动化 Agent

- **难度**：高级 ｜ **预计工时**：3–5 天 ｜ **技术栈**：Python、Redis、PostgreSQL、任务队列

处理「新客户注册 → 核验资料 → 创建账户 → 发欢迎邮件 → 通知销售团队」这类跨系统长流程。真实线上一定会遇到账户建好了但邮件服务商挂了、Worker 执行到一半崩溃、或者消息队列重复投递同一事件的情况。

\`\`\`text
PENDING ─▶ VERIFICATION_COMPLETE ─▶ ACCOUNT_CREATED ─▶ EMAIL_SENT ─▶ COMPLETED
\`\`\`

**工程难点**：长流程绝不能靠内存里的 Python 循环撑着。必须建成持久化状态机：每成功一步立刻落库状态、所有外部写操作绑定幂等键（Idempotency Key）防重复扣款或重发，瞬态故障采用带上限的指数退避重试，确保崩溃后能从断点安全续跑。

---

## 五、Level 4：软件工程专用 Agent（第 10–12 项）

### 10. AI Coding Agent ★

- **难度**：高级 ｜ **预计工时**：4–7 天 ｜ **技术栈**：Python、Ollama / Qwen3、Git、文件工具

这是最值得每位后端与平台工程师至少亲手搭一遍的项目。不是让模型贴一段代码，而是让它直接操作真实代码仓：**勘察目录 → 读源码 → 搜符号 → 提出局部 Diff → 创建文件 → 跑测试 → 解释最终 Diff**。

**工程难点**：能写出能跑的代码片段，不代表能安全修改现有工程。模型经常改错文件、误解函数职责或顺手重写无关逻辑。你必须亲手在它外面包一层 Harness（对应课程 **M5 / M8**）：读写权限分离、目录白名单、局部 Diff 交付、敏感文件人工审批、强制运行测试以及保留可审计的 Git 记录。

### 11. 自动代码审校 Agent

- **难度**：高级 ｜ **预计工时**：3–5 天 ｜ **技术栈**：Python、GitHub API、静态分析工具

别让模型通读整个仓库，而是只喂给它 \`git diff main...feature-branch\` 与必要的调用上下文，输出带精确文件、行号、严重度与修改建议的结构化评审 JSON，并在发布评论前校验证明该行号确实位于当前 Diff 中。

\`\`\`json
{
  "file": "src/auth/token.ts",
  "line": 42,
  "severity": "high",
  "category": "security",
  "comment": "Verify token signature before reading tenant_id from claims.",
  "suggested_fix": "Call verifyJwtSignature(token) prior to decodeClaims(token)."
}
\`\`\`

**工程难点**：代码审校最怕高误报率。一条听起来头头是道但其实是错的机器人评论，会迅速消磨团队耐心。必须像我们在 [[pr-review-agent-precision-first-own-history]] 里总结的那样，以历史人工审校记录为金标，重点度量**精确度、严重度准确度与人类采纳率**。

### 12. 自主测试 Agent

- **难度**：高级 ｜ **预计工时**：4–7 天 ｜ **技术栈**：Python、pytest、Playwright

读取业务函数（如 \`calculate_discount(price, percentage)\`），自动梳理正常输入、零折扣、全额折扣、负价格、负折扣、超 100% 折扣与非法类型等边界，在隔离环境中执行 \`pytest\`（设 \`timeout=60\`）并根据报错信息改写测试或定位 Bug。

\`\`\`python
import subprocess

def run_tests(test_dir: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["pytest", test_dir, "--tb=short", "-q"],
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
    )
\`\`\`

**工程难点**：高覆盖率可能是虚假繁荣——模型很容易顺着实现代码里的错误假设来写测试，导致「测试全绿但 Bug 照旧」。必须结合变异测试（Mutation Testing）或人工设计的破坏性边缘用例，验证测试集是否真能抓出缺陷。

---

## 六、Level 5：生产级 Agent 基础设施（第 13–15 项）

前两层让模型「能干活」，而真正决定系统「能不能上线」的，是第 13 到第 15 项底座。

![Level 4–5 生产级协同：编码、沙盒、自我修正与评测平台](/assets/blog/15-ai-agents-l4-l5-loop-zh.svg)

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

- **难度**：高级 ｜ **预计工时**：5–7 天 ｜ **技术栈**：Python、PostgreSQL、Redis、可观测工具

换新模型可能提高完成率却让成本翻倍，改提示词可能减少幻觉却拉长延迟。没有评测平台，一切改动都是盲人摸象。用固定任务集并行对比不同配置（例如「基础直调」vs「带仓库上下文 + 校验 + 有界重试」），追踪以下七项核心指标：

| 核心指标 | 度量含义 |
| :--- | :--- |
| **Task Success** | 多次重复运行下是否真正满足客观验收标准 |
| **Tool Accuracy** | 是否选对工具且传参符合 Schema |
| **Latency** | 端到端任务耗时分布（P50 / P95） |
| **Token Usage & Cost** | 单次成功结果实际消耗的 Token 与总费用 |
| **Retry Count** | 工具或格式出错后自我恢复的频率 |
| **Intervention Rate** | 多大比例的任务最终仍需人工接管 |

**工程难点**：大模型输出具有随机性。必须做多次重复采样、把客观确定性检查（测试、Schema、SQL 结果）与模型主观裁判分开，并在每次实验里完整锁定模型版本、提示词版本与工具配置。

### 14. 安全执行沙盒 ★

- **难度**：高级 ｜ **预计工时**：5–7 天 ｜ **技术栈**：Python、Docker、Git worktree、Linux 权限

一旦 Agent 拥有文件读写与终端权限，就必须把爆炸半径锁死：为每个任务分配独立的 **临时 Git worktree** 或隔离容器，强制实施目录白名单、受限网络出口、CPU/内存限额、执行超时、严禁注入生产密钥、受控包安装与高危动作人工审批（费用优化与自动休眠策略见 [[agent-sandbox-idle-cost-autosleep]]）。

### 15. 自我修正 Agent

- **难度**：高级 ｜ **预计工时**：5–7 天 ｜ **技术栈**：Python、LangGraph 或自研编排、PostgreSQL

把规划、代码实现、校验与失败恢复串成有界循环（例如 \`MAX_ATTEMPTS = 3\`）：

\`\`\`python
MAX_ATTEMPTS = 3

for attempt in range(MAX_ATTEMPTS):
    result = execute_agent_task()
    validation = validate_result(result)
    if validation["success"]:
        break
    if attempt == MAX_ATTEMPTS - 1:
        escalate_to_human(result, validation["errors"])
        break
    provide_feedback_to_agent(validation["errors"])
\`\`\`

**工程难点**：重试不等于修正。如果只把一句泛泛的「失败了」丢回给模型，它极易反复犯同一个错，甚至在修 A 时改坏 B。必须向模型回喂**结构化校验错误**、完整留存每轮 Diff，并在到达重试上限后立刻熔断交由人类接手。

---

## 七、时间有限时怎么选：先手写循环，再重点攻克 3 个系统

不需要一次做完 15 个项目，更不要上来就堆十几个编排框架。我的建议路径是：
1. **先不靠任何框架，手写通 1 号工具调用 Agent（不用 LangChain）**：真正看懂模型怎么请求工具、你的代码怎么校验参数并把结果喂回去，再去对比 LangGraph 等框架替你省了什么、隐藏了什么。
2. **如果只能精做 3 个项目，选 10 号、13 号与 14 号**：它们分别是 **AI Coding Agent**（全套工具与仓库上下文编排）、**Agent 评测平台**（客观度量是否变好）与 **安全执行沙盒**（控制权限与故障边界）。

![先建什么再建什么：四阶段学习路线与极简技术栈](/assets/blog/15-ai-agents-roadmap-stack-zh.svg)

\`\`\`ontology-projection
{"lens": "sandbox"}
\`\`\`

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
