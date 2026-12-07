---
moduleId: m10
moduleCode: M10
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "the-vibe-coders-handbook-2026"
    pages: [44, 53]
  - bookId: "beyond-vibe-coding"
    pages: [90, 96]
  - bookId: "storytelling-with-data"
    pages: [36, 48]
title: "前端审美与工程信噪比：消除 AI Slop、WCAG 2.2 AA 与交互三态"
estimatedReadingMinutes: 18
estimatedTeachingMinutes: 60
antiFittingDimensions:
  - boundary_setting
  - reverse_teaching
sandboxIds: ["ui-inspiration", "m10-sandpack-wcag"]
slideDeckRef: "Module10"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m10-ai-slop-hook"
    slideLabel: "紫蓝 Bento 渐变与低对比度灰字"
  - sectionId: "sec-2-principle"
    slideId: "m10-signal-to-noise"
    slideLabel: "高信噪比布局与 WCAG 2.2 AA 阈值"
  - sectionId: "sec-3-contract"
    slideId: "m10-visual-spec-diff"
    slideLabel: "清透科研白卡与三态对比 Diff"
  - sectionId: "sec-4-lab"
    slideId: "m10-sandpack-refactor"
    slideLabel: "无障碍重构与对比度校验"
  - sectionId: "sec-5-reverse"
    slideId: "m10-mcp-style-export"
    slideLabel: "反 AI Slop .mdc 约束规则导出"
---

## 1. 先验撞击：为什么一眼就能认出“AI 味界面”？ {#sec-1-hook}

:::hook{id="m10-hook-ai-slop" slideId="m10-ai-slop-hook" kind="prediction"}
### 先猜后看：发光渐变弹窗的真实可用性危机
产品要求 AI 为 **企业知识与工单协同工作台** 做一个工单列表卡片。AI 交出了一版默认样式：暗黑背景配紫蓝霓虹描边、卡片内塞满 6 个发光图标、正文全用浅灰 `#71717a`，并且为了去掉蓝色轮廓线加了 `outline-none`。

把这套界面放到真实办公显示器、笔记本强光环境以及无障碍审计工具下，首先触红灯的问题是什么？
- A. 渐变圆角太大导致 GPU 崩溃
- B. 文本对比度跌破 WCAG 4.5:1 标准且键盘焦点不可见，同时缺少加载与报错态
- C. Tailwind 类名太长导致打包失败
:::

:::answer{for="m10-hook-ai-slop" correctOption="B"}
过度装饰会压低页面信噪比：深底浅灰文字经常只有约 3.5:1 对比度（达不到 WCAG 2.2 AA 的 4.5:1），`outline-none` 会让键盘切换焦点时完全失明，且 AI 常漏写空状态和错误重试态。
:::

## 2. 高信噪比视觉秩序与无障碍硬标准 {#sec-2-principle}

:::concept{id="m10-concept-craft" slideId="m10-signal-to-noise" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
好的工程界面不是往卡片里加更多徽章、阴影和渐变，而是提高信息密度与扫描效率。提示词里写“做得高端大气现代风”，模型只会掏出满屏发光卡片；有效做法是直接给出**浅色基准 Token**、**局部结构参照**和明确的 **Don'ts 禁用清单**。

每个业务视图必须完整覆盖加载态（Loading）、空态（Empty，明确写清还没有什么与下一步能点哪里）、错误态（Error，保留重试动作）以及数值等宽排布（`tabular-nums`）。
::::

::::slot{type="fact" ttlDays="90" bookIds="the-vibe-coders-handbook-2026,beyond-vibe-coding,storytelling-with-data"}
- **WCAG 2.2 AA 硬阈值**：常规正文与背景对比度 **≥ 4.5:1**（SC 1.4.3）；大号标题及控件边框与图标对比度 **≥ 3:1**（SC 1.4.11）；键盘导航必须保留高对比可见焦点环（SC 2.4.11），禁止裸用 `outline-none`。
- **数据墨水比（Data-Ink Ratio）**：删除不承载区分意义的渐变底色和冗余边框，用规整网格和字号层级建立视觉焦点。
- **原典溯源**：`[storytelling-with-data P.36–48]` 对克制用色与去杂波的论证；`[the-vibe-coders-handbook-2026 P.44–53]` 对前端组件体系分工的梳理。
::::

::::slot{type="primer" audience="all"}
**参考库使用原则**：从组件参照库中提取版式密度、状态反馈与间距节奏，用文字约束和组件参数写进界面规范，不得直接复制他站的品牌文案、商标图或专有视觉素材。
::::

::::slot{type="extension" audience="pm"}
**产品评审 4 问**：验收界面原型时依次核对：不看颜色仅看排布能分清层级吗？字号与对比度达标吗？断网或无数据时界面怎么提示？仅用 `Tab` 键能走完所有提交按钮吗？
::::
:::

:::sandbox{id="m10-sandbox-ui" engine="sandpack" sandboxId="m10-sandpack-wcag" slideId="m10-sandpack-refactor"}
在前端沙盒中把“暗黑渐变低对比度工单卡”改写为高信噪比浅色白卡：锁定 `bg-white text-slate-900`、补齐 `focus-visible:ring-2` 焦点环及三态分支，通过对比度与结构自检。
:::

## 3. 界面代码契约演进 Diff {#sec-3-contract}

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

## 4. 反例剖析与界面规则装配 {#sec-4-lab}

:::misconception{id="m10-misc-outline-none" severity="high" mcpGuardrail="所有交互界面须满足 WCAG 2.2 AA 对比度（正文>=4.5:1），保留 focus-visible 清晰焦点环并显式处理 Loading/Empty/Error 三态" antiPattern="禁止向 AI 仅描述“高端现代风”，禁止裸用 outline-none 隐藏键盘焦点，禁止省略空态与报错重试分支"}
**去掉焦点环与伪极简低对比灰字**：`outline-none` 且未补 `focus-visible:ring-*` 时，依赖键盘的审阅者根本看不出当前光标落在哪一个提交按钮上。

```ts twoslash file=misconception.ts
// @errors: 2322
type FocusStyle = { outline: "visible" | "focus-visible-ring" };
const badFocusRule: FocusStyle = { outline: "none-hidden" };
void badFocusRule;
```
:::

:::parsons{id="m10-parsons-ui-spec" title="按工程视觉约束装配顺序排列以下界面 Spec 条款（含 2 个干扰项）"}
1. `锁定浅色高对比 Token：bg-white、border-slate-200 与 text-slate-900（对比度 >= 4.5:1）`
2. `为所有可交互按钮声明 focus-visible:ring-2 键盘焦点环`
3. `使用 tabular-nums 保证列表与卡片统计数字纵向对齐`
4. `补全 Loading、Empty（附引导动作）与 Error（附重试按钮）三态组件`
#distractor `给所有卡片加上紫蓝霓虹边框与全屏渐变阴影提升科技感`
#distractor `为保持外观整洁给全局 button 添加 outline-none`
:::

## 5. 反教 AI 与教师演示台本 {#sec-5-reverse}

:::reverse-teach{id="m10-rt-spec-fix" slideId="m10-mcp-style-export" mode="spec-fix" audience="all"}
**改写模糊提示词**：下面是产品发给 AI 的原话：“帮我做一个炫酷有高级感的工单看板。”请将其改写为包含色彩 Token、WCAG 对比度阈值、三态要求与明确 Don'ts 清单的可执行视觉 Spec（可导出为 `.mdc` 规则）：
```json
{"step":1,"prompt":"Make a cool modern ticket dashboard with dark glassmorphism."}
{"step":2,"audit_result":"contrast 3.2:1 fail; missing empty state; no keyboard focus ring"}
```
:::

:::teacher{id="m10-teacher-script" duration="60m" only="instructor"}
### 教师演示：一分钟去掉 AI 味界面
1. **Step 1（0–15m）**：并排投影“紫蓝暗黑渐变卡片”和“浅色白卡”，用浏览器无障碍检查器现场点出 `3.5:1` 对比度红灯和 `Tab` 焦点丢失。
2. **Step 2（15–30m）**：仅追加一条 8 行的反 AI Slop `.mdc` 规则再重新生成组件，直观比较前后差异与三态完整度。
3. **Step 3（30–45m）**：带领学员用 Lab 08 参考站提取排版间距，禁止搬运他站商业图片与品牌文案。
:::
