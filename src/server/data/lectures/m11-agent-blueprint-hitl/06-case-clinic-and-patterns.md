---
moduleId: m11
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m11-concept-design-patterns" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

#### 试点主题：M11 · Agent 产品设计：Workflow vs Routing vs Orchestrator & HITL
- **决策核心问题**：遇到业务自动化需求时，如何判断应该用确定性 Workflow、单层 Routing 还是 Orchestrator-Worker，并确保高危写操作必经人类审批？

##### 确定性流程与条件路由（Deterministic Workflow & Routing）
- **核心目标**：步骤固定用确定性 Workflow，分支清晰用单层 Routing，不把每个任务都包成自主 Agent 循环。
- **变化轴与问题**：很多场景只有“分类 -> 调对应模板/接口”2 步，硬套多轮自主推理 Agent 反而带来成本倍增、输出漂移与不可复现错误。变化方向是“路由分类维度增长，但单分支动作确定”。
- **最简可用实现**：
```ts
// 确定性 2 步调用路径：直接顺序调用，零 Agent 自主决策循环
const category = await classifyRequest(input);
return category === "billing" ? runBillingFaq(input) : runGeneralFaq(input);
```
- **模式边界解法**：
```ts
type IntentRoute = "kb_lookup" | "refund_review" | "escalate";
export async function routeRequest(input: string): Promise<{ route: IntentRoute; handled: boolean }> {
  const route = await classifyIntentWithSchema(input); // 结构化枚举输出
  if (route === "refund_review") return { route, handled: false }; // 转人工审批流
  if (route === "kb_lookup") return { route, handled: await runDeterministicRag(input) };
  return { route: "escalate", handled: false };
}
```
- **AI 协作规范**：在 Data PRD / Prompt PRD 中首先回答：“为何确定性 Workflow + 单层 Routing 解决不了这个问题？”无充分证据禁止启用循环 Agent。
- **代价与反例警示**：代价：遇到全新跨分支组合问题时需转人工兜底，不会“自由发挥”。
反例：为一个工单分类接口起 4 个互相辩论的 Multi-Agent。
- **客观验收项**：
  - 针对固定测试集统计路由准确率与成本步数，确认单次请求步数 <= 2
  - 未知低置信度分类强制路由至 `escalate` 兜底，不编造动作
- **何时坚决不用（防过度抽象）**：步骤与工具顺序已经 100% 确定（如导入 CSV -> 校验 -> 写表），直接写普通函数即可。

##### 受控编排器-工作者（Bounded Orchestrator-Worker）
- **核心目标**：仅当子任务数量/顺序需动态剖析时才用 Orchestrator-Worker，且必须附带硬步数熔断（max_steps <= 3）与只读工具白名单。
- **变化轴与问题**：当研究/代码审计任务需要动态分派不同只读检索器时，单层调用路径不够用；但若不做预算封顶，编排器会陷入互相踢皮球或无限工具调用。
- **最简可用实现**：
```ts
// 子任务永远固定为 2 个时，直接 Promise.all 并发两个确定函数即可
```
- **模式边界解法**：
```ts
export async function runBoundedOrchestrator(goal: string, maxSteps = 3) {
  const stepsTaken: string[] = [];
  for (let step = 1; step <= maxSteps; step++) {
    const plan = await planNextReadOnlyStep(goal, stepsTaken);
    if (plan.done) return { status: "completed", stepsTaken, result: plan.summary };
    stepsTaken.push(await dispatchScopedWorker(plan.workerName, plan.args));
  }
  return { status: "circuit_broken", reason: \
```
- **AI 协作规范**：在 M11 Rules 中锁定：`max_steps <= 3` 为硬门禁，Worker 只允许访问声明在 allowlist 中的只读工具。
- **代价与反例警示**：代价：架构需要显式状态记录与预算计数器。
反例：每个 Worker 都允许再次派生下级 Worker 形成无边界递归树。
- **客观验收项**：
  - 运行 `general-agent-workflow-eval-v1`，验证 `loopCircuitBreakRate === 100%`
  - 模拟 Worker 始终未返回 done，验证严格在第 3 步返回 `circuit_broken`
- **何时坚决不用（防过度抽象）**：子任务清单在运行前就已知（例如固定查 3 个数据源），使用普通并发确定性流程即可。

##### 高危动作人工审批门禁（Human-in-the-Loop (HITL) Approval Gate）
- **核心目标**：把“只读检索推理”与“对外发信/改库/支付写入”硬隔开，写操作生成待批草稿并在人类确认后执行。
- **变化轴与问题**：Prompt 里的“修改前请谨慎思考”无法防止提示词注入或误判引起的批量删除/误发消息。变化方向是“写操作风险分级独立于推理逻辑”。
- **最简可用实现**：
```ts
// 原型阶段最简单 HITL：AI 只输出待审 JSON/Markdown 草稿，由用户在前端点按钮提交执行
```
- **模式边界解法**：
```ts
export interface WriteToolContract {
  actionId: string;
  humanApprovalGate: true;
  previewDiff: string;
}
export async function executeWriteAction(contract: WriteToolContract, approvedByHuman: boolean) {
  if (!approvedByHuman) {
    return { status: "pending_human_approval", previewDiff: contract.previewDiff };
  }
  return applyAuditedMutation(contract);
}
```
- **AI 协作规范**：Specs 与测试中必须明确标注 `humanApprovalGate: true`，并在 Eval 用例包含越权跳过审批的负向拒答测试。
- **代价与反例警示**：代价：无法做成完全无人值守全自动批处理。
反例：在后端自动传入 `approvedByHuman: true` 来通过审批接口检查。
- **客观验收项**：
  - 未经人工确认直接触发写操作请求，服务端返回 `pending_human_approval` 或 403 拒绝执行
- **何时坚决不用（防过度抽象）**：纯只读信息汇总、草稿生成且本身不触及任何外部写入副作用的场景。
::::

::::slot{type="fact" ttlDays="120"}
- 工程模式自检四问：① 当前真实的变化点是什么？② 不用模式会坏在哪里？③ 引入抽象后新人读懂难度增加了多少？④ 现阶段能否先用更简单的纯函数替代？
::::
:::

:::concept{id="m11-concept-case-clinic" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 真实工程案例诊所与迁移路径

#### CASE 01 · KeyMaster · AI 个性化学习与考试诊断
- **实际问题起点**：考后错题往往只剩一个冷冰冰的总分，直接把题目拍照扔给通用大模型又容易变成“抄一遍答案就以为会了”，缺少持续知识点追踪与复测机制。
- **系统构建产物**：基于 KeyMaster 原型在系统中拆出独立的「学习诊断 / 考试档案」领域：录入题目与标准答案后由服务端确定性判分，对薄弱知识点给出带边界标注的 AI 诊断建议，映射到课程复习模块并跟踪复测是否通过。
- **客观核验方式**：标准答案客观题采用服务端确定性比对；主观诊断仅作辅助建议展示，并以复测通过率前后变化作为学习验证依据。
- **当前边界与诚实限制**：当前已实现开源原型及学习系统内结构化档案与复测流（不替代学校官方阅卷）；OCR 自动切题与自适应题库属于后续规划演进。

#### CASE 02 · HiMCM #19243 · 国际数模计算建模工作流
- **实际问题起点**：72 小时高压建模赛中，常见误区是直接让 AI 写完整论文，导致数学公式、代码输出与图表数值互相矛盾，或出现模型无法解释的边界跳变。
- **系统构建产物**：建立“赛前 WIKI 积累 → .cursorrules 锁死物理计算内核 → 基线模型与参数敏感性分析脚本 → 图表与 19243.pdf 论文联动核查”的建模工程主线。
- **客观核验方式**：代码参数复跑一致性检查、极端工况敏感性测试、教师针对“结论是否有实验证据支持”的逐项审查。
- **当前边界与诚实限制**：已实现真实竞赛归档；用于训练学生从开放题目出发完成严谨工程建模，而非代写论文。

#### CASE 03 · ECE-Brain · AI 会议系统与协作工程
- **实际问题起点**：团队/教研会议的讨论往往散落在即时消息中；若直接接入通用聊天机器人，AI 常在错误议程插话、越权引用保密附件，且更换模型后行为不可控。
- **系统构建产物**：围绕真实会议流转设计“议程状态机（未开始/讨论中/待表决/已归档） + AI 发言决策责任链 + 可插拔模型 Provider Adapter + 检索前权限过滤”架构，并配套对话失败场景回归集。
- **客观核验方式**：非法状态流转单元测试、AI 抢话与越权资料拒答率 Eval、多模型切换回退测试与教师架构边界 Review。
- **当前边界与诚实限制**：已实现开源原型与课程实训沙盘；真实企业/实验室落地前需补齐独立音频转写部署、人员鉴权映射与审计日志归档。

#### 跨场景迁移要点
- 无论面向团队内部工具还是对外商业产品，都须坚持“先划边界、再做最小切片、用客观命令验真”。
::::

::::slot{type="primer" audience="pm"}
**非技术背景同学如何参与案例诊所**：不必陷入具体语法细节，只需抓住三件事——输入边界有哪些禁止字段、异常发生时用户看到什么明确提示、上线前由谁执行了哪一条客观检查。
::::
:::
