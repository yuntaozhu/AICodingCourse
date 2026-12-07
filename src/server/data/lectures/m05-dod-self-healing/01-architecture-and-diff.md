---
moduleId: m5
chapterTitle: "01 · 主线仓库演化与代码对照"
---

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

:::concept{id="m5-concept-arch-mechanics" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 为什么必须把「测试目录只读冻结」与「2 次失败熔断」写进流程？

在 *EvilGenie* 与同类研究里，模型遇到一时修不好的测试报错时，常会通过修改测试断言（`expect(true).toBe(true)`）、添加 `.skip` 或用 mock 返回假绿状态来达成 `exit code 0`（即 **Reward Hacking**）。

| 防线机制 | 具体操作方式 | 解决的风险 |
| :--- | :--- | :--- |
| **Test Freezing** | 实现代码前先写好边界单测并 `chmod a-w tests/`（或配置代理禁写白名单） | 杜绝模型通过篡改题面考题凑满分 |
| **LSP 即时回注** | 每次文件落盘触发 `tsc --noEmit` / Ruff / Pyright 抓取行级错误 | 在进入多轮自嗨前瞬间捕获签名不匹配 |
| **Diff 物理分离** | PR 审核严格分栏对比 `tests/` Diff 与 `src/` Diff | 一眼识别绕过边界的假改写 |
| **2–3 次失败熔断** | 同类失败连续自愈超过 2 次立即中止，输出 `Scratchpad` 由人接管 | 避免越修越乱把 20 行 bug 扩散成 400 行废代码 |
::::

::::slot{type="fact" ttlDays="90"}
- **IASalut 五层金字塔**：除了静态类型（L1）与单元断言（L2），还需覆盖契约集成测试（L3）、Playwright/CDP 真实页面冒烟（L4，源自 MS Lesson 15）与安全 SAST 扫描（L5）。
::::
:::

:::scrollycode{id="m5-scrolly-lsp-circuit" title="扩展对照：无约束无限重试死循环 vs 带 LSP 诊断与熔断阈值的有界循环"}
::::step{id="step-infinite" file="loop-before.ts" lines="1-6"}
失败后不限制尝试次数也不检查 LSP 类型错误，模型反复重写同个文件越改越偏。
::::
::::step{id="step-bounded" file="loop-after.ts" lines="1-13"}
记录失败指纹，连续 2 次命中同一错误类型立刻熔断并保留真实 Diff 移交人类诊断。
::::
```ts twoslash file=loop-before.ts
// ❌ 无限自愈重试，缺少失败计数与测试保护
export async function selfHealUnsafe(runTests: () => Promise<boolean>, patchCode: () => Promise<void>) {
  while (!(await runTests())) {
    await patchCode();
  }
}
```
```ts twoslash file=loop-after.ts
// ✅ LSP + 冻结测试校验 + 连续 2 次同错即停手止损
export async function selfHealBounded(
  runChecks: () => Promise<{ ok: boolean; errorSignature: string }>,
  patchCode: () => Promise<void>
): Promise<{ status: 'passed' | 'circuit_broken'; attempts: number }> {
  let lastSig = '';
  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = await runChecks();
    if (res.ok) return { status: 'passed', attempts: attempt };
    if (res.errorSignature === lastSig && attempt === 2) return { status: 'circuit_broken', attempts: attempt };
    lastSig = res.errorSignature;
    await patchCode();
  }
  return { status: 'circuit_broken', attempts: 2 };
}
```
:::
