---
moduleId: m7
chapterTitle: "01 · 主线仓库演化与代码对照"
---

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

:::concept{id="m7-concept-arch-mechanics" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 架构大脑的算账方式：四项真 ROI 指标 + 推理经济学 + Brownfield 收敛

彻底淘汰“人均每日代码行数（LOC）”和“Tab 补全采纳率”等虚荣指标，改用以下四项实证维度衡量研发效能：

| 度量指标 | 测量含义 | 反拟合价值 |
| :--- | :--- | :--- |
| **MTTV** | 从需求进入开发到通过真实校验的时间（含返工定位） | 暴露出“30 秒写完但调了 3 小时”的虚假提速 |
| **Deployment Rework Rate** | 上线后因缺陷引发回滚、热修补丁的占比 | 直接对应 DORA 研究的稳定性红线 |
| **人工审阅净时长** | 团队为理解并核对 AI 大段 PR 花费的真实小时数 | 防止审阅堵死研发流水线 |
| **单位任务 Token 成本** | 前缀缓存命中率与大小模型分层后的单次成功交付成本 | 避免用顶级推理模型去跑机械正则分类 |

#### Brownfield 第三斧：画清模块边界与收缩修改半径
当 AI 重复复制黏贴 5 份相似业务逻辑时，立刻用 **Strategy / Adapter 模式**收拢变化点，并写下一份 8 行 ADR 记录为什么今天在这里切分接口。
::::

::::slot{type="fact" ttlDays="90"}
- KV Cache 前缀复用要求提示词的稳定部分（系统规则、工具 Schema、公共文档摘要）放在请求最前方，动态用户输入与时间戳放在最后，才能把长前缀成本压低数倍。
::::
:::

:::scrollycode{id="m7-scrolly-prefix-cache" title="扩展对照：破坏 KV Cache 的动态前置提示 vs 稳定前缀结构"}
::::step{id="step-bust-cache" file="prompt-before.ts" lines="1-5"}
把当前毫秒级时间戳和随机 requestId 放在系统提示最开头，导致每次请求前缀全部失效重新计算。
::::
::::step{id="step-keep-cache" file="prompt-after.ts" lines="1-8"}
稳定规则与工具列表置于头部固定，动态上下文与请求序号置于尾部，显著降低 TTFT 与成本。
::::
```ts twoslash file=prompt-before.ts
// ❌ 动态时间戳破坏前缀缓存命中
export function buildPromptBad(rules: string, reqId: string, question: string): string {
  return `req=${reqId} time=${Date.now()}\n${rules}\nQ: ${question}`;
}
```
```ts twoslash file=prompt-after.ts
// ✅ 稳定规则前置保留前缀缓存，动态查询后置
export function buildPromptCacheFriendly(rules: string, reqId: string, question: string): string {
  return `${rules}\n---\nreq=${reqId}\nQ: ${question}`;
}
```
:::
