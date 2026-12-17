---
moduleId: m4
moduleCode: M4
version: "2026.12"
ttlDays: 60
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "ai-agents-in-action"
    pages: [102, 115]
  - bookId: "building-apps-ai-agents"
    pages: [58, 69]
  - bookId: "generative-ai-design-patterns"
    pages: [140, 148]
title: "Rules、AGENTS.md 与 MCP 防注入护栏：最小权限与协议边界"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - boundary_setting
  - causal_counterfactual
  - reverse_teaching
sandboxIds: ["cursor-rules", "prompt-crafting", "mcp-toolbox", "mcp-registry"]
slideDeckRef: "Module4"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m4-always-apply-clash"
    slideLabel: "18 条 alwaysApply 冲突与投毒事故"
  - sectionId: "sec-2-principle"
    slideId: "m4-globs-and-mcp-arch"
    slideLabel: "AGENTS.md、.mdc 与 MCP/A2A 分层"
  - sectionId: "sec-3-contract"
    slideId: "m4-rules-mcp-diff"
    slideLabel: "精确 globs、环境变量与审批门"
  - sectionId: "sec-4-lab"
    slideId: "m4-four-sandbox-chain"
    slideLabel: "Rules 与 MCP 供应链审计沙盘"
  - sectionId: "sec-5-reverse"
    slideId: "m4-export-to-ide"
    slideLabel: "防注入包装与 Socratic Pack 导出"
---

# M4 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **①意图与权限 · ③决策与审批**。换代减法：不把 CoT 话术写进 .mdc；经验固化为边界与验收。
> - 人必须拍板：alwaysApply 规则是否投毒；MCP 写操作 HITL；换代时可删的拐杖规则
> - 可跑验真：`规则冲突审计` · `MCP 最小特权核对`
> - 外脑写回：`SOCRATIC_PACK.md`、`_source-kb/m4/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m4/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m4/official/res-mcp-spec.md` · `m4/repos/modelcontextprotocol_servers.md` · `m4/repos/anthropics_skills.md` · `m4/repos/lili-luo_aicoding-cookbook.md`


> **模块核心问题**：怎样把经验固定为按路径触发的团队规则（.mdc）与最小特权 MCP 工具链？

:::hook{id="m4-hook-rules-clash" slideId="m4-always-apply-clash" kind="prediction"}
### 先猜后看：18 条全局规则与无审批 MCP 的双重翻车
研发团队往 `.cursor/rules/` 塞入了 18 条 `alwaysApply: true` 的长规则，同时在 `mcp.json` 里接入了 12 个直接带写数据库和删文件权限的第三方 MCP Server，并在 JSON 里写死了个人 Token。某天 Agent 读取了一封包含隐藏恶意指令的工单邮件正文后，自动触发了数据库清理工具。

在以下选项中，导致这次安全失控的直接工程诱因是什么？
- A. 规则数量不够多，缺少“绝对不允许听信外部邮件”的口头提醒
- B. 全局规则互相打架摊薄注意力（指令税），写操作 MCP 未设人类审批闸门且未对外部参考内容做非执行隔离
- C. JSON 配置文件应该改成 YAML
:::

:::answer{for="m4-hook-rules-clash" correctOption="B"}
18 条全局常驻规则互相冲突并挤占上下文，会显著降低关键安全禁令的遵循度。同时外部文本（工单/网页）未经隔离就喂给无审批权限的写操作 MCP，就会构成 OWASP ASI01/ASI04 间接提示词注入与工具投毒攻击。
:::

:::concept{id="m4-concept-rules-mcp" slideId="m4-globs-and-mcp-arch" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
Coding Agent 不是神秘的黑盒，它的核心就是一个围绕**规则契约**与**工具沙盒**循环运转的状态机。要把团队规范真正立住，先将跨工具共性红线（目录边界、测试命令）写进根目录 `AGENTS.md`，再把局部约定按路径写进 `.cursor/rules/*.mdc` 并使用精确 `globs`。

MCP（Model Context Protocol）解决模型纵向调用工具与读取资源的标准化问题，而 A2A 负责多个 Agent 之间的横向任务委派。接入 MCP 时遵循三个数字红线：单次激活工具尽量控制在 4 个以内，写操作工具强制挂 `requireApproval: true`，敏感凭据一律使用 `${env:...}` 占位符。
::::

::::slot{type="fact" ttlDays="60" bookIds="ai-agents-in-action,building-apps-ai-agents,generative-ai-design-patterns"}
- **规则配额与 `globs` 原则**：仅保留 1 份极简全局 DNA 规则，`alwaysApply` 单文件保持精炼，其余一律靠 `globs: ["src/server/**"]` 按目录触发，并用 `@example.ts` 指向范例源码替代复制粘贴。
- **OWASP Top 10 for Agentic Apps (2026)**：`ASI01`（间接注入劫持目标）、`ASI02`（未约束工具滥用）与 `ASI04`（MCP Tool Poisoning——工具描述或返回值藏匿恶意指令）。
- **原典溯源**：`[ai-agents-in-action P.102–115]` 与 `[building-apps-ai-agents P.58–69]` 对工具沙盒和最小权限分层的案例剖析。
::::

::::slot{type="primer" audience="all"}
**Zod 动态工具注册表（源自 GeneArnold）**：不要用一长串脆弱的 `if/else` 分发工具调用，而是为每个工具声明结构化的 `Zod` 入参契约、`riskTier`（`"read" | "write"`）和 `requiresHitl` 审批标志。
::::

::::slot{type="extension" audience="eng"}
**本地 Socratic Companion Pack**：从本系统 `/api/mcp/courseware` 导出的伴学规则包包含 `verify_setup.ts`、`socratic-tutor.skill.md` 和 `trace-logger.ts`，且所有反例均在导出阶段由服务端自动包裹非执行边界标签。
::::
:::

:::concept{id="m4-concept-human-ai-boundary" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：进入 Track 2 工程体系后，`M4` 解决团队协作的跨会话规范持久化问题。学会编写根目录 `AGENTS.md`、按 `globs` 触发的 `.mdc`、最小特权 `ToolRegistry` 与防注入 MCP 导出包后，才能顺畅衔接 `M5` 客观自愈与 `M8` 长程多代理协同。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 1 份按目录触发的 .mdc 规则模板与坏规则排雷规范
- 1 份通过只读优先与 ${env:...} 审计的 Rules/MCP 风险权限清单（RULES_AND_MCP_AUDIT_CHECKLIST.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **团队工程规范落地** | 写在 Wiki/Confluence 里等新人慢慢记住，靠老员工 PR 一条条提醒。 | 写进按 `globs` 路径自动挂载的 `.mdc` 文件，AI 打开对应目录立刻带上规范。 |
| **外部工具与上下文接入** | 开发一边手动查日志/数据库/Issue，再把结果复制粘贴回编辑器。 | 通过标准 MCP 协议把只读外部数据源按需暴露给 Agent，减少人工搬运。 |
| **权限与噪音新风险** | 文档没人看最多无效，一般不会自动删库。 | 规则写满全局会挤爆上下文。MCP 若开高危写权限且无审批，Agent 出幻觉即可能直接写入/删数据。 |

- **瓶颈转移结论**：从“人工反复口头复述规范”转为“精心裁剪规则粒度与严控工具权限暴露面”。

### 人机裁决分工边界

- **人类裁决**：哪些规则真正值得进入全库常驻，哪些必须绑定 `globs`
- **人类裁决**：每个 MCP Server 的凭证边界（只读 vs 写审批）与启用数量上限
- **人类裁决**：规则之间发生冲突时的仲裁与删除废弃动作
- **AI 起草**：从近期 PR 评审评语中抽取候选 `.mdc` 条目
- **AI 起草**：依据技术栈模板起草 `.cursor/mcp.json` 与 `.env.example` 占位说明
- **人机协同节奏**：人从返工中归纳瓶颈问题 -> AI 起草带 globs 的 .mdc -> 人删废话并消冲突 -> Lab 审计测命中 -> 团队 PR 评审合入。

**禁止外包给 AI 自主拍板的事项**：
- 生产环境数据库写/删、外部账号发送或基础设施变更的权限授权
- 哪些核心约定放全球 AGENTS.md，哪些下放局部 .mdc 的边界划分
::::

::::slot{type="fact" ttlDays="120"}
- **Decoding AI Coding Agent L1–L3**：任何成熟的编程工具底层都可拆分为 `Headless Agent Core + Tool Sandbox + Provider Adapter + TUI/UI`，规则文件本质上是驱动这个核心状态机的声明式配置。
- **OWASP Top 10 for Agentic Apps (2026)**：`ASI01` 针对间接提示词注入劫持目标，`ASI04` 针对 MCP 工具定义或返回值投毒。
::::
:::
