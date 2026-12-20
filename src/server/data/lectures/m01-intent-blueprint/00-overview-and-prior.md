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
title: "30 分钟全景体验：用代码控制面驾驭强模型（含 GEO 质检与数理建模双案例）"
estimatedReadingMinutes: 60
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
    slideLabel: "蓝图沙盘与反例剖析"
  - sectionId: "sec-5-reverse"
    slideId: "m1-reverse-teach-demo"
    slideLabel: "JSONL 故障尸检与课堂验真"
---

# M1 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **①意图与权限 · ③决策与审批**。规格=方向盘；只锁边界与验收，不锁思考路径。
> - 人必须拍板：Scope / Guardrails 终裁；不可执行 DoD 一律打回；合并前人工签收 Plan
> - 可跑验真：`npx tsc --noEmit` · `npm test` · `git diff --stat`
> - 外脑写回：`PLAN_SPEC_TEMPLATE.md`、`_source-kb/m1/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m1/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m1/papers/paper-lets-verify-step-by-step.pdf` · `m1/papers/paper-codex-humaneval.pdf` · `m1/official/res-anthropic-prompt-eng.md` · `m1/official/res-cursor-docs.md`


> **模块核心问题**：如何把一句模糊需求剖析为 AI 可收敛、人类可验收的执行蓝图？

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

:::concept{id="m1-concept-bottleneck" slideId="m1-bottleneck-shift" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
AI 能在一分钟内写出前 70% 的原型代码，但往往在最后 30% 陷入“修一个界面校验、改坏两处后端接口”的拉锯战。原因不在模型不够聪明，而在于对话中没有写死**允许改动哪些文件**、**禁止修改哪些边界**以及**用什么命令验收入口**。

本课只确立一个核心转换：把程序员从“打字更快的代码搬运工”，调整为**写清边界、审查 Diff 的意图架构师**。动手修改超过两个文件前，必须先停在 Plan Mode 核定四段式契约：`Context`（最小文件范围）、`Intent`（明确目标行为）、`Guardrails`（禁改目录与依赖锁）和 `DoD`（可退出码验收命令）。
::::

::::slot{type="fact" ttlDays="180" bookIds="beyond-vibe-coding,ai-engineering-chip-huyen,paper-lets-verify-step-by-step"}
- **METR 2025 RCT**：16 位平均 5 年经验的资深开发者在 246 个真实任务中，允许 AI 后实际耗时 **+19%**，主观体感 **+20%–24%**。
- **DORA 放大器效应**：约 5,000 人研究样本显示，AI 会放大团队既有的工程纪律。若缺少静态门禁与边界约束，部署返工率明显上升。
- **原典溯源**：`[beyond-vibe-coding P.14–15]` 对“70% 困境”与退两步循环的案例分析。`[paper-lets-verify-step-by-step P.2–3]` 对过程监督优于结果监督的证明。
::::

::::slot{type="primer" audience="all"}
**AI 底层直觉速通（BPE 与概率采样）**：大模型并不理解软件系统的全局约束，它是在子词切分（BPE）后逐词计算条件概率的续写系统。`temperature` 控制采样随机度，不代表正确把握。把“别改错权限”写在口水散文里很容易被长上下文稀释，只有把约束写成路径白名单、类型校验和自动测试退出码，才能形成硬边界。
::::

::::slot{type="extension" audience="ai-coach"}
**平行案例分支（`Case 07` 壁球 AI 教练）**：生成教练点评之前，必须先用四段式契约锁死 `Context`（球场标定角点 JSON 与球拍时序特征），并在 `Guardrails` 禁止 AI 改写像素到米制的物理换算公式。
::::
:::

:::concept{id="m1-concept-human-ai-boundary" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：`M1` 是全课程的统领入口与免费体验基石。它把传统依赖个人经验的“随缘对话编程”，固定成四段式契约（Context / Intent / Guardrails / DoD）。完成本课后，才能看清 `M2` 为什么压缩上下文、`M4` 为什么用 `.mdc` 持久化规则，以及 `M9`/`M3` 如何把契约落地成全栈与支付幂等接口。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 1 份带边界条件与 DoD 验收标准的 Plan → Agent 提示词蓝图（PLAN_SPEC_TEMPLATE.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **任务表达与起点** | 由人直接拆文件与函数签名，在 IDE 内逐行打草稿。 | 人编写 Context/Intent/Guardrails/DoD 规格，AI 在秒级产出多文件候选方案。 |
| **执行与试错成本** | 写错样板代价高，往往边写边小步推演接口。 | 生成很快但更容易一次性污染 6~10 个文件，返工成本从“打字”转移到“回滚与范围清洗”。 |
| **验证方式** | 作者本人清楚自己改了哪几行，自测焦点明确。 | 必须依赖独立验证命令（tsc/test/curl）确认 AI 没有顺手改坏未提及模块。 |

- **瓶颈转移结论**：编码起草时间大幅压缩，但瓶颈转移到“需求边界是否写清”与“人类如何快速判断候选方案是否越界”。

### 人机裁决分工边界

- **人类裁决**：业务目标与本次只修改的垂直切片范围（Scope）
- **人类裁决**：严禁触碰的文件、现有公开 API 契约与安全边界
- **人类裁决**：是否放行 Plan 进入编码、以及最终是否合并 Diff
- **AI 起草**：基于已有仓库梳理受影响文件清单
- **AI 起草**：生成实现步骤草案、边界测试用例骨架与样板代码
- **人机协同节奏**：人写四段蓝图 -> AI 给方案与文件清单 -> 人删多余改动并确认契约 -> AI 编码 -> 命令验真。

**禁止外包给 AI 自主拍板的事项**：
- 核心业务优先级取舍与是否上线该功能的决策
- 不可逆的数据表删改、权限模型变更与对外兼容承诺
::::

::::slot{type="fact" ttlDays="120"}
- **主线仓库演进锚点**：`M1` 对应 `workspace-ticket-kb` V1 起步阶段。未写入 `Guardrails` 禁改目录时，Cursor Agent 平均会在 3 次连续编辑内触碰非目标鉴权或依赖文件。
- **基础原理速查**：`rohitg00 Phase 05/10` 说明大语言模型通过 BPE 子词切分与自回归概率采样生成代码，并不天然持有业务不变量。约束必须由人类写成可检查契约。
::::
:::
