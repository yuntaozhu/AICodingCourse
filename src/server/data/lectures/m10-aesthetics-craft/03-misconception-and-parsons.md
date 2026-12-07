---
moduleId: m10
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m10-misc-outline-none" severity="high" mcpGuardrail="所有交互界面须满足 WCAG 2.2 AA 对比度（正文>=4.5:1），保留 focus-visible 清晰焦点环并显式处理 Loading/Empty/Error 三态" antiPattern="禁止向 AI 仅描述“高端现代风”，禁止裸用 outline-none 隐藏键盘焦点，禁止省略空态与报错重试分支"}
**去掉焦点环与伪极简低对比灰字**：`outline-none` 且未补 `focus-visible:ring-*` 时，依赖键盘的审阅者根本看不出当前光标落在哪一个提交按钮上。

```ts twoslash file=misconception.ts
// @errors: 2322
type FocusStyle = { outline: "visible" | "focus-visible-ring" };
const badFocusRule: FocusStyle = { outline: "none-hidden" };
void badFocusRule;
```
:::

:::concept{id="m10-concept-triage-guide" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：一次性把 3 个风格截然不同的参考站图拼进提示词，生成界面元素打架、字体与色彩体系分裂。
- **看似正常实则危险**：桌面全屏看起来赏心悦目，一缩窄到平板/手机宽度或把数据列表清空，页面立刻错位成白屏或横向溢出。
- **上下文或工具失灵**：只喂了顶部默认收起状态的导航栏截图，导致 AI 瞎编出丑陋且不可点的下拉菜单。
- **止损处置规则**：遵循 `kb-m10-anti-ai-slop-spec` 规范，结合 `kb-m10-hypothesis-single-slice-visual` 分步检查桌面与窄屏交互态。

**临床分诊三问（出现异常时依次核对）**：
1. 这一页如果只能保留 1 个视觉重点、删掉 50% 的框线与渐变，信息还会清楚吗？
2. 我在窄屏下用键盘 Tab 键走一圈、把接口数据返回空数组，页面都能体面运行吗？
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m10-anti-ai-slop-spec` 规范禁止使用“高级感”“科技感”“现代化”等不可校验形容词作为前端提示词。
::::
:::

:::parsons{id="m10-parsons-ui-spec" title="按工程视觉约束装配顺序排列以下界面 Spec 条款（含 2 个干扰项）"}
1. `锁定浅色高对比 Token：bg-white、border-slate-200 与 text-slate-900（对比度 >= 4.5:1）`
2. `为所有可交互按钮声明 focus-visible:ring-2 键盘焦点环`
3. `使用 tabular-nums 保证列表与卡片统计数字纵向核对`
4. `补全 Loading、Empty（附引导动作）与 Error（附重试按钮）三态组件`
#distractor `给所有卡片加上紫蓝霓虹边框与全屏渐变阴影提升科技感`
#distractor `为保持外观整洁给全局 button 添加 outline-none`
:::

:::parsons{id="m10-parsons-a11y-check" title="扩展练习：前端组件合并前审美与无障碍验收顺序（含 2 项干扰）"}
1. `截取单一参考区块并标明底色、主文与辅助文本的确定性色值 Token`
2. `检查普通正文是否达到 >= 4.5:1 对比度且关键数值启用 tabular-nums`
3. `使用纯键盘 Tab 遍历弹窗与表单确认焦点轮廓清晰无遮挡`
4. `逐一测试 Loading、Empty、Error 三态提示并核验移动端不溢出`
#distractor `删除所有 focus 轮廓样式让鼠标点击时边框看起来更干净`
#distractor `把所有按钮和卡片都加上炫光紫蓝背景渐变提升视觉冲击`
:::
