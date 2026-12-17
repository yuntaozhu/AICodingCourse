---
moduleId: m1
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m1-concept-design-patterns" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

#### 契约先于实现与依赖注入边界（Contract-First & Thin Boundary）
- **核心目标**：在写第一行路由逻辑前先冻结输入输出类型与禁改清单，避免业务与驱动紧耦合。
- **变化轴与问题**：直接让 AI 自由写实现时，业务规则、数据库调用和鉴权往往揉在一个函数里，既难测试又难限制修改半径。
- **最简可用实现**：
```ts
// 最小可行契约：单文件先锁定入参结构与状态码集合
export interface FeedbackInput { message: string }
export async function submit(input: FeedbackInput): Promise<{ status: 201 | 400 }> {
  return input.message.trim().length < 10 ? { status: 400 } : { status: 201 };
}
```
- **模式边界解法**：
```ts
// 边界契约：核心校验纯函数与外部持久化回调分离，方便单测与白名单保护
export interface ValidFeedback { message: string }
export async function submitFeedback(
  raw: unknown,
  persist: (v: ValidFeedback) => Promise<string>
): Promise<{ status: 201 | 400; id?: string }> {
  const msg = typeof (raw as { message?: unknown })?.message === 'string'
    ? (raw as { message: string }).message.trim() : '';
  if (msg.length < 10) return { status: 400 };
  return { status: 201, id: await persist({ message: msg }) };
}
```
- **AI 协作规范**：Plan Mode 先审阅受影响文件不超过 3 个，显式禁止改动 auth.ts 与 package.json。
- **代价与反例警示**：需要多写 6 行类型定义，但换取了 0 外部依赖就能验证所有异常输入边界。
- **客观验收项**：
  - git diff --stat 仅包含批准白名单文件
  - npx tsc --noEmit 退出码为 0
  - 传入 <10 字输入固定返回 400
- **何时坚决不用（防过度抽象）**：一次性 15 行内本地文本清洗脚本无需强拆持久层回调。
::::

::::slot{type="fact" ttlDays="120"}
- 工程模式自检四问：① 当前真实的变化点是什么？② 不用模式会坏在哪里？③ 引入抽象后新人读懂难度增加了多少？④ 现阶段能否先用更简单的纯函数替代？
::::
:::

:::concept{id="m1-concept-case-clinic" requiresPriorHookId="m1-hook-feedback-crash"}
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

:::concept{id="m1-concept-ce-guards" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### Coding Everything · Guardrails 后人拍板（CE_THICKEN）

不可执行 DoD（「功能正常」）一律打回。人勾选 Guardrails 后再跳 Lab。外脑：`PLAN_SPEC_TEMPLATE.md` · `_source-kb/m1/links.md`
::::
:::
