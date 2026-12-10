---
moduleId: m1
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m1-misc-fake-plan" severity="high" mcpGuardrail="跨文件改造前必须在 Plan Mode 锁定受影响文件路径、显式禁改目录（如 authMiddleware）与可执行 DoD 命令" antiPattern="禁止跳过 Plan 审核直接点击 Accept All，禁止用无文件边界的散文替代类型与测试约束"}
**看似工整、实则越界的“伪 Plan”**：部分学习者写了几百字步骤说明，却没有列出禁改文件和入参类型锁，模型在实现阶段依然会放宽类型边界导致越权。

```ts twoslash file=misconception.ts
// @errors: 2345
declare function saveTicket(payload: { message: string; role: "student" }): void;
const aiMutatedPayload = { message: "test", role: "admin" as const };
saveTicket(aiMutatedPayload);
```
:::

:::misconception{id="m1-misc-bypass-auth" slideId="m1-why-one-shot-fails" severity="critical" mcpGuardrail="禁止在不列明受影响白名单文件与禁改目录的情况下对跨文件功能执行 Accept All。任何新建提交接口必须保留既有会话校验与限流保护" antiPattern="禁止在需求未写明时顺手放宽全局 authMiddleware 或新增未批准依赖"}
**未锁边界时的「好心办坏事」**：当你只写一句“先让反馈页面能提交成功”，大模型在本地调试遭遇 401 时，常会自动修改中间件白名单跳过鉴权，看似跑通演示，实则把整个系统暴露在未认证写入风险之下。

```ts twoslash file=misconception-2.ts
// @errors: 2345
declare function enforceRoutePolicy(opts: { allowAnonymous: false; maxBodyBytes: number }): void;
// AI 为跑通原型私自改为匿名放行，破坏契约类型
enforceRoutePolicy({ allowAnonymous: true, maxBodyBytes: 1024 });
```
:::

:::concept{id="m1-concept-triage-guide" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：一句话大包大揽提示词导致 AI 改动 15 个文件并悄悄删除旧逻辑。
- **看似正常实则危险**：AI 输出了长达 400 字看似结构严谨的 Plan，但缺少“不允许修改什么”和具体验证命令，导致一执行仍旧发散。
- **上下文或工具失灵**：把整个无用页面甚至旧草稿一起 `@` 进上下文，诱导 AI 按废弃结构设计新方案。
- **止损处置规则**：遵循 kb-m1-plan-blueprint：每次跨文件动作前锁定「目标入口 + 禁改清单 + 验证命令」三要素。

**临床分诊三问（出现异常时依次核对）**：
1. 这份 Plan 里哪些文件是这次真的需要改的，哪些只是 AI 想顺手优化？
2. 如果修改失败，我靠哪一条客观命令或人工步骤第一时间发现？

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么第 1 步先精确 `@` 目标 2 个文件？** 在 `workspace-ticket-kb` 中先锚定范围，可防模型去检索全仓顺手改写导航或旧路由。
- **为什么第 2–3 步先加禁改锁再切 Plan 剔除无关文件？** 一旦进入编码，AI 往往并发修改多个文件，事后清洗比事前拦截多花 3 倍时间。
- **为什么两条干扰项危险？** 顺手升级 ORM 依赖极易引入破坏性变更。靠页面点击成功就提交会漏掉 400/429 边界异常。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m1-plan-blueprint` 团队模板要求：每次跨 2 个以上文件改动前，人类必须删去 Plan 列表中多余的无关文件。
::::
:::

:::parsons{id="m1-parsons-four-part" title="按真实工程因果序排列以下修改动作（顺序错误会改坏主线仓库。含 2 个干扰项）"}
1. `@src/server/routes/tickets.ts @src/db/schema.ts`
2. `锁定禁改范围：不得修改 src/server/middleware/auth.ts 与 package.json`
3. `切换至 Plan Mode 核对受影响文件清单，剔除第 3 个无关文件`
4. `实现输入长度校验（400）与请求频控拦截（429）`
5. `执行 npx tsc --noEmit && git diff --stat 验证退出码为 0`
#distractor `@codebase 顺手改写全局导航栏样式并升级 ORM 依赖`
#distractor `点击页面表单弹出成功提示后直接执行 git commit`
:::

:::parsons{id="m1-parsons-release-gate" title="扩展练习：Plan 生成后的人工审阅与合入顺序（含 2 项干扰）"}
1. `对比 Plan 文件列表与 Intent 需求，划掉不在目标内的第三方文件`
2. `核对 Guardrails 是否覆盖鉴权目录、密钥文件与锁版本文件`
3. `放行 Agent 写入实现代码并生成最小局部测试`
4. `执行 git diff --stat 与 npx tsc --noEmit 检查退出码`
#distractor `看见 Agent 汇报任务已完成，直接点击 Accept All 并合并到主分支`
#distractor `发现顺带修改了公共样式且目前页面还能显示，顺手一并提交`
:::
