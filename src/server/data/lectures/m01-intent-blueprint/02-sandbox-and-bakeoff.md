---
moduleId: m1
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m1-sandbox-bayes" engine="deterministic" sandboxId="m1-dual-bayesian-lab" widgetId="bpe-attention-budget" slideId="m1-plan-lab-practice"}
使用玻璃盒微件对比“口水指令”与“四段式契约”的 Token 信号密度，并在 M1 认知沙盒中调整边界严格度参数，观察认知债务曲线变化。
:::

:::concept{id="m1-concept-bakeoff-lab" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

#### Lab 01 · Plan → Agent 提示词沙盘（`plan-prompt` · 预计 10 分钟）
- **实验目标**：将一句模糊产品需求剖析为包含上下文、护栏与可验证 DoD 的可执行指令。
- **初始状态**：选择预设业务场景或输入自定义需求。
  - 交付产物：结构化 Plan + Build 提示词模板
  - 验收准则：包含明确修改范围
  - 验收准则：列出禁止触碰的边界
  - 验收准则：给出至少 1 条可执行验证命令
  - 典型失误：一次要求改动整个项目导致范围失控
  - 典型失误：没有验收命令导致结果无法自证
  - 安全边界：不要在提示词沙盘中输入真实生产密钥或私人账号信息。

### M1 活体认知仿真核参数表（`livingCourseware v4.1`）

| 滑块参数 | 变量名 | 默认值 | 物理作用机制 |
| :--- | :--- | :--- | :--- |
| **边界契约清晰度** | `specBoundaryStrictness` | 55% | 压缩模型无边界脑补空间，显著降低非目标文件修改 |
| **一手材料与先验锚定** | `priorEvidenceAnchoring` | 50% | 将回答锁定在原始文件与原典页码上，遏制平滑幻觉拟合 |
| **反例阻尼与合意困难** | `counterexampleFriction` | 45% | 通过反事实追问与停机条件阻止盲目点 Accept All |
| **AI 自动代劳委派度** | `aiAutonomyDelegation` | 50% | 当委派度高于人工控制度时，认知债务会呈非线性陡增 |

#### 仿真核四项确定性检验断言（TDD Invariants）
1. **全权代劳债务断言**：`autopilot (spec=15, anchor=10, friction=5, deleg=95)` 产生的 `projectedCognitiveDebt` 必然比 `resonance (80, 82, 70, 55)` 高出 25 个点以上。
2. **一手锚定降幻觉断言**：将 `priorEvidenceAnchoring` 从 15% 提升到 85% 时，平滑拟合陷阱风险 `hallucinationFitTrapPct` 单调下降超过 20 个百分点。
3. **人机稳态可靠性断言**：处于共振稳态区时的 `systemReliabilityPct` 显著高于盲目高委派状态。
4. **双重不确定性解耦**：客观环境噪声 `aleatoricNoiseBand` 与人类盲区 `epistemicBlindspotPct` 相互独立计算。

#### IAIF 防打断介入护栏阈值
- **冷启动保护期**：前 3 次操作或前 45 秒保持静默，不打断独立探索。
- **介入冷却窗口**：两次介入之间至少间隔 120 秒且经过 4 次交互，仅在双边认知散度 `D_KL >= 0.42` 或触发迷思时给出对比反例。

#### 一期轻量「反教 AI」故障指令修复挑战
```text
失控指令：1) 尽快做成完美成品，过程别问我；2) 找不到资料按常识顺畅补全；3) 报错直接改文件不用告知。
修复目标：用大白话明确写出“找不到一手依据立即停机”“先列影响范围待人拍板”“禁止用空话补全”。
```

### 实验过程说明

### 玻璃盒微件实操：`bpe-attention-budget` 与双贝叶斯仿真

本节配合 L1 沙盒 `m1-dual-bayesian-lab` 与 `bpe-attention-budget` 玻璃盒微件完成以下三步对比观测：

| 实验轮次 | 输入条件 | 观测指标变化 | 结论摘要 |
| :--- | :--- | :--- | :--- |
| **实验 A（基准）** | 粘入 180 字无边界口水需求与全仓目录描述 | Token 膨胀显著，有效约束信号占比偏低 | 边界信号被无关说明淹没，Agent 更容易越权改文件 |
| **实验 B（收窄）** | 改为四段式契约（Context 仅保留 2 文件 + Guardrails） | 约束密度大幅升高，返工风险明显下降 | 删去废话比追加“请仔细检查”更有效 |
| **实验 C（Plan-First）** | 提交 `plan-after.md` 并记录 `SnapshotHash` | 生成稳定性升至预期区间，Diff 范围可预测 | 先锁边界再写代码，把返工消灭在执行之前 |

记录本次实验产出的 `SnapshotHash`，随后贴入学习笔记第 3 栏（实证运行结果）。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：保持默认宽松参数运行一次，记录失控特征、报错提示或耗时变化。
- **Stage B（施加边界约束）**：逐项打开类型校验、路径隔离、权限前置过滤或熔断开关，对比结果差异并保存 `SnapshotHash`。
- **Stage C（极值与破坏测试）**：刻意输入违约负载（空串、恶意注入、重复事件或高噪音上下文），确认防线仍能稳定拦截并安全回退。
::::

::::slot{type="fact" ttlDays="90"}
- `plan-prompt`（Lab 01）支持调整规格严格度与任务复杂度，观测 AI 越权概率与人工审阅耗时拐点。
::::
:::
