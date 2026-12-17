---
moduleId: m5
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m5-concept-design-patterns" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

#### 试点主题：M5 / M8 · DoD 自愈与长程 Harness 模式试点
- **决策核心问题**：如何用显式状态机、幂等与有限重试熔断、以及检查点交接模式，让 AI 既能稳定推进长任务，又不会偷偷删测试或无限空转？

##### 显式状态机（Explicit State Machine）
- **核心目标**：把隐式布尔标志位组合收口为有限合法状态迁移表，防止状态覆盖与越级放行。
- **变化轴与问题**：当任务同时用 `isRunning`、`isRetrying`、`hasError`、`isDone` 四个布尔变量表达进度时，极易出现“既报错又标记已完成”的非法态。变化方向是“业务生命周期阶段需要受控流转与审计”。
- **最简可用实现**：
```ts
// 若只有极简 2 态（未开始 / 已完成），单个 boolean 足够，勿套状态机框架
```
- **模式边界解法**：
```ts
type TaskStatus = "pending" | "verifying" | "escalated_to_human" | "passed";
const ALLOWED_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  pending: ["verifying"],
  verifying: ["passed", "escalated_to_human"],
  escalated_to_human: ["verifying"], // 人工修正 Spec 后方可重跑
  passed: [], // 终态锁定
};
export function transitionTask(from: TaskStatus, to: TaskStatus): TaskStatus {
  if (!ALLOWED_TRANSITIONS[from].includes(to)) {
    throw new Error(\
```
- **AI 协作规范**：把合法状态枚举和迁移表写进 Spec。要求 AI 为每条非法迁移路径补 1 条抛出异常的单测。
- **代价与反例警示**：代价：每次状态新增都需显式更新迁移对照表。
反例：为只有两步的本地工具引入重型 XState 图形工作流引擎与持久化状态机总线。
- **客观验收项**：
  - 尝试从未验证态直接跃迁到 `passed`，确认抛出非法迁移错误
  - 核对状态表无任何未定义组合分支
- **何时坚决不用（防过度抽象）**：只有简单线性两态开关（开/关）且无回退、无审批门槛的局部 UI 控件。

##### 幂等与有限重试 + 熔断（Idempotency, Bounded Retry & Circuit Breaker）
- **核心目标**：限定自愈循环最大次数（<= 3）并在连续同错或企图改弱测试时强制熔断交由人工接管。
- **变化轴与问题**：无上限的“报错 -> 再改一遍”Agent 自愈会在 3 轮后开始删断言、`@ts-ignore` 或重复写脏数据。变化方向是“故障重试次数、失败类型与幂等执行结果必须有硬上限”。
- **最简可用实现**：
```ts
// 对纯只读幂等检查，简单 for 循环重试 2 次并附带退出条件即可
```
- **模式边界解法**：
```ts
export async function runBoundedHealing(maxAttempts = 3) {
  let lastErrorSignature = "";
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (await hasUnauthorizedTestDiff()) {
      return { status: "circuit_broken", reason: "禁止修改锁定测试断言（Reward Hacking）" };
    }
    const result = await executeVerification();
    if (result.exitCode === 0) return { status: "passed", attempts: attempt };
    if (result.signature === lastErrorSignature) {
      return { status: "circuit_broken", reason: "连续相同失败，触发早停并移交人工定位" };
    }
    lastErrorSignature = result.signature;
    await applyScopedSourceFix(result.failureSummary, { idempotencyKey: \
```
- **AI 协作规范**：在 `.cursorrules` 明确写入：修复源码时禁止改动 `tests/**` 预期断言。同一报错签名连续出现 2 次立刻停止并输出诊断摘要。
- **代价与反例警示**：代价：遇到需 4 次微调的简单样式报错也会暂停提示人类，需要人为按一次确认继续。
反例：把 `maxAttempts` 设成 25，或遇到测试报错时自动放宽断言阈值以求跳出循环。
- **客观验收项**：
  - 故意制造不可通过的测试断言，验证循环严格在第 2~3 次终止并返回 `circuit_broken`
  - 故意在补丁中混入 `test.skip`，验证守卫门禁立刻拦截
- **何时坚决不用（防过度抽象）**：单次手动运行且由人逐行审查点击确认的小步调试，不需要自动重试脚本外壳。

##### 检查点交接与事件解耦（Checkpoint Handoff & Observer / Pub-Sub）
- **核心目标**：用外部状态文件（feature_list.json + ACC 交接卡）保持跨会话连续性，并用事件订阅解耦日志/审计副作用。
- **变化轴与问题**：长会话超过 20 轮必发生上下文漂移。同时，主流程函数里硬编码堆砌通知、审计与缓存刷新会造成多 Worktree 文件写冲突。变化方向是“主流程状态锚点持久化 + 旁路副作用按事件订阅”。
- **最简可用实现**：
```ts
// 若只有一个后置动作（例如仅记录 1 行日志），直接调用函数比 Pub-Sub 更清晰透明
```
- **模式边界解法**：
```ts
// 1. 检查点交接契约 (feature_list.json + ACC_HANDOFF.md)
//    只保存：当前切片目标、锁定契约、目录写白名单、最新验收退出码与下一步指令
// 2. 轻量事件解耦 (仅当存在审计/通知/指标等多方订阅且各自属不同目录时)
domainEvents.on("slice.verified", recordAuditTrail);
domainEvents.on("slice.verified", appendHandoffCheckpoint);
```
- **AI 协作规范**：阶段结束强制生成 <= 15 行的 ACC 检查点交接卡并重开纯净新会话。多 Agent 并发时用 Git Worktree 分目录所有权。
- **代价与反例警示**：代价：事件调用路径不如直接函数调用直观，排错时需要追踪订阅者列表。
反例：为只有 1 个调用方的简单表单提交搭一套全局 async EventBus，导致调用栈断裂难以调试。
- **客观验收项**：
  - 关闭原会话仅凭 ACC 交接卡与 `feature_list.json` 启动新会话，核对未丢失禁改目录约束
  - 确认主流程不因审计日志等旁路订阅细节改动而频繁修改核心路由文件
- **何时坚决不用（防过度抽象）**：单会话 5 轮内能收尾的小修改，或只有单一同步副作用的函数，严禁为“显得解耦”强上 Pub-Sub 总线。
::::

::::slot{type="fact" ttlDays="120"}
- 工程模式自检四问：① 当前真实的变化点是什么？② 不用模式会坏在哪里？③ 引入抽象后新人读懂难度增加了多少？④ 现阶段能否先用更简单的纯函数替代？
::::
:::

:::concept{id="m5-concept-case-clinic" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 真实工程案例诊所与迁移路径

#### CASE 01 · KeyMaster · AI 个性化学习与考试诊断
- **实际问题起点**：考后错题往往只剩一个冷冰冰的总分，直接把题目拍照扔给通用大模型又容易变成“抄一遍答案就以为会了”，缺少持续知识点追踪与复测机制。
- **系统构建产物**：基于 KeyMaster 原型在系统中拆出独立的「学习诊断 / 考试档案」领域：录入题目与标准答案后由服务端确定性判分，对薄弱知识点给出带边界标注的 AI 诊断建议，映射到课程复习模块并跟踪复测是否通过。
- **客观核验方式**：标准答案客观题采用服务端确定性比对。主观诊断仅作辅助建议展示，并以复测通过率前后变化作为学习验证依据。
- **当前边界与诚实限制**：当前已实现开源原型及学习系统内结构化档案与复测流（不替代学校官方阅卷）。OCR 自动切题与自适应题库属于后续规划演进。

#### CASE 02 · HiMCM #19243 · 国际数模计算建模工作流
- **实际问题起点**：72 小时高压建模赛中，常见误区是直接让 AI 写完整论文，导致数学公式、代码输出与图表数值互相矛盾，或出现模型无法解释的边界跳变。
- **系统构建产物**：建立“赛前 WIKI 积累 → .cursorrules 锁死物理计算内核 → 基线模型与参数敏感性分析脚本 → 图表与 19243.pdf 论文联动核查”的建模工程主线。
- **客观核验方式**：代码参数复跑一致性检查、极端工况敏感性测试、教师针对“结论是否有实验证据支持”的逐项审查。
- **当前边界与诚实限制**：已实现真实竞赛归档。用于训练学生从开放题目出发完成严谨工程建模，而非代写论文。

#### CASE 05 · AI Novel Studio · 本地优先长篇创作工作台
- **实际问题起点**：长篇小说设定动辄数十万字，AI 直接续写会不断改崩早期人物设定，且一次性改代码容易覆盖原有草稿。
- **系统构建产物**：把“基础保存 → 三层大纲 → 人物记忆库 → 续写引擎”拆成独立模块逐块锁死，并将“作者正式设定”与“AI 草稿建议”强隔离。
- **客观核验方式**：自动化测试套件全通过 + 创作者手动验证章节回滚与数据不丢失。
- **当前边界与诚实限制**：已实现个人创作者真实项目归档。适用于展示非技术学习者如何驾驭 AI 工程化开发。

#### 跨场景迁移要点
- 无论面向团队内部工具还是对外商业产品，都须坚持“先划边界、再做最小切片、用客观命令验真”。
::::

::::slot{type="primer" audience="pm"}
**非技术背景同学如何参与案例诊所**：不必陷入具体语法细节，只需抓住三件事——输入边界有哪些禁止字段、异常发生时用户看到什么明确提示、上线前由谁执行了哪一条客观检查。
::::
:::

:::concept{id="m5-concept-ce-dyno" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### Coding Everything · 双半区测功机（CE_THICKEN）

tests 只读；2–3 轮熔断；新旧模型同题回归。外脑：`kb-m5-dod-anti-cheat.md` · `_source-kb/m5/links.md`
::::
:::
