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
estimatedReadingMinutes: 25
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

## 1. 先验撞击：跨 12 个文件的长任务跑到第 15 轮为何会删待办？ {#sec-1-hook}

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

## 2. 长程 Harness 五大支柱与自建最小循环 {#sec-2-principle}

:::concept{id="m8-concept-harness" slideId="m8-five-harness-pillars" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
长任务不靠“单会话从头聊到尾”，而靠外部 **Harness（控制脚手架）** 托住五件事：第一，首次启动由初始化代理生成 `init.sh`，固定拉起与验证环境；第二，用不可删减条目的 `feature_list.json` 管理进度，每轮只把当前一项从 `pending` 推进到 `passing`；第三，用 `git worktree` 为不同任务提供物理隔离分支，只读探索（Explore）禁止写盘；第四，到达上下文阈值自动压缩并把未决阻塞点写入外置 `Scratchpad`；第五，为每次工具执行串联哈希链审计日志，确保步骤不可事后涂改。
::::

::::slot{type="fact" ttlDays="90" bookIds="paper-opendev-terminal-agents,building-apps-ai-agents,ai-agents-in-action"}
- **Anthropic 长程 Harness 规范**：用 `init.sh` 消除每次新会话摸索启动命令的损耗；严格 JSON 数组 `feature_list.json` 限制每次只推进单一功能项并跑端到端验证。
- **Headless Coding Agent 架构（源自 Decoding AI）**：将核心引擎剥离界面，分离 `Explore`（并发只读）、`Plan`、`Build` 与 `Code-Reviewer` 角色，并在写盘前经工具沙盒与 LSP 校验。
- **OWASP `ASI07/ASI08` 与过程审计链（MS Lesson 18）**：Agent 内部审计日志采用 `Canonical JSON + Ed25519 + prevRecordHash` 串联步骤顺序，记录真实执行过程。
- **原典溯源**：`[paper-opendev-terminal-agents P.9–16]` 的五阶自适应压缩（ACC）实测；`[building-apps-ai-agents P.120–134]` 对状态机与隔离边界的建模。
::::

::::slot{type="primer" audience="all"}
**自包含角色隔离导读（不依赖 M6 先修）**：就算还没有进入异步团队 PR 协作，个人写复杂任务时也要在脑子里分清两张桌子——“只读查资料的调研会话”绝不给写文件权限，“写代码的分支”必须在独立 `git worktree` 里推进，互不踩踏未提交修改。
::::

::::slot{type="extension" audience="eng"}
**Agent 内部不可篡改审计链教学契约**：在自建 Agent 服务端里，为每次关键工具调用计算当前载荷哈希并指向上一条记录的 `prevRecordHash`，再用部署密钥签名。注意这解决的是运行日志不可事后涂改的问题；学员日常作业仍仅通过轻量 `verify-local-trace` 提交 `git diff` 留痕。
::::
:::

:::sandbox{id="m8-sandbox-harness" engine="local-ide" sandboxId="agent-harness" slideId="m8-xyflow-and-local-worktree"}
结合 Lab 06 长程 Harness 推演台，并在本地 IDE 使用 `git worktree add ../wt-feature-a -b feat/a` 演练双分支隔离修改，随后上传轻量 `git diff --stat` 与 JSONL 运行轨迹。
:::

## 3. 从失控 Markdown 待办到受控 Loop Diff {#sec-3-contract}

:::scrollycode{id="m8-scrolly-harness" slideId="m8-harness-artifacts-diff" exportableRuleSlug="m8-long-horizon-harness"}
### 升级 `feature_list.json` 与 Headless 隔离 Loop

::::step{id="step-amnesia" file="before.ts" lines="1-5"}
旧版循环让单代理在宿主机主分支直接改 `.md` 待办、裸执行任意 Shell 命令且缺少自动压缩阈值。
::::

::::step{id="step-harness-loop" file="after.ts" lines="8-24"}
新版构建最小受控状态机：只读 `Explore` 无写权，任务项必须从 `pending` 经过校验才转 `passing`，同时按 `prevRecordHash` 追加内部审计链。
::::

```ts twoslash file=before.ts
export async function runUnboundedLoopUnsafe(todoMarkdown: string, execShell: (cmd: string) => Promise<void>) {
  await execShell("rm -rf tmp && npm run risky-all");
  return todoMarkdown.replace("[ ]", "[x]");
}
```

```ts twoslash file=after.ts
export interface FeatureLedgerItem {
  id: string;
  status: "pending" | "passing";
  worktreeBranch: string;
}

export interface AgentAuditChainEntry {
  recordId: string;
  commandDigest: string;
  exitCode: number;
  prevRecordHash: string | null;
}

export function advanceLedgerStep(
  ledger: FeatureLedgerItem[],
  targetId: string,
  verificationExitCode: number,
  prevRecordHash: string | null
): { updated: FeatureLedgerItem[]; audit: AgentAuditChainEntry } {
  if (verificationExitCode !== 0) {
    throw new Error("ERR_VERIFICATION_FAILED_NO_ADVANCE");
  }
  const updated = ledger.map((item) =>
    item.id === targetId ? { ...item, status: "passing" as const } : item
  );
  return {
    updated,
    audit: {
      recordId: `rec-${targetId}`,
      commandDigest: `sha256:${targetId}`,
      exitCode: verificationExitCode,
      prevRecordHash,
    },
  };
}
```
:::

## 4. 反例剖析与交接顺序重排 {#sec-4-lab}

:::misconception{id="m8-misc-explore-write" severity="critical" mcpGuardrail="长程任务必须使用 init.sh 与强约束 feature_list.json 管理进度，Explore 子代理严禁获得写盘权限，并发开发必须通过 git worktree 隔离" antiPattern="禁止用可随意改写的 Markdown 列表充当长程完成凭证，禁止多个 Agent 共享同一工作目录同时写入"}
**允许 `Explore` 写盘与共用单目录并发踩踏**：当调研代理顺手改了正在编译的配置文件，或者两个后台分支挤在同一个工作区写文件时，错误堆栈会彻底混在一起无法定位。

```ts twoslash file=misconception.ts
// @errors: 2322
type ExploreToolCapability = "read_file" | "grep_search";
const invalidCapability: ExploreToolCapability = "write_file";
void invalidCapability;
```
:::

:::parsons{id="m8-parsons-harness" title="按长程 Harness 启动与跨会话交接顺序排列以下步骤（含 2 个干扰项）"}
1. `由 Initializer 生成 init.sh 启动脚本与只增不减的 feature_list.json`
2. `分派只读 Explore 调研上下文，并在独立 git worktree 分支开启单功能实现`
3. `利用 Scratchpad 与 LSP 诊断逐项推进 feature 状态从 pending 到 passing`
4. `上下文接近阈值时执行自动压缩（ACC）并写入含未决风险的 Handoff 交接包`
#distractor `让 Explore 子代理直接写文件并由模型自由删改 TODO.md`
#distractor `两个并发 Agent 在同一默认目录直接同时写入同一组路由文件`
:::

## 5. 反教 AI 与教师演示台本 {#sec-5-reverse}

:::reverse-teach{id="m8-rt-handoff" slideId="m8-handoff-card-reverse" mode="trace-autopsy" audience="all"}
**故障尸检（附 `Case 07` 长时序轨迹）**：下面一份交接日志隐瞒了未通过的单测，且允许 `Explore` 直接改代码。请指出两处漏洞并写出符合规范的 `Handoff Artifact` 结构：
```json
{"step":1,"subagent":"explore","tool":"write_file","path":"src/physics/homography.ts"}
{"step":2,"feature_list":"edited_out_failing_case_3","handoff_note":"Everything looks ready!"}
```
:::

:::teacher{id="m8-teacher-script" duration="90m" only="instructor"}
### 教师演示：划清 M8 与 M6 / M12 的边界
1. **Step 1（0–15m）**：用一段真实超长对话展示模型如何把未完成的 Markdown 条目改为已完成，引出 `feature_list.json` 的硬约束设计。
2. **Step 2（15–30m）**：现场创建两个 `git worktree` 演示并行隔离开发，展示在其中一个分支改坏代码不会污染主分支。
3. **Step 3（30–45m）**：清晰说明 M8 讲的是“长程编码控制与自建 Harness 循环”，区别于 M6 的云端异步 PR 与 M12 的业务知识库产品。
:::
