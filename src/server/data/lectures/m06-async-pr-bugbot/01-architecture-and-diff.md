---
moduleId: m6
chapterTitle: "01 · 主线仓库演化与代码对照"
---

:::scrollycode{id="m6-scrolly-log-pr" slideId="m6-issue-to-pr-diff" exportableRuleSlug="m6-async-pr-sanitization"}
### 拦截 Log Injection 与盲目合并行为

::::step{id="step-log-inject" file="before.ts" lines="1-5"}
后台生成的日志函数直接把原始 `req.body.title` 拼入日志行，恶意换行符可伪造多条伪日志误导审计。同时未校验输入上限。
::::

::::step{id="step-clean-pr" file="after.ts" lines="1-10"}
单 Issue 修订补齐输入控制符剥离与结构化 JSON 字段转义，并附带对应测试边界。
::::

```ts twoslash file=before.ts
export function logTicketEventUnsafe(userId: string, rawTitle: string): string {
  return `[INFO] user=${userId} created ticket: ${rawTitle}`;
}
```

```ts twoslash file=after.ts
export function sanitizeLogField(raw: string, maxLen = 120): string {
  return raw.replace(/[\r\n\t\x00-\x1f]/g, " ").trim().slice(0, maxLen);
}

export function logTicketEventSafe(userId: string, rawTitle: string): string {
  const safeUser = sanitizeLogField(userId, 64);
  const safeTitle = sanitizeLogField(rawTitle, 120);
  return JSON.stringify({ level: "INFO", event: "ticket_created", userId: safeUser, title: safeTitle });
}
```
:::

:::concept{id="m6-concept-arch-mechanics" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 控制流与信任边界架构图

```text
[单个小 Issue (<300行)] ──► [独立 feat/* 分支 Build] ──► [CI 秘密扫描 + SAST]
                                                                │
                                                                ▼
[人工批准合入 main] ◄── [鉴别误报与并发不变式] ◄── [全新只读 Code-Reviewer 会话]
```

### Headless Agent Swarm 与四角色物理隔离（Decoding AI L5–L6）

后台异步批量处理 Issue 到 PR 时，真正危险的不是代码跑不起来，而是多个 Agent 在大尺寸 Diff 中互相掩护。

| 角色 Persona | 上下文可见范围与工具权限 | 禁止事项 |
| :--- | :--- | :--- |
| **Explore（只读调研）** | 全仓代码、日志与依赖关系（**只读工具**） | 严禁写任何文件或改配置 |
| **Plan（架构规划）** | Explore 摘要 + `AGENTS.md` + 单个小 Issue Spec | 禁止一次拆出超过 1 个 PR 范围的任务 |
| **Build（隔离执行）** | 独立分支 / Worktree + 冻结测试保护 | 禁止放宽断言、禁止引入无关依赖 |
| **Code-Reviewer（独立审查）** | **全新会话**，只看 `git diff`、安全规则与测试报告 | 禁止复用 Build 的推理历史，防止盲信 LGTM |

#### 从“夜间盲跑”到“Headless Swarm 分权协作”
- 真正高效的异步研发不是让 10 个 Agent 各自乱写，而是让只读 `Explore` 先画清范围、`Build` 在隔离分支小步实现，最后由无历史负担的独立 `Code-Reviewer` 用安全清单做冷眼审校。
::::

::::slot{type="fact" ttlDays="90"}
- *Code Comprehension then Auditing* 建议：先让审查者用 3 句话总结当前 Diff 的行为与信任边界变更，再对照安全规则逐行挑刺，漏报率远低于直接让模型“找 Bug”。
::::
:::

:::scrollycode{id="m6-scrolly-log-injection" title="扩展对照：Veracode 高发 Log Injection 漏洞 vs 结构化日志与审批护栏"}
::::step{id="step-log-inject" file="review-before.ts" lines="1-5"}
后台 PR 直接拼接用户输入写入安全日志，允许攻击者伪造换行符和虚假审计记录，AI 评审误以为“加了日志就是好代码”。
::::
::::step{id="step-safe-log" file="review-after.ts" lines="1-10"}
强制剥离控制字符并用结构化 JSON 字段输出，同时为后台 PR 增加密钥扫描与小粒度行号上限。
::::
```ts twoslash file=review-before.ts
// ❌ 直接字符串拼接日志，易受 CRLF 日志注入伪造审计记录
export function auditLoginUnsafe(userInput: string): string {
  return `[AUDIT] login_attempt user=${userInput} status=OK`;
}
```
```ts twoslash file=review-after.ts
// ✅ 剥离换行与控制字符，按结构化 JSON 键输出
export function auditLoginSafe(userInput: string, ok: boolean): string {
  const sanitizedUser = userInput.replace(/[\r\n\x00-\x1f]/g, '_').slice(0, 64);
  return JSON.stringify({ event: 'login_attempt', user: sanitizedUser, ok });
}
```
:::

:::scrollycode{id="m6-scrolly-reviewer-prompt" title="扩展实战 3：独立只读 Code-Reviewer 会话契约配置"}
::::step{id="step-same-chat" file="reviewer-before.ts" lines="1-5"}
让生成代码的同一个会话顺手自我评价，模型受先前推理影响极易直接给出 LGTM 并遗漏并发越权。
::::
::::step{id="step-isolated-reviewer" file="reviewer-after.ts" lines="1-13"}
强制新开只读会话且限制单次审查行数，要求先归纳 Diff 信任边界变化再对照清单排雷。
::::
```ts twoslash file=reviewer-before.ts
// ❌ 复用 Build 上下文自我评价，产生确认偏见
export const badReviewerCfg = { reuseGeneratorSession: true, maxDiffLines: 5000, requireComprehensionFirst: false };
```
```ts twoslash file=reviewer-after.ts
// ✅ 全新只读独立会话 + 限幅 PR + 先理解再审计契约
export interface IsolatedReviewerPolicy {
  reuseGeneratorSession: false;
  maxDiffLines: number;
  requireComprehensionFirst: true;
  blockedPatterns: string[];
}
export const safeReviewerCfg: IsolatedReviewerPolicy = {
  reuseGeneratorSession: false,
  maxDiffLines: 350,
  requireComprehensionFirst: true,
  blockedPatterns: ["express.json_before_raw", "unbounded_loop", "test_skip_added"],
};
```
:::
:::concept{id="m6-concept-ce-arch-merge" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### Coding Everything · 架构页收口（CE_ARCH_01）

- **闸门**：③ 合并权 · ④ 独立评审轨迹
- **对照 Diff 必问**：本切片是否单 Issue？Log 是否结构化？密钥扫描是否绿？
- **验真**：`git diff --shortstat` + 密钥 `rg`；外脑 `BUGBOT_REVIEW_CHECKLIST.md`
- **源知识库**：`_source-kb/m6/`（LLM-as-Judge / Sleeper Agents OA PDF）
::::
:::

