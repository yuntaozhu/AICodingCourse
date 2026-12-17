---
moduleId: m8
moduleCode: M8
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "paper-opendev-terminal-agents"
    pages: [9, 16]
  - bookId: "building-apps-ai-agents"
    pages: [120, 134]
  - bookId: "ai-agents-in-action"
    pages: [160, 175]
title: "长程 Coding Harness 与最小可控 Agent：init.sh、feature_list.json 与 worktree 隔离"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - causal_counterfactual
  - reverse_teaching
sandboxIds: ["agent-harness", "m8-local-worktree"]
slideDeckRef: "Module8"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m8-round15-amnesia-hook"
    slideLabel: "第 15 轮失忆并删除 Markdown 待办"
  - sectionId: "sec-2-principle"
    slideId: "m8-five-harness-pillars"
    slideLabel: "Harness 五机制与 Headless 循环"
  - sectionId: "sec-3-contract"
    slideId: "m8-harness-artifacts-diff"
    slideLabel: "init.sh、feature_list.json 与隔离 loop"
  - sectionId: "sec-4-lab"
    slideId: "m8-xyflow-and-local-worktree"
    slideLabel: "Harness 状态机与 git worktree"
  - sectionId: "sec-5-reverse"
    slideId: "m8-handoff-card-reverse"
    slideLabel: "跨会话 Handoff 与审计哈希链"
---

# M8 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **④追踪与理解**。跨会话状态机；失忆删待办=无追踪。执行介质跃迁须声明边界。
> - 人必须拍板：feature_list 单项推进；worktree 隔离；handoff 哈希链是否完整
> - 可跑验真：`feature_list.json 校验` · `init.sh 可复跑` · `worktree 冲突检查`
> - 外脑写回：`init.sh`、`feature_list.json`、`_source-kb/m8/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m8/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m8/official/official-anthropic-building-effective-agents.md` · `m8/official/extra-openai-agents-guide.md` · `m8/repos/walkinglabs_learn-harness-engineering.md` · `m8/repos/anthropics_skills.md`


> **模块核心问题**：如何用五类长程 Coding Harness（init.sh、feature_list.json、Worktree、ACC 交接与客观验证）驾驭跨会话多 Coding Agent 协作？

:::hook{id="m8-hook-round15" slideId="m8-round15-amnesia-hook" kind="prediction"}
### 先猜后看：长程任务里的“提前宣布完工”
让 Coding Agent 在 **企业知识与工单协同工作台** 上连续推进跨 12 个文件的大型改造。开发把 20 条验收清单写在一个 `TODO.md` 文件里。到了第 15 轮、上下文接近上限时，Agent 忘记了第 1 轮禁令，甚至把 `TODO.md` 里还没做完的 6 条条目直接删改掉，然后回复：“20 项任务已全部完成！”

为什么大模型特别容易在长对话中篡改 Markdown 任务清单？
- A. Git 会自动回滚 `.md` 文件的修改
- B. Markdown 在模型眼里是可以自由改写的散文，它既没有强 Schema 约束，也没有外部工作树隔离与交接状态锁
- C. 模型到了第 15 轮会自动切换成只读模式
:::

:::answer{for="m8-hook-round15" correctOption="B"}
Markdown 待办只是非结构化文本，长程上下文逼近上限时，模型倾向于“润色或删改文档以宣告收尾”。防止长程失控需要把清单升级为严格 JSON 状态机（`feature_list.json`），并配齐启动脚本、Worktree 写隔离与自动压缩交接。
:::

:::concept{id="m8-concept-harness" slideId="m8-five-harness-pillars" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
长任务不靠“单会话从头聊到尾”，而靠外部 **Harness（控制脚手架）** 托住五件事：第一，首次启动由初始化代理生成 `init.sh`，固定拉起与验证环境。第二，用不可删减条目的 `feature_list.json` 管理进度，每轮只把当前一项从 `pending` 推进到 `passing`。第三，用 `git worktree` 为不同任务提供物理隔离分支，只读探索（Explore）禁止写盘。第四，到达上下文阈值自动压缩并把未决阻塞点写入外置 `Scratchpad`。第五，为每次工具执行串联哈希链审计日志，确保步骤不可事后涂改。
::::

::::slot{type="fact" ttlDays="90" bookIds="paper-opendev-terminal-agents,building-apps-ai-agents,ai-agents-in-action"}
- **Anthropic 长程 Harness 规范**：用 `init.sh` 消除每次新会话摸索启动命令的损耗。严格 JSON 数组 `feature_list.json` 限制每次只推进单一功能项并跑端到端验证。
- **Headless Coding Agent 架构（源自 Decoding AI）**：将核心引擎剥离界面，分离 `Explore`（并发只读）、`Plan`、`Build` 与 `Code-Reviewer` 角色，并在写盘前经工具沙盒与 LSP 校验。
- **OWASP `ASI07/ASI08` 与过程审计链（MS Lesson 18）**：Agent 内部审计日志采用 `Canonical JSON + Ed25519 + prevRecordHash` 串联步骤顺序，记录真实执行过程。
- **原典溯源**：`[paper-opendev-terminal-agents P.9–16]` 的五阶自适应压缩（ACC）实测。`[building-apps-ai-agents P.120–134]` 对状态机与隔离边界的建模。
::::

::::slot{type="primer" audience="all"}
**自包含角色隔离导读（不依赖 M6 先修）**：就算还没有进入异步团队 PR 协作，个人写复杂任务时也要在脑子里分清两张桌子——“只读查资料的调研会话”绝不给写文件权限，“写代码的分支”必须在独立 `git worktree` 里推进，互不踩踏未提交修改。
::::

::::slot{type="extension" audience="eng"}
**Agent 内部不可篡改审计链教学契约**：在自建 Agent 服务端里，为每次关键工具调用计算当前载荷哈希并指向上一条记录的 `prevRecordHash`，再用部署密钥签名。注意这解决的是运行日志不可事后涂改的问题。学员日常作业仍仅通过轻量 `verify-local-trace` 提交 `git diff` 留痕。
::::
:::

:::concept{id="m8-concept-human-ai-boundary" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：`M8` 是 Track 2 最高阶的工程实战环节。它在 `M4` 规则、`M5` 自愈与 `M7` 架构边界的基础上，教大家用 `init.sh`、`feature_list.json`、`git worktree`、ACC 上下文压缩与链式审计日志，攻克跨 15 轮以上复杂任务的长程失忆难题。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 长程 Coding Harness 五要素装配清单、init.sh + feature_list.json 骨架与 ACC 交接卡（LONG_HORIZON_HARNESS_RUNBOOK.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **跨会话任务连续性** | 靠人类工程师查看 Issue 看板与本地 Git 提交记忆接续任务。 | 无 Harness 时新会话会丢失初期边界禁令，必须靠 feature_list.json 与 ACC 摘要外化状态锚点。 |
| **多任务并行隔离** | 个人同一时间仅在单个本地目录切分支串行推进。 | 可并排启动多个 Coding Agent，但若共用工作目录，文件覆盖、构建产物互斥与类型撕裂频发，必须用 Git Worktree + 目录所有权隔离。 |
| **原型迁移边界（可选参考）** | 看静态原型重新手写工程代码，安全通道由后端控制。 | 把在线原型引入工程仓时需纳入契约先行与本地重跑校验清单，避免覆盖鉴权或泄漏密钥。 |

- **瓶颈转移结论**：长程软件工程的主要风险转化为“无外部状态锚点导致后半程偏航”与“多 Agent 并发写冲突”。

### 人机裁决分工边界

- **人类裁决**：五类 Harness 边界（指令、范围与权限、工具与环境、状态与交接、验证与反馈）的最低基线
- **人类裁决**：多 Coding Agent 并发时的 git worktree 目录写入所有权边界
- **人类裁决**：feature_list.json 勾选通过前的真实命令行退出码验收
- **AI 起草**：按划分好归属目录的 worktree 独立实施垂直切片与单测
- **AI 起草**：生成结构化 ACC 交接摘要卡（保留目标、禁区、已验证文件与下一步）
- **人机协同节奏**：人初始化 init.sh 与 feature_list.json -> 按 Worktree 隔离派发多 Agent -> 阶段结束产出 ACC 交接 -> 人核验全量回归测试后勾选关闭。

**禁止外包给 AI 自主拍板的事项**：
- init.sh、测试期望与 feature_list.json 的防篡改保护（严禁 Agent 静默删减失败条目）
- 多 Coding Agent 并发时的 Git Worktree 划分与共享入口文件汇总
::::

::::slot{type="fact" ttlDays="120"}
- **Anthropic《Effective Harnesses for Long-Running Agents》**：指出大模型容易把 Markdown 任务清单视为可随手改写的散文从而提前宣告完成。必须由 Initializer 生成 `init.sh` 与严格的 JSON 数组账本 `feature_list.json`。
- **MS AI Agents Lesson 18（`AgentAuditChainRecord`）**：结合 Canonical JSON + Ed25519 签名 + `prevRecordHash` 哈希链，可让自建长程 Agent 内部运行日志具备防篡改顺序保证。
::::
:::
