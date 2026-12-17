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
### 控制流与信任边界架构图

```text
[单一参考卡片截图] ──► [提取对比度/网格/间距 Token] ──► [锁定 10-ui-craft.mdc]
                                                                   │
                                                                   ▼
[窄屏 <640px + Tab 聚焦] ◄── [补齐 Loading/Empty/Error 三态] ◄── [生成 TSX 组件]
```

### 告别「AI Slop 模板味」：清透科研界面的 4 条硬规则

默认状态下大模型最喜欢生成“深色背景 + 紫蓝多点发光渐变 + 浅灰低对比小字 + 去掉 focus 框”的样板页面。这类界面在汇报 Demo 里看着炫目，在日常强光办公环境下却极难长时间阅读。

| 视觉控制维度 | 常见 AI Slop 坏习惯 | 工程级清晰约束标准 |
| :--- | :--- | :--- |
| **明暗底色与层级** | 滥用多点模糊光晕与深黑磨砂玻璃 | 清透白底 `bg-white` + 轻量灰底 `bg-slate-50` + 清晰 `border-slate-200` |
| **文字对比度** | 用 `#71717a` / `#9ca3af` 配深底或灰底 | 主标题 `text-slate-900`，说明文字不低于 `text-slate-600`（≥ 4.5:1） |
| **数值排版** | 不等宽数字导致刷新或表格纵列错位 | 所有数值、耗时与状态计数统一启用 `font-mono tabular-nums` |
| **交互完整性** | 只有成功态，缺少空态/加载态，且写 `outline-none` | 强制声明 Loading / Empty / Error 三态及 `focus-visible:ring-2` |

#### `10-ui-craft.mdc` 怎么让大模型不写出紫蓝渐变模板味？
- 模型之所以默认生成发光紫蓝渐变，是因为训练集中充斥大量营销着陆页模板。如果你只说“高级感”，它只能退回高饱和度暗黑模版。
- 只有把白底色值、边框灰阶、`tabular-nums` 核对一致和明确禁区写进按 `src/components/**/*.tsx` 触发的 `.mdc` 规则，AI 生成的组件才会天然清透稳定。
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

:::scrollycode{id="m10-scrolly-three-state-card" title="扩展实战 3：强制实现 Loading / Empty / Error 三态科研列表卡"}
::::step{id="step-happy-ui" file="panel-before.tsx" lines="1-5"}
默认数据永远返回非空数组，一旦网络失败或无记录界面直接空白或崩溃，键盘 Tab 焦点也不可见。
::::
::::step{id="step-complete-ui" file="panel-after.tsx" lines="1-18"}
按高对比浅色风格显式覆盖 Loading、Error、Empty 与 Ready 四种分支，并保证操作按钮带 focus-visible:ring-2。
::::
```tsx twoslash file=panel-before.tsx
// ❌ 仅画有数据状态，缺空态、加载态与报错重试入口
export function AuditPanelBad({ items }: { items: Array<{ id: string }> }) {
  return <div>{items.map((x) => <span key={x.id}>{x.id}</span>)}</div>;
}
```
```tsx twoslash file=panel-after.tsx
// ✅ 明确三态与可访问焦点轮廓，对比度符合 WCAG 2.2 AA
export function AuditPanelGood(props: { loading: boolean; error: string | null; items: Array<{ id: string }>; onRetry: () => void }) {
  if (props.loading) return <div className="p-4 text-xs text-slate-600">正在读取审计轨迹...</div>;
  if (props.error) return <button type="button" onClick={props.onRetry} className="p-3 rounded-lg border border-rose-300 text-xs text-rose-800 focus-visible:ring-2">加载失败，点击重试</button>;
  if (props.items.length === 0) return <div className="p-4 text-xs text-slate-600">当前暂无记录，请先运行一次检验。</div>;
  return <ul className="space-y-2 text-xs text-slate-900">{props.items.map((x) => <li key={x.id} className="font-mono tabular-nums">{x.id}</li>)}</ul>;
}
```
:::
:::concept{id="m10-concept-ce-arch-tokens" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### Coding Everything · 视觉契约收口（CE_ARCH_01）

- **闸门**：① 输入规格 · ② WCAG/三态验真
- **三态 DoD**：loading / empty / error 缺一不可
- **验真**：对比度 ≥4.5:1 + focus-visible；外脑 `anti-ai-slop.mdc`
- **源知识库**：Google 白皮书 PDF 在 `_source-kb/m10/papers/`
::::
:::

