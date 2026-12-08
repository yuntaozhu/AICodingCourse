---
moduleId: m1
chapterTitle: "01 · 主线仓库演化与代码对照"
---

:::scrollycode{id="m1-scrolly-four-part" slideId="m1-four-part-contract" exportableRuleSlug="m1-four-part-contract"}
### 从失控盲写到四段式 TypeScript 契约

::::step{id="step-1-leaky" file="before.ts" lines="1-5"}
未立契约时，AI 生成的 `submitTicketFeedback` 直接使用 `any` 信任客户端入参，允许请求自带 `status`，且缺少输入长度校验与限流判断。
::::

::::step{id="step-2-contract" file="after.ts" lines="5-17"}
收紧契约后，两份同名文件在各自虚拟环境中独立完成类型检验，显式定义 `TicketPayload`、`400/429` 状态边界与可注入的持久化回调。
::::

```ts twoslash file=before.ts
export async function submitTicketFeedback(req: any, res: any) {
  const saved = await (globalThis as any).__unsafeDb.insert("tickets", req.body);
  return res.json({ ok: true, id: saved?.id, status: req.body?.status });
}
```

```ts twoslash file=after.ts
export interface TicketPayload {
  tenantId: string;
  message: string;
}

export interface TicketResult {
  status: 201 | 400 | 429;
  ticketId?: string;
}

export async function submitTicketFeedback(
  input: Partial<TicketPayload>,
  isRateLimited: boolean,
  persist: (clean: TicketPayload) => Promise<string>
): Promise<TicketResult> {
  if (isRateLimited) return { status: 429 };
  const tenantId = (input.tenantId ?? "").trim();
  const message = (input.message ?? "").trim();
  if (tenantId.length < 3 || message.length < 10) return { status: 400 };
  const ticketId = await persist({ tenantId, message });
  return { status: 201, ticketId };
}
```
:::

:::concept{id="m1-concept-arch-mechanics" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 控制流与信任边界架构图

```text
[业务模糊诉求] ──► [Context 最小切片: <=3 文件] ──► [Guardrails 禁改清单锁]
                                                           │
                                                           ▼
[git diff --stat + tsc 验收] ◄── [Agent 仅改白名单文件] ◄── [Plan 人工删减审阅]
```

### 为什么「四段式契约」能阻止 70% 困境返工

在 `workspace-ticket-kb` 新增工单反馈接口时，直接用自然语言让 AI 自由发挥，模型会优先满足“让页面能点”，因此常同时修改前端表单、全局鉴权中间件和数据库配置，埋下最后 30% 难以收尾的隐患。

| 契约字段 | 常见缺省写法 | 可验收写法（Plan Mode 审核基准） |
| :--- | :--- | :--- |
| **Context** | `@codebase` 全库检索 | 显式 `@` 目标路由、Schema 与现有错误码文件（限 3 个以内） |
| **Intent** | 加一个工单提交功能 | 新增 `POST /api/tickets`：校验正文 ≥10 字并返回 `201 / 400 / 429` |
| **Guardrails** | 注意别改坏现有逻辑 | 严禁修改 `auth.ts` 与 `package.json`，不引入未审批依赖 |
| **DoD** | 看起来能运行即可 | `npx tsc --noEmit` 退出码为 0，且 `git diff --stat` 仅含白名单路径 |

#### 何时留在 Tab 补全，何时切到 Plan → Agent
- 单文件、15 行以内、接口签名已确定的局部补全：停留在 **Tab / Inline Edit**，人眼当场决定是否保留；
- 跨 2 个及以上文件、涉及状态流转或数据结构调整：先按 `Shift+Tab` 进入 **Plan Mode**，审核通过影响清单后再切执行。

#### 代码演进逐行深解：`after.ts` 为什么必须拆出三道显式拦截？
1. `if (isRateLimited) return { status: 429 };`：限流拦截必须先于昂贵的数据库插入与业务校验执行，保护下游存储抗刷能力。
2. `const tenantId = (input.tenantId ?? "").trim();`：永远不要信任客户端传来的非规范空白字符；边界长度与格式先在服务端收口。
3. `persist` 回调依赖注入：让业务逻辑不耦合具体数据库驱动，后续既可在内存假桩跑单元测试，也可无缝切入 Postgres 事务。
::::

::::slot{type="fact" ttlDays="90"}
- **DORA 实证**：AI 工具会放大团队既有的规格制定与校验纪律；缺少边界约束时，生成速度提升会同步拉高部署返工率。
- **Cursor 规则配套**：可把四段式契约固定为项目模板，减少每次会话口头重复。
::::
:::

:::scrollycode{id="m1-scrolly-plan-template" title="扩展对照：模糊许愿指令 vs 可机器校验的 Plan 契约文件"}
::::step{id="step-wish" file="plan-before.md" lines="1-5"}
口头许愿式提示缺少目标文件白名单、状态码集合与退出码门禁，AI 无法分辨禁改边界。
::::
::::step{id="step-blueprint" file="plan-after.md" lines="1-14"}
结构化 Plan 文件显式写清 Context、Intent、Guardrails 与 DoD 退出命令，进入编码前 30 秒即可完成人工审核。
::::
```md file=plan-before.md
# 需求
帮我给企业知识与工单协同工作台加一个工单反馈接口，顺便连上数据库把页面做美观，
注意做好校验和报错提示，不要破坏现有功能。
```
```md file=plan-after.md
# Execution Blueprint · M1
## 1. Context
- @src/server/routes/tickets.ts
- @src/db/schema.ts
## 2. Intent
- 新增提交工单反馈处理函数：长度 <10 返回 ERR_MIN_LENGTH(400)，触发限流返回 429。
## 3. Guardrails (禁区)
- 禁止改动 src/server/middleware/auth.ts 与 package.json
- 禁止新增未经批准的数据库客户端依赖
## 4. DoD (验收退出码)
- npx tsc --noEmit (exit 0) && git diff --name-only 仅包含 Context 所列 2 个文件
```
:::

:::scrollycode{id="m1-scrolly-whitelist-verifier" title="扩展实战 3：用自动化脚本拦截 AI 越权修改无关目录"}
::::step{id="step-no-check" file="verify-before.ts" lines="1-4"}
未检验改动路径时，哪怕 AI 顺手改坏 auth.ts 或 package.json，提交阶段也不会发出任何警报。
::::
::::step{id="step-whitelist-check" file="verify-after.ts" lines="1-14"}
将 Plan 批准的文件列表固化为白名单校验函数，一旦 git diff 出现禁改目录直接非零退出阻止合入。
::::
```ts twoslash file=verify-before.ts
// ❌ 仅检查构建是否成功，不管改了哪些不该碰的文件
export function acceptDiffBlindly(changedFiles: string[]): boolean {
  return changedFiles.length > 0;
}
```
```ts twoslash file=verify-after.ts
// ✅ 严格对比本次改动文件是否超出 Plan 批准边界
export function assertScopeBoundaries(
  changedFiles: string[],
  allowedPaths: string[],
  forbiddenPrefixes: string[]
): { ok: true } | { ok: false; violations: string[] } {
  const violations = changedFiles.filter(
    (f) => forbiddenPrefixes.some((p) => f.startsWith(p)) || !allowedPaths.includes(f)
  );
  return violations.length === 0 ? { ok: true } : { ok: false, violations };
}
```
:::
