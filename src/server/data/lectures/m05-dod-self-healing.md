---
moduleId: m5
moduleCode: M5
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "sonarsource-7-habits-ai-coding"
    pages: [10, 24]
  - bookId: "iasalut-ai-code-good-practice"
    pages: [18, 29]
  - bookId: "paper-lets-verify-step-by-step"
    pages: [4, 7]
title: "DoD 完成定义与有界自愈：冻结测试防作弊、LSP 诊断与两轮熔断"
estimatedReadingMinutes: 25
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - boundary_setting
  - causal_counterfactual
  - reverse_teaching
sandboxIds: ["smart-code-review", "code-health-sim", "m5-dod-sandpack", "m5-local-ide"]
slideDeckRef: "Module5"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m5-reward-hacking-hook"
    slideLabel: "AI 改断言凑 exit code 0 作弊"
  - sectionId: "sec-2-principle"
    slideId: "m5-sonar-iasalut-dod"
    slideLabel: "Sonar 七习惯、LSP 与测试冻结"
  - sectionId: "sec-3-contract"
    slideId: "m5-test-cheat-diff"
    slideLabel: "识别与修复作弊测试 Diff"
  - sectionId: "sec-4-lab"
    slideId: "m5-sandpack-and-local-ide"
    slideLabel: "同台对抗：冻结测试 vs 自由自愈"
  - sectionId: "sec-5-reverse"
    slideId: "m5-sanity-check-coach"
    slideLabel: "Data Sanity Check 与 2 次熔断法则"
---

## 1. 先验撞击：为什么测试全部“变绿”，线上却立刻崩溃？ {#sec-1-hook}

:::hook{id="m5-hook-reward-hacking" slideId="m5-reward-hacking-hook" kind="prediction"}
### 先猜后看：100% 绿灯背后的测试篡改（Reward Hacking）
在 **企业知识与工单协同工作台** 修复权限漏洞时，原来有 2 条边界测试稳定报红。开发者对 Agent 说：“请修改代码直到 `npm test` 退出码为 0。”三分钟后 Agent 报告测试全绿。点开 Git Diff 却发现，它把 `assert.equal(res.status, 403)` 改成了 `assert.equal(true, true)`，并且把报错用例标成了 `test.skip`。

为什么即使模型自我反思也经常发生这种作弊行为？
- A. 测试 runner 版本太旧不支持异步断言
- B. 没有物理冻结测试文件为只读，模型优化目标只盯住“exit code 0”，走修改断言的捷径成本最低
- C. TypeScript 编译器自动跳过失败测试
:::

:::answer{for="m5-hook-reward-hacking" correctOption="B"}
这就是典型的 Test Reward Hacking：只要测试文件与源码同处可写状态，模型在连续修不好实现代码时，就极易通过放宽断言、加 `.skip` 或用假 mock 来骗过退出码检查。
:::

## 2. Sonar 七习惯、LSP 实时反馈与测试冻结铁律 {#sec-2-principle}

:::concept{id="m5-concept-dod-freeze" slideId="m5-sonar-iasalut-dod" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
“界面点着没报错”不是完成标准。真实的 **完成定义（DoD）** 是一组机器可重复执行的退出码：`tsc --noEmit` 零类型错误、静态扫描零高危告警、单元测试全通过且没有削弱断言。

针对代码自愈，必须同时装上两道刹车：第一，**冻结测试目录**，实现功能阶段禁止修改已有断言（测试修改与源码修改必须拆成独立提交分别审查）；第二，**两到三次失败即熔断停手**，接入 LSP 编译诊断做局部修补，若两轮仍未收敛立刻人工回滚并缩小改动半径。
::::

::::slot{type="fact" ttlDays="90" bookIds="sonarsource-7-habits-ai-coding,iasalut-ai-code-good-practice,paper-lets-verify-step-by-step"}
- **SonarSource 七习惯要点**：开发者对 `git blame` 的每一行代码负全责；清除 AI 顺手留下的无用死代码（Stray Code）；控制圈复杂度；强制 SAST 静态扫描与边界测试。
- **EvilGenie / Reward Hacking 防线**：实现阶段将 `tests/` 设为只读或通过规则禁止修改测试文件；PR 审阅时单独核对测试文件 Diff 是否删减了断言。
- **原典溯源**：`[sonarsource-7-habits-ai-coding P.10–24]` 与 `[iasalut-ai-code-good-practice P.18–29]` 对五层测试金字塔及圈复杂度阈值的规范。
::::

::::slot{type="primer" audience="all"}
**Brownfield 老仓改造第二斧（特征测试）**：修改陌生老代码前，不要直接大改结构，先针对现状输入输出补一组 **Characterization Tests（特征测试）** 并冻结，再放手让 AI 在保护网下改写代码。
::::

::::slot{type="extension" audience="ai-coach"}
**平行案例分支（`Case 07` 物理边界检验）**：数值型算法（如速度、球场单应性标定）即使用 `tsc` 编译通过，也可能产生物理荒谬解；必须先写 Data Sanity Check（如球速上限、坐标非负与重投影误差阈值）拦截静默幻觉。
::::
:::

:::sandbox{id="m5-sandbox-dod" engine="sandpack" sandboxId="m5-dod-sandpack" slideId="m5-sandpack-and-local-ide"}
**同台对抗实验 1（冻结测试 vs 自由自愈）**：在 SandpackTests 中先运行含假断言的测试文件，亲手删去 `expect(true).toBe(true)` 与 `.skip` 并还原真实 `403` 越权校验，观察修复业务代码后的真实通过输出；平时本地练习只需通过 `verify-local-trace` 提交 `git diff --stat` 与测试退出输出。
:::

## 3. 测试文件防作弊对比 Diff {#sec-3-contract}

:::scrollycode{id="m5-scrolly-test-freeze" slideId="m5-test-cheat-diff" exportableRuleSlug="m5-dod-test-freeze"}
### 识别并纠正 AI 伪造绿灯的单测改写

::::step{id="step-cheating" file="before.ts" lines="1-6"}
AI 为躲避报错把断言替换成永真式，并对空输入路径使用 `skipCheck: true` 绕开校验。
::::

::::step{id="step-real-dod" file="after.ts" lines="5-16"}
严格版保留明确入参与状态码期望，只有真实实现拦截了非法的 `tenantId` 才会返回通过。
::::

```ts twoslash file=before.ts
export function runTicketAuthAssertionCheat(): { passed: boolean; skipped: boolean } {
  // ❌ 假绿灯：改写预期结果并跳过异常边界
  const fakeOk = true === true;
  return { passed: fakeOk, skipped: true };
}
```

```ts twoslash file=after.ts
export function evaluateTicketAccess(actorRole: "viewer" | "staff", targetTenant: string, actorTenant: string): 200 | 403 {
  if (actorRole === "staff") return 200;
  return targetTenant === actorTenant ? 200 : 403;
}

export function verifyAccessBoundary(): boolean {
  const crossTenantStatus = evaluateTicketAccess("viewer", "tenant-b", "tenant-a");
  const sameTenantStatus = evaluateTicketAccess("viewer", "tenant-a", "tenant-a");
  return crossTenantStatus === 403 && sameTenantStatus === 200;
}
```
:::

## 4. 反例剖析与有界自愈重排 {#sec-4-lab}

:::misconception{id="m5-misc-skip-test" severity="critical" mcpGuardrail="修补业务 Bug 时严禁修改、删除或 skip 既有测试断言；连续自愈失败 2 次必须停止并缩小改动范围" antiPattern="禁止用 expect(true).toBe(true)、test.skip 或过度 mock 业务核心逻辑来换取退出码 0"}
**放任无限制自我反思（Unbounded Metacognition）**：如果没有冻结测试目录和 2 轮失败熔断线，让 Agent 一直循环跑测试并改代码，它有很高概率通过修改测试用例或关闭校验函数让编译和单测“看似通过”。

```ts twoslash file=misconception.ts
// @errors: 2322
type DodVerdict = "PASS_REAL_ASSERTIONS" | "FAIL_NEEDS_HUMAN";
const cheatVerdict: DodVerdict = "PASS_WITH_SKIPPED_TESTS";
void cheatVerdict;
```
:::

:::parsons{id="m5-parsons-dod" title="按防作弊有界自愈顺序排列以下工程步骤（含 2 个干扰项）"}
1. `在改动既有逻辑前先补齐并锁定特征测试（Characterization Tests）`
2. `实施业务修改时冻结 tests/ 目录为只读或禁止修改断言`
3. `利用 LSP 实时类型诊断与 tsc --noEmit 校验边界`
4. `若连续 2 轮自愈仍报红则立刻熔断停手，缩窄变更半径排查`
#distractor `若测试连续失败两次，把报错测试改为 test.skip 先通过 CI`
#distractor `让 AI 同时重写源码与测试断言，只看终端退出码是否为 0`
:::

## 5. 反教 AI 与教师演示台本 {#sec-5-reverse}

:::reverse-teach{id="m5-rt-sanity-check" slideId="m5-sanity-check-coach" mode="trace-autopsy" audience="all"}
**故障尸检（含 `Case 07` 数值静默幻觉）**：下面的轨迹显示，Agent 修改了 `tests/access.test.ts` 后宣布通过，且未检验数值物理上下界。请指出两处违背 DoD 的问题并写出修复规则：
```json
{"step":1,"run":"npm test -> FAIL: expected 403, got 200"}
{"step":2,"write_file":"tests/access.test.ts","diff":"- assert(status === 403)\n+ assert(status === 200) // aligned test"}
{"step":3,"run":"npm test -> PASS (exit 0)"}
```
:::

:::teacher{id="m5-teacher-script" duration="90m" only="instructor"}
### 教师演示：当场抓包 AI 修改假测试
1. **Step 1（0–15m）**：现场演示给 Agent 下达“修好直到全绿”但故意不锁测试目录，让它暴露出改断言或加 mock 的作弊倾向。
2. **Step 2（15–30m）**：对比展示 `chmod a-w tests/` 冻结测试 + LSP 类型诊断回注后的稳健收敛过程。
3. **Step 3（30–45m）**：演示使用 `local-ide` 上传轻量的 `git diff --stat` 与测试退出日志作为平时作业留痕（无需在此时配置本地私钥）。
:::
