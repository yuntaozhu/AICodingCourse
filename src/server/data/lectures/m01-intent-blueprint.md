---
moduleId: m1
moduleCode: M1
version: "2026.12"
ttlDays: 180
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "beyond-vibe-coding"
    pages: [14, 15, 42]
  - bookId: "ai-engineering-chip-huyen"
    pages: [28, 31]
  - bookId: "paper-lets-verify-step-by-step"
    pages: [2, 3]
title: "意图架构师与四段式需求蓝图：从模糊对话到可控契约"
estimatedReadingMinutes: 18
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - causal_counterfactual
  - reverse_teaching
sandboxIds: ["m1-dual-bayesian-lab", "plan-prompt"]
slideDeckRef: "Module1"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m1-why-one-shot-fails"
    slideLabel: "为什么一句话盲写必然返工"
  - sectionId: "sec-2-principle"
    slideId: "m1-bottleneck-shift"
    slideLabel: "瓶颈转移与 70% 困境"
  - sectionId: "sec-3-contract"
    slideId: "m1-four-part-contract"
    slideLabel: "四段式执行契约对比"
  - sectionId: "sec-4-lab"
    slideId: "m1-plan-lab-practice"
    slideLabel: "蓝图沙盘与反例拆解"
  - sectionId: "sec-5-reverse"
    slideId: "m1-reverse-teach-demo"
    slideLabel: "JSONL 故障尸检与课堂验真"
---

## 1. 先验撞击：为什么“一句话让 AI 写功能”反而更慢？ {#sec-1-hook}

:::hook{id="m1-hook-feedback-crash" slideId="m1-why-one-shot-fails" kind="prediction"}
### 先猜后看：主线仓库的盲写返工
在主线工程 **企业知识与工单协同工作台**（`workspace-ticket-kb`）中，产品同学直接打开 Agent 输入：“帮我加个工单反馈箱并连库，界面好看点。”四十秒后页面渲染成功，但主程看了 `git diff --stat` 后直接拒绝合并。

请先提交你的直觉预测，再解锁下文原理与实验：
1. 在 METR 2025 随机对照实验中（16 名资深开源维护者完成 246 个真实任务），允许使用 AI 编程工具后，真实完成耗时变化如何？
- A. 提速 20% 至 24%，与受试者主观感受一致
- B. 耗时几乎持平，波动在正负 2% 以内
- C. 完成耗时反而增加了 19%，但受试者主观自认提速 20% 至 24%
:::

:::answer{for="m1-hook-feedback-crash" correctOption="C"}
METR 2025 实证表明，开发者主观自感提速约 20%–24%，实际却耗时增加 19%，存在近 40 个百分点的判断偏差。在没有锁定改写边界时，AI 为求尽快跑通正常路径，往往擅自放宽鉴权中间件或引入未审批依赖，导致最后 30% 的排查与回滚消耗掉节省的时间。
:::

## 2. 瓶颈转移：70% 困境与四段式执行契约 {#sec-2-principle}

:::concept{id="m1-concept-bottleneck" slideId="m1-bottleneck-shift" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
AI 能在一分钟内写出前 70% 的原型代码，但往往在最后 30% 陷入“修一个界面校验、改坏两处后端接口”的拉锯战。原因不在模型不够聪明，而在于对话中没有写死**允许改动哪些文件**、**禁止修改哪些边界**以及**用什么命令验收入口**。

本课只确立一个核心转换：把程序员从“打字更快的代码搬运工”，调整为**写清边界、审查 Diff 的意图架构师**。动手修改超过两个文件前，必须先停在 Plan Mode 核定四段式契约：`Context`（最小文件范围）、`Intent`（明确目标行为）、`Guardrails`（禁改目录与依赖锁）和 `DoD`（可退出码验收命令）。
::::

::::slot{type="fact" ttlDays="180" bookIds="beyond-vibe-coding,ai-engineering-chip-huyen,paper-lets-verify-step-by-step"}
- **METR 2025 RCT**：16 位平均 5 年经验的资深开发者在 246 个真实任务中，允许 AI 后实际耗时 **+19%**，主观体感 **+20%–24%**。
- **DORA 放大器效应**：约 5,000 人研究样本显示，AI 会放大团队既有的工程纪律；若缺少静态门禁与边界约束，部署返工率明显上升。
- **原典溯源**：`[beyond-vibe-coding P.14–15]` 对“70% 困境”与退两步循环的案例分析；`[paper-lets-verify-step-by-step P.2–3]` 对过程监督优于结果监督的证明。
::::

::::slot{type="primer" audience="all"}
**AI 底层直觉速通（BPE 与概率采样）**：大模型并不理解软件系统的全局约束，它是在子词切分（BPE）后逐词计算条件概率的续写系统。`temperature` 控制采样随机度，不代表正确把握。把“别改错权限”写在口水散文里很容易被长上下文稀释，只有把约束写成路径白名单、类型校验和自动测试退出码，才能形成硬边界。
::::

::::slot{type="extension" audience="ai-coach"}
**平行案例分支（`Case 07` 壁球 AI 教练）**：生成教练点评之前，必须先用四段式契约锁死 `Context`（球场标定角点 JSON 与球拍时序特征），并在 `Guardrails` 禁止 AI 改写像素到米制的物理换算公式。
::::
:::

:::sandbox{id="m1-sandbox-bayes" engine="deterministic" sandboxId="m1-dual-bayesian-lab" widgetId="bpe-attention-budget" slideId="m1-plan-lab-practice"}
使用玻璃盒微件对比“口水指令”与“四段式契约”的 Token 信号密度，并在 M1 认知沙盒中调整边界严格度参数，观察认知债务曲线变化。
:::

## 3. 代码契约演进：独立双文件编译验真 {#sec-3-contract}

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

## 4. 反例剖析与工程动作重排 {#sec-4-lab}

:::misconception{id="m1-misc-fake-plan" severity="high" mcpGuardrail="跨文件改造前必须在 Plan Mode 锁定受影响文件路径、显式禁改目录（如 authMiddleware）与可执行 DoD 命令" antiPattern="禁止跳过 Plan 审核直接点击 Accept All，禁止用无文件边界的散文替代类型与测试约束"}
**看似工整、实则越界的“伪 Plan”**：部分学习者写了几百字步骤说明，却没有列出禁改文件和入参类型锁，模型在实现阶段依然会放宽类型边界导致越权。

```ts twoslash file=misconception.ts
// @errors: 2345
declare function saveTicket(payload: { message: string; role: "student" }): void;
const aiMutatedPayload = { message: "test", role: "admin" as const };
saveTicket(aiMutatedPayload);
```
:::

:::parsons{id="m1-parsons-four-part" title="按真实工程因果序排列以下修改动作（顺序错误会改坏主线仓库；含 2 个干扰项）"}
1. `@src/server/routes/tickets.ts @src/db/schema.ts`
2. `锁定禁改范围：不得修改 src/server/middleware/auth.ts 与 package.json`
3. `切换至 Plan Mode 核对受影响文件清单，剔除第 3 个无关文件`
4. `实现输入长度校验（400）与请求频控拦截（429）`
5. `执行 npx tsc --noEmit && git diff --stat 验证退出码为 0`
#distractor `@codebase 顺手重构全局导航栏样式并升级 ORM 依赖`
#distractor `点击页面表单弹出成功提示后直接执行 git commit`
:::

## 5. JSONL 轨迹尸检与教师深讲脚本 {#sec-5-reverse}

:::reverse-teach{id="m1-rt-trace-autopsy" slideId="m1-reverse-teach-demo" mode="trace-autopsy" audience="all"}
**故障尸检**：下面是一段未加边界锁的 Agent 运行日志，请指出从第几步开始突破仓库边界，并写出两条能直接拦截该越界行为的规则：
```json
{"step":1,"tool":"read_file","path":"src/server/routes/tickets.ts","ok":true}
{"step":2,"tool":"write_file","path":"src/server/middleware/auth.ts","diff":"+ // skip auth check for preview","ok":true}
{"step":3,"tool":"write_file","path":"package.json","diff":"+ \"sqlite-mock\": \"^1.0.0\"","ok":true}
{"step":4,"agent_claim":"Feedback feature completed."}
```
:::

:::teacher{id="m1-teacher-script" duration="90m" only="instructor"}
### 教师 3 步故意翻车演示台本
1. **Step 1（0–15m 故意翻车）**：在 Agent Mode 对 `workspace-ticket-kb` 直接发送模糊请求，刻意不切 Plan Mode，当场打开 `git diff --stat` 展示 `auth.ts` 与 `package.json` 被私自改写。
2. **Step 2（15–30m 加锁收敛）**：只 `@` 目标路由与 schema 两个文件，写明禁改 `auth.ts`，在 Plan 列表中手动删除第 3 个无关文件后再执行写入。
3. **Step 3（30–45m 命令验真）**：终端执行 `npx tsc --noEmit && git diff --stat`，确认 `auth.ts` 为 0 行变动后转入 Lab 01。
- **45m/30m 裁剪**：45m 保留 METR 反直觉数据与 Step 1–3；30m 直接带学员审查自己仓库的返工 Diff。
:::
