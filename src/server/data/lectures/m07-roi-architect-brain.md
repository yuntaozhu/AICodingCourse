---
moduleId: m7
moduleCode: M7
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "beyond-vibe-coding"
    pages: [104, 118]
  - bookId: "designing-ml-systems"
    pages: [215, 228]
  - bookId: "ai-powered-bi"
    pages: [42, 55]
title: "ROI 度量、推理服务经济学与架构大脑：用真实指标破除代码行数幻觉"
estimatedReadingMinutes: 18
estimatedTeachingMinutes: 60
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - reverse_teaching
sandboxIds: ["efficiency-assessment", "velocity-heatmap"]
slideDeckRef: "Module7"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m7-loc-vanity-hook"
    slideLabel: "按代码行数发奖金的返工灾难"
  - sectionId: "sec-2-principle"
    slideId: "m7-true-metrics-adr"
    slideLabel: "METR 幻觉差、DORA J 曲线与推理经济学"
  - sectionId: "sec-3-contract"
    slideId: "m7-decouple-adr-diff"
    slideLabel: "Strategy 解耦、大小模型路由与 ADR"
  - sectionId: "sec-4-lab"
    slideId: "m7-heatmap-and-flow"
    slideLabel: "KV Routing 经济学与耦合度热图"
  - sectionId: "sec-5-reverse"
    slideId: "m7-roi-audit-reverse"
    slideLabel: "14 天架构治债与 ROI 处方"
---

## 1. 先验撞击：人均每日多写 3 倍代码，为什么版本发布反而慢了？ {#sec-1-hook}

:::hook{id="m7-hook-loc-vanity" slideId="m7-loc-vanity-hook" kind="prediction"}
### 先猜后看：虚荣指标引发的代码膨胀
一家研发团队引入 AI 编程工具后，把“人均每日提交代码行数（LOC）与自动补全采纳率”写入季度考核。三个月后，**企业知识与工单协同工作台** 的代码库体积膨胀了 4 倍，AI 复制出了 5 份相似的鉴权与限流片段，且全部调用最贵的旗舰模型接口；最终新功能上线周期拖慢了一半，部署返工率飙升到 45%。

用下列哪一组指标代替“代码行数”才真正衡量工程提效？
- A. 单日对话轮数与提示词字数
- B. 发现缺陷平均耗时（MTTV）、部署返工率（Rework Rate）、首次验证通过率与单位任务推理成本
- C. 仓库里 `.ts` 文件的总数
:::

:::answer{for="m7-hook-loc-vanity" correctOption="B"}
在 AI 时代生成代码近乎零边际成本，把“写了多少行”当 KPI 只会奖励重复复制和臃肿膨胀。衡量 ROI 必须看缺陷发现耗时（MTTV）、部署返工率、首次门禁通过率以及单位任务模型调用成本。
:::

## 2. 真实度量四柱、推理经济学与架构解耦 {#sec-2-principle}

:::concept{id="m7-concept-roi-brain" slideId="m7-true-metrics-adr" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
引入 AI 编程后，团队效率往往先经历一段下滑再回升（**DORA 生产力 J 曲线**）：如果只加速了代码生成，没有同步升级测试门禁、模块解耦和代码评审纪律，增加的代码量就会直接转化为维护债务。

架构师在后台除了盯研发效率，还要管好**推理服务成本账**：并非所有请求都要打到昂贵的大模型，简单分类、格式清洗与已知模板校验交给小模型或本地确定性规则，复杂架构规划与边界推断再调用旗舰模型，配合固定前缀的 KV Cache 命中率控制，能压低一半以上 Token 账单。
::::

::::slot{type="fact" ttlDays="90" bookIds="beyond-vibe-coding,designing-ml-systems,ai-powered-bi"}
- **真实 ROI 四项核心指标**：MTTV（发现问题平均时长）、Deployment Rework Rate（变更上线后因故障返工比例）、First-Pass Verification Rate（首轮过静态与单测率）、人工评审时长。
- **推理经济学三要素（源自 `rohitg00 Phase 17`）**：KV Cache 前缀复用降成本、Continuous Batching 提升并发吞吐、以及按任务复杂度分层路由（Model Routing）控制 TTFT/TPOT 延迟。
- **原典溯源**：`[designing-ml-systems P.215–228]` 对线上漂移监控、持续评估以及技术指标贴合业务 ROI 的方法论；`[ai-powered-bi P.42–55]` 对看板决策指标的选择。
::::

::::slot{type="primer" audience="all"}
**Brownfield 老仓改造第三斧（限制变更半径）**：遇到一改就崩三处的紧耦合模块，先抽出清晰的 Strategy / Adapter 接口层并写一份 10 行的架构决策记录（ADR），把 AI 的后续修改锁在单个适配文件里。
::::

::::slot{type="extension" audience="indie-dev"}
**独立开发者的跨项目复利**：把每次踩坑提炼成通用校验工具、`.mdc` 规则与可复用路由模板，而不是在每个新项目里重新花两周踩同一批坑。
::::
:::

:::sandbox{id="m7-sandbox-kv-roi" engine="deterministic" sandboxId="efficiency-assessment" widgetId="kv-routing-economics" slideId="m7-heatmap-and-flow"}
使用 **KV Cache & Model Routing 经济计算器** 模拟全走旗舰模型与分层路由（75% 常规路由小模型 + 65% KV Cache 前缀命中）的月度成本与首字延迟差异，并配合 Lab 09 / Lab 15 评估团队习惯与速度热力图。
:::

## 3. 解耦策略与大小模型路由 Diff {#sec-3-contract}

:::scrollycode{id="m7-scrolly-routing" slideId="m7-decouple-adr-diff" exportableRuleSlug="m7-model-routing-adr"}
### 从散落重复逻辑到接口解耦 + 大小模型路由门控

::::step{id="step-coupled" file="before.ts" lines="1-6"}
旧代码在三个路由里各复制了一遍模型调用，既无法复用前缀缓存，也把轻量标签分类全打给了高成本旗舰模型。
::::

::::step{id="step-routed" file="after.ts" lines="6-18"}
新版收敛单一策略适配器（ADR 约束），简单分类与摘要走低成本模型，复杂架构推理走旗舰模型，变更只影响单处实现。
::::

```ts twoslash file=before.ts
export async function handleTicketClassificationCoupled(text: string) {
  // ❌ 每条工单都全量调用旗舰推理模型且散落多处复制
  return { model: "frontier-heavy-reasoning", estimatedCostCents: 12, text };
}
```

```ts twoslash file=after.ts
export type ModelTier = "fast-mini" | "frontier-reasoning";

export interface RoutingDecision {
  tier: ModelTier;
  useCachedSystemPrefix: boolean;
  reason: string;
}

export function routeTicketTask(taskKind: "tag_classify" | "spec_architecture_audit", tokenEstimate: number): RoutingDecision {
  if (taskKind === "tag_classify" && tokenEstimate < 2000) {
    return { tier: "fast-mini", useCachedSystemPrefix: true, reason: "Low-complexity tagging routed to fast tier" };
  }
  return { tier: "frontier-reasoning", useCachedSystemPrefix: true, reason: "Complex boundary audit requires reasoning tier" };
}
```
:::

## 4. 反例剖析与治债路线重排 {#sec-4-lab}

:::misconception{id="m7-misc-loc-kpi" severity="high" mcpGuardrail="禁用代码行数与补全采纳率作为工程绩效指标；新增多处相似 AI 逻辑前必须抽象单一接口并配置任务级模型路由" antiPattern="禁止复制粘贴相同业务逻辑到多个文件，禁止全部简单文本处理无脑绑定最贵推理模型"}
**虚荣指标驱动的拷贝膨胀**：AI 每次复制粘贴 80 行代码只需要 2 秒，如果绩效鼓励代码量，团队会迅速失去整理与删减冗余代码的动力。

```ts twoslash file=misconception.ts
// @errors: 2322
type ValidEngineeringKpi = "MTTV" | "REWORK_RATE" | "FIRST_PASS_RATE";
const vanityKpi: ValidEngineeringKpi = "DAILY_LINES_OF_CODE";
void vanityKpi;
```
:::

:::parsons{id="m7-parsons-roi" title="按架构治债与 ROI 优化顺序排列以下动作（含 2 个干扰项）"}
1. `建立 MTTV、部署返工率与人工审阅耗时三项基线指标`
2. `利用耦合度热图识别一改就崩三处的高返工核心文件`
3. `抽离单一 Adapter 接口边界并补充简短 ADR 决策说明`
4. `按任务复杂度配置大小模型路由与稳定前缀 KV Cache 复用`
#distractor `把“人均每日提交代码行数增长 200%”设为研发考核红线`
#distractor `关闭所有静态检查以追求短期表面吞吐量`
:::

## 5. 反教 AI 与教师演示台本 {#sec-5-reverse}

:::reverse-teach{id="m7-rt-roi-audit" slideId="m7-roi-audit-reverse" mode="trace-autopsy" audience="all"}
**故障尸检（ROI 诊断）**：下面是一支团队上线 AI 工具 60 天后的真实指标快照，请给出 14 天内最先落地的两项治理处方：
```json
{"step":1,"metric":"daily_loc_per_dev","before":180,"after":620}
{"step":2,"metric":"deployment_rework_rate","before":"11%","after":"44%"}
{"step":3,"metric":"avg_pr_review_minutes","before":14,"after":52,"llm_cost_monthly_usd":4800}
```
:::

:::teacher{id="m7-teacher-script" duration="60m" only="instructor"}
### 教师演示：向管理层讲清真实 ROI 账本
1. **Step 1（0–15m）**：展示 LOC 涨 3.4 倍但返工率升到 44% 的真实反差，点透“生成变快、验收变慢”的结构瓶颈。
2. **Step 2（15–30m）**：打开 KV Routing 经济学微件现场调节缓存命中率与大小模型比例，演示如何把月度成本压回合理区间。
3. **Step 3（30–45m）**：示范如何用 1 页数据对照图替代空泛口号，与技术负责人协商确认 14 天治债试点目标。
:::
