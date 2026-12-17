---
moduleId: m6
moduleCode: M6
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "sonarsource-7-habits-ai-coding"
    pages: [25, 36]
  - bookId: "paper-llm-as-a-judge"
    pages: [3, 9]
  - bookId: "paper-sleeper-agents"
    pages: [1, 6]
title: "异步 PR、Bugbot 评审与独立审查上下文：治理 3000 行垃圾 PR"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - reverse_teaching
sandboxIds: ["bugbot-review", "devops-ai-first", "smart-code-review", "code-health-sim"]
slideDeckRef: "Module6"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m6-3000-loc-pr-hook"
    slideLabel: "夜间挂机 3200 行 PR 与 Log Injection"
  - sectionId: "sec-2-principle"
    slideId: "m6-self-bias-and-sleeper"
    slideLabel: "DORA 返工率与独立 Code-Reviewer"
  - sectionId: "sec-3-contract"
    slideId: "m6-issue-to-pr-diff"
    slideLabel: "单 Issue 小粒度 PR 与密钥三道防线"
  - sectionId: "sec-4-lab"
    slideId: "m6-bugbot-health-labs"
    slideLabel: "Bugbot 误报甄别与代码健康演进"
  - sectionId: "sec-5-reverse"
    slideId: "m6-pr-triage-reverse"
    slideLabel: "PR 审查分诊与退回重做实战"
---

# M6 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **③决策与审批 · ④追踪与理解**。自审自=黑盒；独立评审上下文才是闸④证据。
> - 人必须拍板：合并权；真缺陷 vs 误报分诊；禁止巨型无人 PR 入主线
> - 可跑验真：`git diff --shortstat` · `密钥扫描 rg` · `独立会话审查清单`
> - 外脑写回：`BUGBOT_REVIEW_CHECKLIST.md`、`ASYNC_AGENT_PR_HANDOFF.md`、`_source-kb/m6/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m6/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m6/papers/paper-llm-as-a-judge.pdf` · `m6/papers/paper-sleeper-agents.pdf` · `m6/repos/Terry-Mao_AICodingFlow.md` · `m5/papers/sonarsource-7-habits-ai-coding.pdf`


> **模块核心问题**：如何调度异步 Agent 并行干活，同时避免“自己审自己”和误采自动化评审把漏洞放进主干？

:::hook{id="m6-hook-large-pr" slideId="m6-3000-loc-pr-hook" kind="prediction"}
### 先猜后看：生成速度翻倍后的吞吐瓶颈
**企业知识与工单协同工作台** 引入后台异步编码代理后，团队连夜派生 8 个任务，早上提交了 10 个总计 3,200 行的 PR。为了让同会话的 AI 自己审一遍，开发者输入：“请你复查刚才自己写的代码有没有问题。”AI 回复：“逻辑清晰、结构优雅，LGTM！”合并当天，日志系统便因未转义用户换行输入爆发 Log Injection 告警。

以下哪项准确解释了这次异步并发翻车的根因？
- A. GitHub PR 并发上限太低
- B. 同一上下文内的自审存在自我确认偏见，且超大 PR 超出人类审查承载力并放大部署返工率
- C. 夜间服务器模型温度较高导致代码风格漂移
:::

:::answer{for="m6-hook-large-pr" correctOption="B"}
生成代码的 AI 与审查代码的 AI 如果共享同一段推理历史，就会沿用相同假设并给出“自我认可”。同时一次性提交 3,200 行大 PR 会让人类评审彻底疲劳，漏洞直接流向主干。
:::

:::concept{id="m6-concept-reviewer" slideId="m6-self-bias-and-sleeper" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
用异步 Agent 提升交付速度，前提是把**任务派发粒度**和**审查独立性**同时抓紧。单个后台 PR 必须严格绑定单一 Issue、明确限定可触达目录并自带验证测试。超出范围的大改必须拆分成串行小 PR。

更重要的是，代码生成者（Build）与审查者（Code-Reviewer）**必须物理隔离上下文**：由全新的只读会话先总结变更意图，再逐条对照安全清单与测试 Diff 核对。遇到 Bugbot 的自动评论不能一键全盘接受，要人工甄别真实越权漏洞与风格噪声。
::::

::::slot{type="fact" ttlDays="90" bookIds="sonarsource-7-habits-ai-coding,paper-llm-as-a-judge,paper-sleeper-agents"}
- **DORA 报告（约 5,000 人样本）**：AI 提高了单次变更量，却经常引起吞吐量与稳定性背离，必须监控 **Deployment Rework Rate（部署返工率）**。
- **LLM-as-a-Judge 偏差**：评审模型存在位置偏差、冗长偏好与**自我确认偏好**。`[paper-code-comprehension-auditing]` 证实先总结代码语义再审计，能大幅提升漏洞检出率。
- **原典溯源**：`[paper-sleeper-agents P.1–6]` 证明仅靠表面礼貌对话无法排除条件触发隐患，必须依靠独立静态扫描与强制门禁。
::::

::::slot{type="primer" audience="all"}
**异步 Headless Swarm 与只读分诊**：在多分支异步工作流中，先派只读探索员画清修改范围，再交由执行分支改代码，最后由独立只读审查分支看 Diff。任何自动 PR 都禁止跳过人工批准直推 `main` 分支。
::::

::::slot{type="extension" audience="eng"}
**泄露密钥的三道防线**：1）提交前本地预检查拦截硬编码凭据。2）CI 流水线秘密扫描阻断合并。3）一旦误提交立即执行密钥作废与轮换，不能只靠追加一次删除提交覆盖历史。
::::
:::

:::concept{id="m6-concept-human-ai-boundary" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：`M6` 把 `M4`/`M5` 的单机纪律扩展到多人、多后台代理并发生成 PR 的团队流程。通过独立 `Code-Reviewer` 上下文、防自偏见审校、CRLF Log Injection 防护以及密钥三道防线，防止研发吞吐看似翻倍实则把审核区堵死。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 异步 Agent 任务派发模板与缺陷分级（真实风险/误报）复核记录（ASYNC_AGENT_PR_HANDOFF.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **轻量琐碎维护任务** | 排期排队等待工程师手动开分支补单测、升小版本依赖或改重复样式。 | 派发给带明确边界与自动验收命令的后台异步 Agent 跑出 PR 草案待审。 |
| **代码审查（Code Review）** | 同事交叉人工逐行读 Diff，常被格式、琐碎命名细节消耗精力。 | 先由独立上下文 AI（Bugbot）初筛竞态、空指针与越权风险，人再专注业务架构与误报裁决。 |
| **合并安全控制** | 人手慢相对不容易瞬间合入大量未经消化的高危改动。 | 多 Agent 批量生产 PR 后若缺乏独立审查与人类合并卡点，Review 拥堵或盲合并风险极高。 |

- **瓶颈转移结论**：从“找不到人写补丁”转向“PR 审查吞吐受限与甄别 AI 评审真伪风险”。

### 人机裁决分工边界

- **人类裁决**：哪些任务合适派给异步后台（边界清晰、可自动检验）vs 必须人机同步结对
- **人类裁决**：逐条裁决 Bugbot 输出的意见是「真风险必改 / 可选优化 / 误报驳回」
- **人类裁决**：发现密钥误提交后的强制密钥作废轮换决策
- **AI 起草**：按 Issue 蓝图在独立分支实现补丁并附带测试结果清单
- **AI 起草**：以全新上下文扫读 PR Diff 标注潜在回归、空值与越权候选点
- **人机协同节奏**：人筛选适合异步的 Issue -> 后台 Agent 产 PR 草案 -> 独立上下文 Bugbot 初审 -> 人分诊裁决真假缺陷 -> 人工合入。

**禁止外包给 AI 自主拍板的事项**：
- 高危领域（鉴权、计费、SQL Schema、CI 配置、私钥管理）PR 的最终合并签署权
- AI 评审建议涉及业务并发与核心不变量时的真伪裁定
::::

::::slot{type="fact" ttlDays="120"}
- **DORA 研究（~5,000 人样本）**：代码生成量激增会直接推高 **Deployment Rework Rate（部署返工率）**。AI 对工程性能的影响表现为先降后升的 J 曲线。
- **LLM-as-a-Judge 自偏见与 Sleeper Agents 论文**：同上下文自写自审极易放过自己留下的逻辑后门与越权分支，必须隔离生成器与审查者会话上下文。
::::
:::
