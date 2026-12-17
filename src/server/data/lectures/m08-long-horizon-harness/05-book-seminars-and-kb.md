---
moduleId: m8
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m8-concept-book-seminars" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《Beyond Vibe Coding: From Coder to AI-Era Developer》（`beyond-vibe-coding`）
- **作者 / 来源**：Addy Osmani · O'Reilly · 分类：AI Engineering
- **核心论点**：提出著名的「70% 困境」与「退两步循环」：AI 能秒速完成前 70% 样板工程，但后 30%（边界、安全、并发、集成）在无理解下盲修会陷入越修越坏。揭示「知识悖论」与 Bootstrapper vs Iterator 双模式，主张以 Context Engineering (CHOP) 与总编（Editor-in-Chief）思维驾驭 AI。
- **在本课落地应用**：作为 M1 P10 核心理论升级与 M7 架构演进准则：明确原型验证期 (Bootstrapper) 与生产演进期 (Iterator) 边界，用 Plan + .mdc + DoD 跨越最后 30% 深水区。

#### 《AI Agents in Action》（`ai-agents-in-action`）
- **作者 / 来源**：Manning · 分类：AI Engineering
- **核心论点**：深入剖析自主智能体的记忆、规划、工具调用 (Tool Use)、多 Agent 协同模式与人机共驾回环。
- **在本课落地应用**：丰富 M4 MCP 工具协议与 M6 Cursor Background Agents 异步任务剖析的实战代码模板。

#### 《AI-Powered Business Intelligence》（`ai-powered-bi`）
- **作者 / 来源**：O'Reilly · Tobias Zwingmann · 分类：AI Engineering
- **核心论点**：讲透如何把预测分析、KPI 看板与商业决策直接转化为产品级数据应用。
- **在本课落地应用**：为 M8 数据看板类 AI Studio 案例（案例槽位 B）提供业务指标剖析与产品变现灵感。

#### 《Building Applications with AI Agents: Designing and Implementing Multiagent Systems》（`building-apps-ai-agents`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：系统梳理多 Agent 编排拓扑（顺序、路由、监督者、辩论）、状态共享契约与工具沙盒隔离原则。
- **在本课落地应用**：与 M4 Agent Teams“Contract-First 契约先行 + Worktree 隔离”教学页深度核对一致，给出生产级多智能体设计范式。

#### 《Building Generative AI Services with FastAPI》（`building-genai-fastapi`）
- **作者 / 来源**：O'Reilly · 分类：LLMOps & MLOps
- **核心论点**：详述如何用异步 API 框架打造流式 SSE、并发限流、工具调用与安全隔离的 AI 后端服务。
- **在本课落地应用**：可直接对照升级 M3 后端架构与本项目的 Express/FastAPI `/api/*` 服务端代理规范。

#### 《Storytelling with Data (Cole Nussbaumer Knaflic)》（`storytelling-with-data`）
- **作者 / 来源**：Wiley · 分类：Data Science
- **核心论点**：数据可视化与商业叙事金标准：克制配色、去除图表杂波、用视觉焦点引导决策。
- **在本课落地应用**：直接提升 M3 前端看板与 M7 效能指标页的视觉审美，可作为 `.cursor/rules` 的图表规范依据。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m8-concept-team-kb-templates" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### 仓库上下文降噪基线（.cursorignore）（`kb-m2-cursorignore-baseline` · 工程规范库 / starter-rule）
- **核心摘要**：屏蔽构建产物、覆盖率报告、大体积快照与敏感环境文件，避免索引被垃圾文本稀释或意外带出本地配置。
- **何时启用**：新建或接手任意旧仓库后前 5 分钟内优先配置。
- **防踩雷提示**：.cursorignore 仅减少检索索引噪音，不能替代 Git 密钥防线与服务端权限隔离。

```markdown
node_modules/
dist/
build/
coverage/
.env
.env.*
!.env.example
*.log
*.sqlite
```

#### ADR-001：轻量 AGENTS.md + globs 分层 .mdc 架构决策（`kb-m4-adr-layered-rules` · 工程规范库 / adr）
- **核心摘要**：决定把全局铁律收敛在轻量 AGENTS.md，把前后端/SQL/测试约定拆入按路径触发的 .mdc，而非维护巨型单一规则文件。
- **何时启用**：团队项目从单人原型过渡到多人前后端共库维护时参照。
- **防踩雷提示**：不要在前端组件规则和后端路由规则中写互相打架的错误处理格式。

```markdown
---
description: "服务端 API 路由安全与参数校验约定"
globs: ["src/server/**/*.ts", "server.ts"]
alwaysApply: false
---
- 所有用户输入必须先经 schema 校验再进入业务层
- 禁止向客户端返回原始堆栈或未脱敏环境变量名
```

#### 多 Agent 并发目录隔离：Git Worktree 约定（含原型迁移参考）（`kb-m8-contract-worktree-convention` · 工程规范库 / team-convention）
- **核心摘要**：先锁定共享类型与鉴权接口契约，再用 Git Worktree 隔离并发 Agent 目录所有权，迁入后重跑全量构建与环境变量注入。
- **何时启用**：把前端/原型工具产物接入真实后端仓库，或同时运行 2 个以上 Agent 时。
- **防踩雷提示**：两个并发 Agent 直接在同一个工作目录修改共享路由或类型定义。

```markdown
git worktree add ../wt-feature-auth -b feat/auth-contract
# 约定每个 worktree 的写入目录所有权，互不踩踏公共入口
```

#### 待验证假设：长任务每 12~15 轮或约 60% 上下文主动执行 ACC 摘要重开（`kb-m8-hypothesis-acc-threshold` · 工程规范库 / hypothesis）
- **核心摘要**：在会话出现明显复读或忘掉初期边界之前，主动做结构化摘要并切换新会话继续执行，观察是否能降低后半程返工率。
- **何时启用**：作为长任务人工节奏提示试行，切勿当成所有模型通用的硬性数字。
- **防踩雷提示**：不同模型与工具链窗口表现差异很大（待核验），不能把 12 轮/60% 写成死板的自动化强杀开关。

```markdown
## ACC 会话交接摘要（实验用）
- 当前目标与已完成切片: ...
- 不可破坏的契约/接口: ...
- 接下来唯一要修改的文件与验收命令: ...
```

#### 长程 Coding Harness 五要素装配（init.sh + feature_list.json + Worktree）（`kb-m8-long-horizon-harness` · 工程规范库 / template）
- **核心摘要**：用 init.sh 锁定可重复环境，用 feature_list.json 固化任务状态与防删条，用 Git Worktree 物理隔离多 Agent 写范围，消除长对话漂移。
- **何时启用**：任务预计超过 15 轮会话或需要 2 个以上 Coding Agent 并行推进时。
- **防踩雷提示**：不要与 M6 异步 Issue-to-PR 混淆。本地多 Agent 并发必须先划清目录所有权。

```markdown
{
  "featureId": "feat-runtime-acl",
  "scopeAllowlist": ["src/server/kb/**", "tests/kbAcl.test.ts"],
  "verifyCommand": "npm test && npx tsc --noEmit",
  "passes": false,
  "handoffNote": "已完成类型定义，下一步仅实现检索前 tenantId 过滤"
}
```

#### M5 / M8 设计模式试点：显式状态机、有限重试熔断与检查点交接（`kb-m5-m8-state-circuit-handoff` · 工程规范库 / adr）
- **核心摘要**：以 4 态显式迁移表取代混乱布尔开关，将自愈循环严格封顶为 <= 3 轮同错即熔断且禁止改写 tests/ 断言，并通过 feature_list.json 与 ACC 检查点保留跨会话边界。
- **何时启用**：AI 在自愈循环里反复盲修、修改测试断言凑绿灯，或超过 15 轮会话丢失禁改范围时。
- **防踩雷提示**：单机 4 态验证流程禁止强上 XState 分布式 Saga 或全局 Pub-Sub 总线。

```markdown
type HealingState = "pending" | "verifying" | "circuit_broken" | "passed";
// 硬门禁: maxAttempts = 3; 连续同错即 circuit_broken; git diff tests/ 禁止被自动改写
```

#### Case 07 工程归档：Data Sanity Check 与 SQLite 显式标量契约（`kb-m5-data-sanity-check` · 工程规范库 / checklist）
- **核心摘要**：在向 AI 汇总模块输送分析表之前，先跑确定性 Data Sanity Check（FPS、有效点数、帧间隔连续性、typeof(col) != 'blob' 与物理极限上界 <= 9.0 m/s），彻底杜绝 NumPy float64 隐式存成 <BLOB> 和坐标跨人跳变欺骗大模型。
- **何时启用**：遇到数据库看起来有表有行但统计结果荒谬、或视觉追踪目标出现交叉互换（ID Switch）时。
- **防踩雷提示**：不要因为 Markdown 表格里印出了漂亮小数就以为流水线准确。必须用 CLI 脚本对库表类型与物理量纲做硬断言。

```markdown
def assert_sqlite_scalar_and_physics(conn, max_speed_mps=9.0):
    blobs = conn.execute("SELECT COUNT(*) FROM keypoints WHERE typeof(x)='blob' OR typeof(y)='blob'").fetchone()[0]
    assert blobs == 0, f"Detected {blobs} BLOB coordinate rows; cast np.float64 -> float()"
    # Check physical upper bound after 10-point homography calibration
    assert max_observed_speed <= max_speed_mps, "Exceeds physical human court sprint limit"
```
::::

::::slot{type="extension" audience="eng"}
**双线知识库隔离守则**：开发规范库（`teamKnowledgeBase`）服务本地 IDE 编写与审查，运行时知识库（`runtimeKnowledgeBase`）服务线上 Agent 检索与权限控制，二者检索源与导出产物必须严格分离。
::::
:::


:::concept{id="m8-concept-source-kb" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m8/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **Anthropic: Building effective agents**（official/official）：`m8/official/official-anthropic-building-effective-agents.md` · https://www.anthropic.com/engineering/building-effective-agents
- **OpenAI Agents / orchestration docs hub**（official/official）：`m8/official/extra-openai-agents-guide.md` · https://platform.openai.com/docs/guides/agents
- **walkinglabs/learn-harness-engineering**（repo/repo）：`m8/repos/walkinglabs_learn-harness-engineering.md` · https://github.com/walkinglabs/learn-harness-engineering
- **anthropics/skills**（repo/repo）：`m8/repos/anthropics_skills.md` · https://github.com/anthropics/skills
- **Building Effective AI Coding Agents for the Terminal: Scaffolding, Harness & Context Engineering (arXiv:2603.05344)**（paper/oa）：`m2/papers/paper-opendev-terminal-agents.pdf` · https://arxiv.org/abs/2603.05344
- **Anthropic Claude Cookbooks**（repo/repo）：`m2/repos/anthropics_claude-cookbooks.md` · https://github.com/anthropics/claude-cookbooks


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

