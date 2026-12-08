---
moduleId: m6
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m6-misc-auto-merge" severity="critical" mcpGuardrail="代码审查必须在独立只读上下文中运行，禁用同会话自审 LGTM，严禁后台 Agent 未经人工审查直接合并到 main 分支" antiPattern="禁止单次 PR 超过 500 行混合多个功能，禁止全盘无条件采纳 AI 审查建议而误删核心校验"}
**同会话自写自审与无保护推送 `main`**：后台 PR 一旦获得自动合并权且没有独立审查门禁，看似通过的风格改动会顺带掩盖隐蔽后门或删除关键校验分支。

```ts twoslash file=misconception.ts
// @errors: 2322
type MergePolicy = "REQUIRE_INDEPENDENT_REVIEW" | "PROTECT_MAIN";
const riskyPolicy: MergePolicy = "AUTO_MERGE_AGENT_SELF_LGTM";
void riskyPolicy;
```
:::

:::misconception{id="m6-misc-self-review-echo" slideId="m6-self-bias-and-sleeper" severity="critical" mcpGuardrail="后台异步 PR 必须按单 Issue 小粒度拆单，并启用全新隔离的只读 Code-Reviewer 会话分别检查权限边界、CRLF 日志与秘密扫描" antiPattern="禁止用写出该 PR 的同一对话上下文自检并一键合并，禁止夜间挂机批量向 main 分支自动提交未审变更"}
**同源上下文自写自审的偏见陷阱**：生成代码的那段长会话里早已充满“为什么这样写合理”的推理顺风耳，再让同一个窗口自我审校，往往只会顺着既有逻辑打出 `LGTM`；即使其中混入了未经转义的用户输入日志或隐蔽旁路条件也极难被自查出来。

```ts twoslash file=misconception-2.ts
// @errors: 2322
interface PrAuditGate { maxChangedLines: number; isolatedReviewerSession: true }
// 同源会话自审应被拦截
const invalidGate: PrAuditGate = { maxChangedLines: 3200, isolatedReviewerSession: false };
void invalidGate;
```
:::

:::concept{id="m6-concept-triage-guide" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：把需求模糊或跨多个核心系统的大改写甩给后台异步运行，早上起来收获 30 个改歪的冲突文件。
- **看似正常实则危险**：Bugbot 提了一条极有说服力的性能优化改写意见并带完整补丁，但合并后破坏原有事务一致性（参见 F-04）。
- **上下文或工具失灵**：由于 CI 扫描只看最新 Commit 而忽略历史对象，曾经传上去的私钥至今留在旧提交里。
- **止损处置规则**：恪守 `kb-m6-async-pr-convention` 与 `kb-m6-failure-bugbot-false-positive` 分诊准绳。

**临床分诊三问（出现异常时依次核对）**：
1. 派给后台的这个任务，如果它理解错了边界，回退成本大不大？有没有客观自检命令？
2. 针对这条 AI 评审建议，我能用业务场景证明它不会引入新回归吗？

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么拆成单个小 Issue（< 300 行）先于启动异步代理？** PR 一旦突破千行，无论人类审查者还是独立 AI 审查者都会疲劳漏报。
- **为什么密钥扫描和人工甄别误报要紧跟自动初筛之后？** Bugbot 擅长发现显性模式漏洞，但常把防御性加锁误报为冗余，必须由人结合系统不变式拍板。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m6-failure-bugbot-false-positive` 案例复盘：盲从 AI 审校把防御性锁当成冗余代码删除，直接诱发并发超卖。
::::
:::

:::parsons{id="m6-parsons-pr" title="按异步工程安全顺序排列后台 PR 派发与审查步骤（含 2 个干扰项）"}
1. `为单一 Issue 编写带明确文件范围与验收单测的小规格`
2. `后台分支实现修改后先跑通静态检查与冻结测试`
3. `开启独立只读 Code-Reviewer 会话先输出意图摘要再逐行审计安全风险`
4. `由人类开发者核查 Bugbot 评论真伪并决定合并或退回修改`
#distractor `夜间一次性派生 10 个相互修改同一目录的后台 Agent 并自动合并`
#distractor `让生成代码的同一个会话顺便输出 LGTM 审查通过证明`
:::

:::parsons{id="m6-parsons-secret-defense" title="扩展练习：后台 Agent 与 CI 协作时的密钥三道防线顺序（含 2 项干扰）"}
1. `在本地 pre-commit hook 部署正则与熵值检测拦截明文 Token`
2. `配置后台 PR 创建前运行秘密扫描与依赖漏洞审计`
3. `强制要求 PR 审查使用独立会话且分离源码 Diff 与测试 Diff`
4. `发现历史提交含真实密钥后立刻在服务端吊销并轮换新凭证`
#distractor `发现误提交密钥后仅用新提交把密钥字符串删除就算清理完成`
#distractor `关闭 CI 安全门禁避免夜间异步 PR 频繁红灯打断合并进度`
:::
