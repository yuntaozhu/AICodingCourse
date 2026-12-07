---
moduleId: m10
chapterTitle: "01 · 主线仓库演化与代码对照"
---

:::scrollycode{id="m10-scrolly-visual" slideId="m10-visual-spec-diff" exportableRuleSlug="m10-anti-slop-ui"}
### 从 AI 味暗色卡到 WCAG 2.2 AA 浅色工单组件

::::step{id="step-slop" file="before.tsx" lines="1-6"}
旧代码堆砌紫蓝渐变和 `outline-none`，文本与控件缺少可访问标签与空态分支。
::::

::::step{id="step-clean" file="after.tsx" lines="6-19"}
新组件以 Props 约束区分 `loading | empty | error | ready` 四态，使用高对比浅色 Token、`tabular-nums` 排布数字与显式 `focus-visible` 焦点环。
::::

```tsx twoslash file=before.tsx
export function TicketBadgeOld({ count }: { count: number }) {
  return (
    <button className="bg-gradient-to-r from-purple-700 to-blue-600 text-zinc-400 outline-none p-3 rounded-2xl">
      Pending {count}
    </button>
  );
}
```

```tsx twoslash file=after.tsx
export interface TicketSummaryProps {
  status: "loading" | "empty" | "error" | "ready";
  count: number;
  onRetry?: () => void;
}

export function TicketSummaryCard({ status, count, onRetry }: TicketSummaryProps) {
  if (status === "loading") {
    return <div className="p-4 rounded-xl border border-slate-200 bg-white text-slate-600">正在加载工单统计...</div>;
  }
  if (status === "error") {
    return (
      <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 flex items-center justify-between">
        <span>统计加载失败</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-3 py-1 rounded-lg bg-white border border-rose-300 text-rose-800 focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            重试
          </button>
        )}
      </div>
    );
  }
  if (status === "empty") {
    return <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-700">当前暂无待处理工单。点击右上角新建。</div>;
  }
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white text-slate-900 flex items-center justify-between">
      <span className="text-xs font-medium text-slate-600">待处理工单</span>
      <span className="text-lg font-bold font-mono tabular-nums text-slate-950">{count}</span>
    </div>
  );
}
```
:::

:::concept{id="m10-concept-arch-mechanics" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 告别「AI Slop 模板味」：清透科研界面的 4 条硬规则

默认状态下大模型最喜欢生成“深色背景 + 紫蓝多点发光渐变 + 浅灰低对比小字 + 去掉 focus 框”的样板页面。这类界面在汇报 Demo 里看着炫目，在日常强光办公环境下却极难长时间阅读。

| 视觉控制维度 | 常见 AI Slop 坏习惯 | 工程级清晰约束标准 |
| :--- | :--- | :--- |
| **明暗底色与层级** | 滥用多点模糊光晕与深黑磨砂玻璃 | 清透白底 `bg-white` + 轻量灰底 `bg-slate-50` + 清晰 `border-slate-200` |
| **文字对比度** | 用 `#71717a` / `#9ca3af` 配深底或灰底 | 主标题 `text-slate-900`，说明文字不低于 `text-slate-600`（≥ 4.5:1） |
| **数值排版** | 不等宽数字导致刷新或表格纵列错位 | 所有数值、耗时与状态计数统一启用 `font-mono tabular-nums` |
| **交互完整性** | 只有成功态，缺少空态/加载态，且写 `outline-none` | 强制声明 Loading / Empty / Error 三态及 `focus-visible:ring-2` |
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m10-hypothesis-single-slice-visual` 观察显示：向 AI 局部喂入单卡片参考图与明确色值 Token，比一次性塞入整套多页全站截图的样式偏移率显著更低。
::::
:::

:::scrollycode{id="m10-scrolly-table-tokens" title="扩展对照：挤压错位数值卡片 vs tabular-nums 等宽核对一致与三态约束"}
::::step{id="step-unaligned" file="metrics-before.tsx" lines="1-5"}
默认字体渲染数字导致百分比列表左右晃动，且未区分无数据空状态。
::::
::::step{id="step-aligned" file="metrics-after.tsx" lines="1-11"}
补齐等宽数字、语义状态色与空态引导动作，避免页面在异常数据下白屏。
::::
```tsx twoslash file=metrics-before.tsx
// ❌ 缺少空状态处理与数字等宽核对
export function MetricRowBad({ label, pct }: { label: string; pct?: number }) {
  return <div style={{ color: '#9ca3af' }}>{label}: {pct}%</div>;
}
```
```tsx twoslash file=metrics-after.tsx
// ✅ 明确空状态回退、对比度 >= 4.5:1 与 tabular-nums 等宽核对
export function MetricRowGood({ label, pct }: { label: string; pct: number | null }) {
  if (pct === null) {
    return <div className="text-xs text-slate-600">{label}：暂无评测样本</div>;
  }
  return (
    <div className="flex items-center justify-between text-xs text-slate-900">
      <span>{label}</span>
      <span className="font-mono tabular-nums font-semibold">{pct.toFixed(1)}%</span>
    </div>
  );
}
```
:::
