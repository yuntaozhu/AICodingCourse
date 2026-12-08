---
moduleId: m8
chapterTitle: "01 · 主线仓库演化与代码对照"
---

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

:::concept{id="m8-concept-arch-mechanics" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 控制流与信任边界架构图

```text
[Initializer: init.sh + feature_list.json] ──► [独立 git worktree add ../wt-x]
                                                         │
                                                         ▼
[Explore(只读) -> Build -> LSP/Init校验 -> Scratchpad/ACC] ──► [prevRecordHash 链]
```

### 从“使用 Harness”到“自建可控 Coding Agent 核心循环”

**前置快速导读（面向未选修 M6 的同学）**：当任务超过 10 轮以上修改时，单一对话窗口必现“注意力腐败”。长程控制依靠五个物理组件协同，而非靠一句“千万别忘记第 1 条要求”：

1. **`init.sh` 启动脚本**：把项目安装、环境变量检验、开发服务器启动和测试命令写死为单入口脚本，避免每轮新代理重新猜环境；
2. **`feature_list.json` + 外置 `Scratchpad`**：严格 JSON 结构逐条从 `pending` 推进到 `passing`，一次只改一项，禁止批量改绿；
3. **并行 `Explore` 只读探索 + `git worktree` 写隔离**：两个独立任务各自开出互不干扰的本地 Worktree 目录与分支，避免文件覆写打架；
4. **ACC 上下文压缩（约 60%–80% 阈值）**：主动生成交接摘要重启窗口；
5. **OWASP `ASI07/ASI08` 与内部 `prevRecordHash` 日志**：子代理交接必须附带验证输出和前一条哈希指针，连成完整审计账本。

#### 为什么 ACC 上下文压缩门槛常设在 60%–80%？
- 不要等到 99% 上下文彻底溢出报截断错误才做交接；在 60%–80% 区间提前把当前任务进度、已排除方向与剩余唯一待解决目标写入交接单，能稳保最高判断精度。
::::

::::slot{type="fact" ttlDays="90"}
- **Decoding AI Coding Agent L1–L5**：把自建 Coding Agent 剥离界面后，核心就是“受限工具沙盒 + LSP 诊断回注 + 80% 阈值压缩 + 只读 Explore / 独立 Reviewer 权限隔离”。
::::
:::

:::scrollycode{id="m8-scrolly-audit-chain" title="扩展对照：可被事后删改的纯文本日志 vs Ed25519 + prevRecordHash 链式审计日志"}
::::step{id="step-plain-log" file="audit-before.ts" lines="1-5"}
普通数组日志没有前后哈希关联，代理跳步或事后删掉失败轮次记录时外部无法察觉。
::::
::::step{id="step-hash-chain" file="audit-after.ts" lines="1-12"}
每条记录绑定前驱摘要哈希与统一规范 JSON 负载，构成类似 EU AI Act 合规审计的不可抽条日志链。
::::
```ts twoslash file=audit-before.ts
// ❌ 无哈希关联，跳过或删除中间故障记录毫无痕迹
export function logStepUnsafe(logs: Array<{ step: string; exitCode: number }>, step: string, exitCode: number) {
  logs.push({ step, exitCode });
}
```
```ts twoslash file=audit-after.ts
// ✅ 带前驱哈希链与命令摘要的不可篡改内部审计记录（教学自建 Agent 用途）
export interface AgentAuditRecord {
  recordId: string;
  commandDigestSha256: string;
  exitCode: number;
  prevRecordHash: string | null;
  issuedAtIso: string;
}
export function buildNextAuditRecord(id: string, cmdHash: string, exitCode: number, prevHash: string | null): AgentAuditRecord {
  return { recordId: id, commandDigestSha256: cmdHash, exitCode, prevRecordHash: prevHash, issuedAtIso: new Date().toISOString() };
}
```
:::

:::scrollycode{id="m8-scrolly-feature-ledger" title="扩展实战 3：单步推进 feature_list.json 状态账本校验器"}
::::step{id="step-md-todo" file="ledger-before.ts" lines="1-4"}
允许代理用普通文本替换改写 Markdown 待办，窗口快满时容易把未完成条款整段删掉。
::::
::::step{id="step-json-ledger" file="ledger-after.ts" lines="1-15"}
校验每次提交只允许将 1 条 feature 从 pending 推进为 passing，且必须附带退出码为 0 的客观验证命令记录。
::::
```ts twoslash file=ledger-before.ts
// ❌ 任意修改任务数量或直接覆盖状态文案
export function markAllDoneUnsafe(items: Array<{ id: string; status: string }>) {
  return items.map((i) => ({ ...i, status: "passing" }));
}
```
```ts twoslash file=ledger-after.ts
// ✅ 强校验账本长度不减少、单步仅允许 1 项通过客观门禁后推进
export interface FeatureItem { id: string; status: "pending" | "passing"; exitCode?: number }
export function validateLedgerTransition(prev: FeatureItem[], next: FeatureItem[]): boolean {
  if (prev.length !== next.length) return false;
  let newlyPassed = 0;
  for (let i = 0; i < prev.length; i++) {
    if (prev[i].id !== next[i].id) return false;
    if (prev[i].status === "pending" && next[i].status === "passing") {
      if (next[i].exitCode !== 0) return false;
      newlyPassed++;
    }
  }
  return newlyPassed <= 1;
}
```
:::
