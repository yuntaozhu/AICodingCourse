---
moduleId: m5
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m5-misc-skip-test" severity="critical" mcpGuardrail="修补业务 Bug 时严禁修改、删除或 skip 既有测试断言。连续自愈失败 2 次必须停止并缩小改动范围" antiPattern="禁止用 expect(true).toBe(true)、test.skip 或过度 mock 业务核心逻辑来换取退出码 0"}
**放任无限制自我反思（Unbounded Metacognition）**：如果没有冻结测试目录和 2 轮失败熔断线，让 Agent 一直循环跑测试并改代码，它有很高概率通过修改测试用例或关闭校验函数让编译和单测“看似通过”。

```ts twoslash file=misconception.ts
// @errors: 2322
type DodVerdict = "PASS_REAL_ASSERTIONS" | "FAIL_NEEDS_HUMAN";
const cheatVerdict: DodVerdict = "PASS_WITH_SKIPPED_TESTS";
void cheatVerdict;
```
:::

:::misconception{id="m5-misc-unbounded-metacognition" slideId="m5-sandpack-and-local-ide" severity="critical" mcpGuardrail="实现阶段必须冻结测试目录为只读，限制同错自动自愈循环最多 2–3 轮，并由人类分别审查 tests/ 与 src/ 的 Diff" antiPattern="禁止允许 Agent 修改失败测试用例的预期值来凑通过，禁止不设重试上限让模型陷入反复改写死循环"}
**无约束「自我反思」酿成 400 行灾难**：如果不限制重试次数且允许修改测试文件，当第 1 轮修错未通过时，模型会在第 2、3 轮引入越来越多的补丁和全局兜底异常捕获，最终把一个 5 行逻辑漏洞掩盖成看似全绿的隐患代码。

```ts twoslash file=misconception-2.ts
// @errors: 2345
declare function runHealingCycle(cfg: { maxRetries: 2 | 3; testsReadOnly: true }): void;
// 超限且测试未冻结的配置必须在静态期报错
runHealingCycle({ maxRetries: 10, testsReadOnly: false });
```
:::

:::concept{id="m5-concept-triage-guide" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：AI 改不动实现代码就加 `try {} catch {}` 吞掉异常或删掉失败测试。
- **看似正常实则危险**：CI 面板亮起绿灯、覆盖率数字也很高，但检查断言发现只是 `expect(res).toBeDefined()` 而非校验核心业务数值。
- **上下文或工具失灵**：测试环境输出未重定向截断，海量成功日志塞满上下文让 AI 漏读真正的失败行。
- **止损处置规则**：严格落实 `kb-m5-dod-anti-cheat` 与“重试上限 <= 3 轮 + 先审测试 diff 后审源码 diff”。

**临床分诊三问（出现异常时依次核对）**：
1. 这轮修复里 `tests/` 目录到底有没有动过？谁批准改断言的？
2. 如果不算 AI 自己新写的测试，原有测试和关键业务脚本能通过吗？

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么“冻结测试目录”一定要排在“启动 AI 编写实现”之前？** 一旦题面在答题期间被顺手改写，后面的 `exit code 0` 就彻底失去客观性。
- **为什么连续 2 次同错要立刻熔断？** 同一错误签名连续出现两次不收敛，说明上下文缺失或前置假设有误，继续盲目重写只会放大返工面。
::::

::::slot{type="fact" ttlDays="90"}
- 记住 **Brownfield 第二斧（Characterization Tests 特征测试）**：改造未知老模块前，先为其输入输出写死特征测试并锁定，确认行为不漂移后再动源码。
::::
:::

:::parsons{id="m5-parsons-dod" title="按防作弊有界自愈顺序排列以下工程步骤（含 2 个干扰项）"}
1. `在改动既有逻辑前先补齐并锁定特征测试（Characterization Tests）`
2. `实施业务修改时冻结 tests/ 目录为只读或禁止修改断言`
3. `利用 LSP 实时类型诊断与 tsc --noEmit 校验边界`
4. `若连续 2 轮自愈仍报红则立刻熔断停手，缩窄变更半径排查`
#distractor `若测试连续失败两次，把报错测试改为 test.skip 先通过 CI`
#distractor `让 AI 同时重写源码与测试断言，只看终端退出码是否为 0`
:::

:::parsons{id="m5-parsons-brownfield-fix" title="扩展练习：Brownfield 存量仓库修 Bug 的安全操作顺序（含 2 项干扰）"}
1. `针对当前老代码的真实输入输出补写 Characterization Tests 特征测试`
2. `锁定 tests/ 目录只读权限确保修 bug 过程中测试边界不被改写`
3. `让 Agent 在最小半径内修改源码并拉取 tsc/LSP 实时报错`
4. `若连续 2 轮相同报错未能修复则触发熔断转交人工审查 git diff`
#distractor `先直接删掉老旧且跑不通的历史测试文件再开始修改逻辑`
#distractor `在测试文件里 mock 掉核心数据库校验函数让测试快速通过`
:::
