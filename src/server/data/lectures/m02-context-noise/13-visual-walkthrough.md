---
moduleId: m2
chapterTitle: "13 · 新增可视化图解讲稿（P20b–P20e）"
---

:::concept{id="m2-concept-visual-walkthrough" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 本课新增可视化图解与建议节奏

1. **P20b · 越塞越笨的 U 形曲线（3 分钟）**：拖动 `contextK` 滑块从 16k 拉到 200k，观察中段 50% 位置召回率跌破 55%。
2. **P20c · 窗口预算账（3 分钟）**：在 `SlideTokenBudgetBar` 中把论文数量拖到 50 篇，现场演示 128k 窗口溢出。
3. **P20d · 三层外脑分工（2 分钟）**：用 `SlideLayerStack` 讲清常驻层、按需层与 `.cursorignore` 禁入层。
4. **P20e · 外脑落盘结构（2 分钟）**：点击 `SlideFileTreeDiff` 右侧目录，说明 `index.md` 与 `summaries/` 如何省 Token。
::::
:::

:::teacher{id="m2-visual-script" duration="10m" only="instructor"}
### M2 可视化图解授课提示
- 拖动 `P20b` 和 `P20c` 滑块时让学员先口头猜“塞到第几篇开始溢出”，再拉滑块验证直觉。
:::
