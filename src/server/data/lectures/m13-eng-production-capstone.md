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
estimatedReadingMinutes: 25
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
    slideLabel: "M1–M13 端到端生产全链路"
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

## 1. 先验撞击：实验室全绿的系统，为什么一上生产立刻雪崩？ {#sec-1-hook}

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

## 2. 端到端生产全流程、Failure-to-Replay 与混沌演练 {#sec-2-principle}

:::concept{id="m13-eng-concept-e2e" slideId="m13-eng-e2e-architecture" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
工程版毕业交付要求把全课程 14 个模块拧成一条可重复验证的生产流程：**Spec 边界（M1/M2）→ `timingSafeEqual` + `23505` 幂等（M3/M9）→ 冻结测试 + LSP 诊断 + Harness 审计链（M4–M8）→ `RESTRICTIVE` RLS 检索前过滤或编译式 LLM Wiki（M12）→ 双层 Eval、失败轨迹回放（Failure-to-Replay）与五类混沌降级（M13-Eng）**。

不管毕业选做“业务全栈 Agent + RLS KB”、“个人/团队编译式 LLM Wiki”、“最小可控 Coding Agent”还是 `Case 07` AI 教练，都必须平等通过四道门禁：边界隔离铁证、红队与失败回放测试、第三方 GitHub Actions OIDC 执行背书，以及可离线装订的 `Typst` 架构运维手册。
::::

::::slot{type="fact" ttlDays="60" bookIds="ai-engineering-chip-huyen,sonarsource-7-habits-ai-coding,database-internals,building-genai-fastapi,paper-opendev-terminal-agents"}
- **5 类混沌故障注入与降级清单**：1）上游模型返回 `429` 时自动触发路由降级到备用模型或规则兜底；2）工具调用超 2500ms 触发超时中止并保留现场；3）Tombstone 清空全部召回时诚实拒答；4）上下文接近 80% 预算自动压缩交接；5）单轮循环超步数上限立即熔断。
- **Failure-to-Replay 回归规范（源自 Decoding AI L8）**：凡线上抓到的任何异常运行轨迹，必须冻结输入和工具返回写入自动化回归套件，确保同一 Bug 永不二次上线。
- **Promptfoo MCP 避坑规范**：追踪 MCP 调用成功时，响应载荷不得包含 `error: null`（须直接省略 `error` 键），否则评测器会将 Span 误判为报错。
- **原典溯源**：`[ai-engineering-chip-huyen P.260–285]`；`[sonarsource-7-habits-ai-coding P.38–48]`；`[paper-opendev-terminal-agents P.17–22]`。
::::

::::slot{type="primer" audience="all"}
**四选一等权验收标准**：无论选择四个毕业主题中的哪一个，都不能靠减少功能跳过安全与回归门槛：必须有隔离验证 SQL 或沙盒测试、至少一条冻结失败轨迹 Replay 测试，以及一份完整可用的 Runbook。
::::

::::slot{type="extension" audience="eng"}
**系统内部审计链 vs 外部 OIDC 背书**：系统内部保留 `Canonical JSON + Ed25519 + prevRecordHash` 审计日志以满足 EU AI Act 6 个月留痕要求；毕业验收则由 GitHub Actions `.github/workflows/dod-check.yml` 实跑并请求 `/api/curriculum/modules/m13-eng/github-attestation` 签收。
::::
:::

:::sandbox{id="m13-eng-sandbox" engine="local-ide" sandboxId="m13-eng-local-oidc" slideId="m13-eng-local-ide-promptfoo"}
**终极工程验真流程**：在本地仓库配好 `.github/workflows/dod-check.yml`，实跑 `npx tsc --noEmit`、冻结测试集、1 条 Failure-to-Replay 回归与 5 类混沌故障降级演练，由 Actions Runner OIDC 回调接口完成毕业背书，并用 Typst 导出最终浅色交付手册。
:::

## 3. 双层 Eval 与无 `error: null` 契约 Diff {#sec-3-contract}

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

## 4. 反例剖析与生产门禁重排 {#sec-4-lab}

:::misconception{id="m13-eng-misc-self-attest" severity="critical" mcpGuardrail="M13-Eng 毕业验收必须依赖独立 GitHub Actions OIDC 执行背书，MCP 成功响应不得返回 error: null，且线上故障必须冻结进 Failure-to-Replay 回归集" antiPattern="禁止用本地自签 JSON 充当环境执行证明，禁止忽略 429 与空召回混沌降级测试"}
**自签回执代替第三方运行背书，及忽略混沌降级**：仅靠本地手跑并通过自签私钥认证无法向外界证明仓库在干净容器中也能编译通过；而忽视 Tombstone 清空全部召回时的拒答测试，上线后就会直接编造不存在条款。

```ts twoslash file=misconception.ts
// @errors: 2322
type CapstoneAttestationSource = "GITHUB_ACTIONS_OIDC_RUNNER";
const invalidAttestation: CapstoneAttestationSource = "LOCAL_SELF_SIGNED_LAPTOP";
void invalidAttestation;
```
:::

:::parsons{id="m13-eng-parsons-release" title="按生产级 Capstone 交付验收顺序排列以下关卡（含 2 个干扰项）"}
1. `冻结测试与静态审计检查退出码全为 0`
2. `验证检索 Recall@K、RESTRICTIVE RLS 零越权与 Tombstone 零过期`
3. `冻结至少 1 条 OOD 失败轨迹进 Replay 回归集并跑通 5 类混沌降级`
4. `确认 MCP 成功响应省略 error 键且 Promptfoo 红队测试全通过`
5. `触发 GitHub Actions OIDC 签发第三方执行背书并导出 Typst 手册`
#distractor `直接提交本地手签 JSON 作为最终第三方运行背书`
#distractor `在所有成功 MCP 响应中固定写入 error: null 字段`
:::

## 5. 反教 AI 与教师演示台本 {#sec-5-reverse}

:::reverse-teach{id="m13-eng-rt-replay" slideId="m13-eng-typst-handoff" mode="trace-autopsy" audience="eng"}
**故障尸检（Failure-to-Replay）**：下面是一条线上工单系统的 429 超时崩溃与 `error: null` 误报轨迹，请将其冻结为一条可复现的回归测试用例并写明 2 项混沌降级期望：
```json
{"step":1,"upstream_model":"429 Rate Limit","fallback":"none","http_status":500}
{"step":2,"mcp_response":{"ok":true,"error":null},"promptfoo_span":"ERROR_FALSE_POSITIVE"}
```
:::

:::teacher{id="m13-eng-teacher-script" duration="120m" only="instructor"}
### 教师演示：从混沌压测到 Typst 交付手册装订
1. **Step 1（0–20m）**：当堂手动把上游接口打成 429 并把全部制度条目标成 `deprecated`，要求学员系统演示优雅降级与诚实拒答，不准报 500 或瞎编条文。
2. **Step 2（20–45m）**：示范如何把今天抓住的一条故障 JSONL 轨迹冻结为 `tests/replay-*.test.ts` 回归集，保证团队永不再犯相同错误。
3. **Step 3（45–90m）**：带领检查 `.github/workflows/dod-check.yml` 跑通 OIDC 执行背书，并调用导出接口生成 `Typst` 结业架构手册。
:::
