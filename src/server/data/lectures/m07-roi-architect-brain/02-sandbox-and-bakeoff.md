---
moduleId: m7
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m7-sandbox-kv-roi" engine="deterministic" sandboxId="efficiency-assessment" widgetId="kv-routing-economics" slideId="m7-heatmap-and-flow"}
使用 **KV Cache & Model Routing 经济计算器** 模拟全走旗舰模型与分层路由（75% 常规路由小模型 + 65% KV Cache 前缀命中）的月度成本与首字延迟差异，并配合 Lab 09 / Lab 15 评估团队习惯与速度热力图。
:::

:::concept{id="m7-concept-bakeoff-lab" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

#### Lab 09 · AI 编码效能自测（`efficiency-assessment` · 预计 8 分钟）
- **实验目标**：依据工程习惯维度评估当前 AI 协作成熟度与主要风险点。
- **初始状态**：交互式 7 维度自测问卷。
  - 交付产物：当前效能雷达画像与短板改进项
  - 验收准则：识别出至少 1 项需优先补齐的验证或规则习惯
  - 典型失误：把自测分数当成绝对行业标准
  - 安全边界：自测结果仅用于个人/团队对照反思，数据留在浏览器本地。

#### Lab 15 · Developer Velocity 热力图（`velocity-heatmap` · 预计 10 分钟）
- **实验目标**：在模块×阶段对照表中定位哪类任务最受益于 AI 提效、哪类任务最易引入返工。
- **初始状态**：交互式 D3 热力分布图。
  - 交付产物：针对高返工象限的流程改进假设
  - 验收准则：识别需要加强人工设计审查的高复杂度模块
  - 典型失误：将高产出假象等同于业务有效交付
  - 安全边界：用于教学认知校准，不可替代真实工程度量系统。

### KV Routing 推理经济学算账公式（`kv-routing-economics`）

- **前缀缓存收益**：将静态 `AGENTS.md` 与固定工具 Schema 置顶、把动态时间戳与用户问题置底，可将重复请求的 Prefill 计算消耗压缩至未命中时的数分之一。
- **双层模型路由比例**：将 80% 的结构化分拣与规则预检路由至低延迟轻量模型，仅把 20% 跨模块设计审查与复杂故障分析交由高推理能力模型，可在保持质量的同时显著压低月度算力账单。

### 实验过程说明

### 玻璃盒微件实操：`kv-routing-economics` + 模块耦合热图诊断

在 `efficiency-assessment` (Lab 09)、`velocity-heatmap` (Lab 15) 与 `kv-routing-economics` 玻璃盒微件中完成以下定量算账：

| 路由策略 | 日调用量假设 | 平均首字延迟与返工风险 | 月度工程判断 |
| :--- | :--- | :--- | :--- |
| **全量直连大型推理模型** | 10 万次路由分类 + 5 千次复杂审查 | 成本极高，简单分类也等待数秒 | 预算浪费在 90% 机械任务上 |
| **80% 轻量模型路由 + 20% 推理审查 + 前缀缓存** | 同上，且固定系统规则前缀 | 总成本下降数倍，MTTV 缩短 | 算力只花在真正的歧义与复杂 Diff 决策上 |

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：保持默认宽松参数运行一次，记录失控特征、报错提示或耗时变化。
- **Stage B（施加边界约束）**：逐项打开类型校验、路径隔离、权限前置过滤或熔断开关，对比结果差异并保存 `SnapshotHash`。
- **Stage C（极值与破坏测试）**：刻意输入违约负载（空串、恶意注入、重复事件或高噪音上下文），确认防线仍能稳定拦截并安全回退。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m7-roi-baseline-template` 与 `kb-m7-deprecated-loc-metric` 是团队导入期建立真实基线的标准文档。
::::
:::
