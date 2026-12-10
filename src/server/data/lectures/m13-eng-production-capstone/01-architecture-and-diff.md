---
moduleId: m13-eng
chapterTitle: "01 · 主线仓库演化与代码对照"
---

:::scrollycode{id="m13-eng-scrolly-eval" slideId="m13-eng-eval-and-otel" exportableRuleSlug="m13-eng-eval-and-chaos"}
### 修复 `error: null` 误判与接入模型路由降级

::::step{id="step-fragile-mcp" file="before.ts" lines="1-5"}
旧版 MCP 响应带着 `error: null` 触发评测框架误判，且遇到上游模型 `429` 直接抛异常导致请求雪崩。
::::

::::step{id="step-resilient-mcp" file="after.ts" lines="6-23"}
生产版本遵循成功即省略 `error` 字段、在 `429` 或超时下自动切往备用路由或确定性拒答，并附带前序哈希链审计。
::::

```ts twoslash file=before.ts
export async function callMcpToolFragile() {
  // ❌ 成功响应带 error: null 会触发 Promptfoo Span 误报，且无超时与 429 降级
  return { ok: true, error: null, fallbackUsed: false };
}
```

```ts twoslash file=after.ts
export interface SafeMcpResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  degradedFallback?: boolean;
}

export async function runWithChaosFallback<T>(
  primary: () => Promise<T>,
  deterministicFallback: () => T
): Promise<SafeMcpResult<T>> {
  try {
    const data = await primary();
    return { ok: true, data };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "UPSTREAM_FAILURE";
    if (msg.includes("429") || msg.includes("TIMEOUT")) {
      return { ok: true, data: deterministicFallback(), degradedFallback: true };
    }
    return { ok: false, error: msg };
  }
}
```
:::

:::concept{id="m13-eng-concept-arch-mechanics" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 控制流与信任边界架构图

```text
[M1-M12 全栈与知识引擎] ──► [5类混沌降级 + Failure-Replay] ──► [Promptfoo 红队(error:undefined)]
                                                                           │
                                                                           ▼
[Typst 工程交付手册] ◄── [POST .../github-attestation] ◄── [GitHub Actions OIDC Runner]
```

### 五类混沌故障降级演练与 `Promptfoo` MCP 避坑铁律

实验室 Demo 切入真实高并发与弱网生产环境时，真正击垮系统的往往不是主功能逻辑，而是边界异常雪崩。毕业前必须逐项跑通以下 **5 类混沌降级演练**：

| 混沌故障场景 | 错误反应（常见崩盘原因） | 工程级优雅降级标准 |
| :--- | :--- | :--- |
| **1. 上游模型 429 限流/超时** | 原地死等直到客户端请求超时雪崩 | 自动降级切换备选模型路由并返回轻量提示 |
| **2. 外部 MCP/API 工具超时** | 吞掉超时错误，让大模型靠记忆乱编结果 | 返回明确可控缺省状态并提示“外部数据源暂不可用” |
| **3. Tombstone 清空全部召回** | 返回空列表后模型强行幻觉编造条例 | 识别有效引用为 0，触发确定性拒答底线 |
| **4. 长对话上下文触及 80% 阈值** | 硬塞直到超出最大窗口报错中断 | 自动执行 ACC 压缩并保留锁定契约字段继续执行 |
| **5. 单轮推理循环超出步数预算** | 无限自我纠错烧光账单 | 命中 `maxSteps` 硬上限触发熔断并保存当前现场至审计日志 |

**`Promptfoo` (2026-11) 重要工程避坑**：自定义 MCP Provider 在响应成功时**必须省略 `error` 字段（或置为 `undefined`）**，绝对不要返回 `error: null`，否则追踪器会把 `null` 字段误判为 SPAN ERROR！

#### 四选一生产 Capstone 如何做到难度与标准完全等价？
- 无论是做「多租户业务 Agent」「编译式个人 LLM Wiki」「自建最小 Coding Agent」还是「`Case 07` 壁球教练」，最终答辩都采用同一张 4 项硬验收单：
  ① **物理隔离边界**。② **Failure-to-Replay + 红队压测**。③ **5 类混沌故障优雅降级**。④ **Actions OIDC 第三方背书 + Typst 手册**。
::::

::::slot{type="fact" ttlDays="90"}
- **四选一等权毕业方向**：无论学员选择「① 全栈业务 Agent + RLS RAG」「② 个人编译式 LLM Wiki」「③ 最小可控 Coding Agent」还是「④ Case 07 壁球教练」，必须同时通过边界隔离、Failure-Replay、`Promptfoo` 红队、Actions OIDC 背书与 `Typst` 手册归档 4 项硬门禁。
::::
:::

:::scrollycode{id="m13-eng-scrolly-chaos-fallback" title="扩展对照：上游限流裸奔崩溃 + error: null 误判 vs 路由降级与干净 MCP 响应"}
::::step{id="step-no-fallback" file="serving-before.ts" lines="1-6"}
死等单一大模型在 429 限流时直接抛出未捕获异常，且 MCP 返回对象里带着 error: null 导致评测监控误报警。
::::
::::step{id="step-clean-fallback" file="serving-after.ts" lines="1-15"}
遇到 429 或超时自动切至备选轻量模型，并将成功响应保持无 error 键输出，兼顾可用性与追踪洁净度。
::::
```ts twoslash file=serving-before.ts
// ❌ 无路由降级，且返回 error: null 诱发 Promptfoo Span 误判
export async function callMcpToolUnsafe(primaryCall: () => Promise<string>) {
  const text = await primaryCall();
  return { ok: true, text, error: null };
}
```
```ts twoslash file=serving-after.ts
// ✅ 模型路由降级 + 显式省略 error 字段防误报
export async function callWithModelFallback(
  primaryCall: () => Promise<string>,
  fallbackCall: () => Promise<string>
): Promise<{ ok: true; text: string; degraded: boolean }> {
  try {
    return { ok: true, text: await primaryCall(), degraded: false };
  } catch {
    return { ok: true, text: await fallbackCall(), degraded: true };
  }
}
```
:::

:::scrollycode{id="m13-eng-scrolly-actions-oidc" title="扩展实战 3：GitHub Actions 独立 Runner OIDC 第三方背书工作流"}
::::step{id="step-local-only" file="workflow-before.yaml" lines="1-5"}
仅靠本地开发机跑完测试自签名提交，缺乏无状态隔离环境与第三方执行环境背书。
::::
::::step{id="step-oidc-attest" file="workflow-after.yaml" lines="1-18"}
由 GitHub Actions 在干净容器运行全量类型/单测/红队后，申请 id-token 权限换取 OIDC Token 回调本站完成背书。
::::
```yaml file=workflow-before.yaml
# ❌ 缺少独立 Runner 验签背书
name: ManualCheck
on: [workflow_dispatch]
jobs: { check: { runs-on: ubuntu-latest, steps: [{ run: echo "local passed" }] } }
```
```yaml file=workflow-after.yaml
# ✅ 真实 CI 执行 + OIDC 第三方背书回调
name: Capstone DoD Verification
on: [push, pull_request]
permissions:
  contents: read
  id-token: write
jobs:
  dod_attestation:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npx tsc --noEmit && npm test
      - name: Attest via OIDC to Course Platform
        run: echo "Posting OIDC attestation digest for $GITHUB_SHA"
```
:::
