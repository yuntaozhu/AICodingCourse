---
moduleId: m13-eng
moduleCode: M13-Eng
version: "2026.12"
ttlDays: 60
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "ai-engineering-chip-huyen"
    pages: [260, 285]
  - bookId: "sonarsource-7-habits-ai-coding"
    pages: [38, 48]
  - bookId: "database-internals"
    pages: [220, 232]
  - bookId: "building-genai-fastapi"
    pages: [110, 128]
  - bookId: "paper-opendev-terminal-agents"
    pages: [17, 22]
title: "工程版 Capstone：双层 Eval、Failure-to-Replay、混沌降级与 Actions OIDC 验真"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 120
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - causal_counterfactual
  - reverse_teaching
sandboxIds: ["m13-eng-local-oidc"]
slideDeckRef: "Module13Eng"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m13-eng-prod-avalanche"
    slideLabel: "实验 Demo 切生产瞬间雪崩"
  - sectionId: "sec-2-principle"
    slideId: "m13-eng-e2e-architecture"
    slideLabel: "M1–M13 端到端生产端到端路径"
  - sectionId: "sec-3-contract"
    slideId: "m13-eng-eval-and-otel"
    slideLabel: "双层 Eval、Replay 与 Ed25519 链"
  - sectionId: "sec-4-lab"
    slideId: "m13-eng-local-ide-promptfoo"
    slideLabel: "Actions OIDC 背书与 5 类混沌降级"
  - sectionId: "sec-5-reverse"
    slideId: "m13-eng-typst-handoff"
    slideLabel: "Failure-to-Replay 与 Typst 结业手册"
---

# M13-Eng 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **②反馈与验真 · ④追踪与理解**。双半区测功机结业；Demo→生产雪崩防控；冷却脱 AI 复测。
> - 人必须拍板：OIDC/混沌降级策略；Failure-to-Replay 是否可复现；结业手册是否写回外脑
> - 可跑验真：`混沌演练退出码` · `Replay 哈希链` · `Typst/手册导出`
> - 外脑写回：`capstone-eng-handoff.md`、`_source-kb/m13-eng/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m13-eng/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m13-eng/official/extra-github-actions-oidc.md` · `m13-eng/official/official-anthropic-building-effective-agents.md` · `m13-eng/repos/decodingai-magazine_building-a-coding-agent-from-scratch-course.md` · `m13-eng/repos/walkinglabs_learn-harness-engineering.md`


> **模块核心问题**：如何交付并客观验收一个绑定真实 ACL 过滤、Tombstone 淘汰、预算熔断与五类 Coding Harness 护栏的生产级 Agent 系统？

:::hook{id="m13-eng-hook-avalanche" slideId="m13-eng-prod-avalanche" kind="prediction"}
### 先猜后看：毕业系统上线第一小时的五连爆
经过 12 课打磨的 **企业知识与工单协同工作台** 切入真实流量后一小时内连续报错：Webhook 重试扣款两次、上游模型返回 `429` 无降级备用路线直接 500、MCP 成功响应里返回了 `error: null` 导致评测框架判定为 ERROR Span、线上偶发失败轨迹无法本地复现、而且本地自签名的验收 JSON 被发现根本没跑 GitHub CI。

在毕业验收中，以下哪项才能真正作为第三方可信执行背书（Attestation），避免“自签自证”？
- A. 学员在自己电脑上用本地私钥签名的 `pass.json`
- B. 独立 GitHub Actions Runner 实跑完 `tsc`/单测/红队后通过 OIDC Token 回传的执行背书
- C. 口头截图展示浏览器界面正常点击
:::

:::answer{for="m13-eng-hook-avalanche" correctOption="B"}
身份签名只证明“谁提交了这份文件”，不证明代码真在隔离环境运行通过。只有交由独立托管 Runner（如 `.github/workflows/dod-check.yml`）真实执行检查并借助 OIDC 签发回执，才算完整的第三方执行背书。
:::

:::concept{id="m13-eng-concept-e2e" slideId="m13-eng-e2e-architecture" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
工程版毕业交付要求把全课程 14 个模块拧成一条可重复验证的生产流程：**Spec 边界（M1/M2）→ `timingSafeEqual` + `23505` 幂等（M3/M9）→ 冻结测试 + LSP 诊断 + Harness 审计链（M4–M8）→ `RESTRICTIVE` RLS 检索前过滤或编译式 LLM Wiki（M12）→ 双层 Eval、失败轨迹回放（Failure-to-Replay）与五类混沌降级（M13-Eng）**。

不管毕业选做“业务全栈 Agent + RLS KB”、“个人/团队编译式 LLM Wiki”、“最小可控 Coding Agent”还是 `Case 07` AI 教练，都必须平等通过四道门禁：边界隔离铁证、红队与失败回放测试、第三方 GitHub Actions OIDC 执行背书，以及可离线装订的 `Typst` 架构运维手册。
::::

::::slot{type="fact" ttlDays="60" bookIds="ai-engineering-chip-huyen,sonarsource-7-habits-ai-coding,database-internals,building-genai-fastapi,paper-opendev-terminal-agents"}
- **5 类混沌故障注入与降级清单**：1）上游模型返回 `429` 时自动触发路由降级到备用模型或规则兜底。2）工具调用超 2500ms 触发超时中止并保留现场。3）Tombstone 清空全部召回时诚实拒答。4）上下文接近 80% 预算自动压缩交接。5）单轮循环超步数上限立即熔断。
- **Failure-to-Replay 回归规范（源自 Decoding AI L8）**：凡线上抓到的任何异常运行轨迹，必须冻结输入和工具返回写入自动化回归套件，确保同一 Bug 永不二次上线。
- **Promptfoo MCP 避坑规范**：追踪 MCP 调用成功时，响应载荷不得包含 `error: null`（须直接省略 `error` 键），否则评测器会将 Span 误判为报错。
- **原典溯源**：`[ai-engineering-chip-huyen P.260–285]`。`[sonarsource-7-habits-ai-coding P.38–48]`。`[paper-opendev-terminal-agents P.17–22]`。
::::

::::slot{type="primer" audience="all"}
**四选一等权验收标准**：无论选择四个毕业主题中的哪一个，都不能靠减少功能跳过安全与回归门槛：必须有隔离验证 SQL 或沙盒测试、至少一条冻结失败轨迹 Replay 测试，以及一份完整可用的 Runbook。
::::

::::slot{type="extension" audience="eng"}
**系统内部审计链 vs 外部 OIDC 背书**：系统内部保留 `Canonical JSON + Ed25519 + prevRecordHash` 审计日志以满足 EU AI Act 6 个月留痕要求。毕业验收则由 GitHub Actions `.github/workflows/dod-check.yml` 实跑并请求 `/api/curriculum/modules/m13-eng/github-attestation` 签收。
::::
:::

:::concept{id="m13-eng-concept-human-ai-boundary" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：`M13-Eng` 是整个工程路线的终极集成与交付站点，串联 `M1` 计划、`M2` 上下文、`M9/M3` 事务与幂等、`M4/M5/M6/M7/M8` 规则、冻结自愈与长程 Harness、`M11/M12` 运行时知识库与 `M13` 红队评估，最终以独立 CI OIDC 背书和 `Typst` 结业工程手册完成收官。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 工程版 Capstone 交付包：可运行服务、双层自动化 Eval 报告与 Harness 运维 Runbook（ENG_CAPSTONE_DELIVERY.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **上线验证依据** | 依赖人工 QA 点界面与接口集成测试套件全绿。 | Agent 存在非确定性输出与越权风险，必须拆出 KB 检索指标（Recall@K/零越权/零过期）+ 端到端轨迹评测双层自动化门禁。 |
| **交付物形态** | 交付跑通的源码仓库和部署脚本。 | 除了可运行 Agent 与运行时 KB 代码，还必须同库交付五类 Coding Harness 护栏（AGENTS.md/globs/.mdc/init.sh/feature_list）确保后续演进不退化。 |
| **故障排查精度** | 看服务端栈轨迹立刻定位函数。 | 若不拆开检索评测与推理评测，根本分不清答错是因为没检索对原文还是推理忽略了引用。 |

- **瓶颈转移结论**：工程 Capstone 最大失误往往是“Demo 能正常聊几句就以为做完了，实际上既没测跨租户越权也没有长期回归评测基线”。

### 人机裁决分工边界

- **人类裁决**：双层 Eval 及格线（0% 越权、0% 过期召回、Recall@K / 引用准确率 / 步数熔断基线）
- **人类裁决**：对抗性测试用例集与生产边界检查项（不可由 AI 自行删除失败用例）
- **人类裁决**：项目级五类 Coding Harness 的最终锁定
- **AI 起草**：按测试规格批量生成模拟租户与文档切片测试固件
- **AI 起草**：编写自动汇总双层 Eval 分数报告的命令行脚本
- **人机协同节奏**：人锁定双层评测基线与对抗测试集 -> 在 Harness 护栏下用 Coding Agent 完善系统 -> 执行客观退出码回归 -> 人签发工程交付包。

**禁止外包给 AI 自主拍板的事项**：
- Golden Dataset 与越权/过期红队测试集的人工核定（禁止模型用弱断言自欺欺人）
- 生产密钥零前端泄露与写操作审批机制的最终安全签署
::::

::::slot{type="fact" ttlDays="120"}
- **Failure-to-Replay（Decoding AI L7–L8）**：生产级系统上线后绝不能靠印象调修。线上每暴露 1 个真实故障轨迹，必须冻结其输入与工具调用序列纳入 Replay 回归套件。
- **第三方背书解耦（v2.2 架构重点）**：本地自签名 JSON 只证明开发者身份，M13-Eng 毕业硬验收由 `.github/workflows/dod-check.yml` 在独立 Actions Runner 上实跑全门禁后通过 OIDC 回传背书。
::::
:::
