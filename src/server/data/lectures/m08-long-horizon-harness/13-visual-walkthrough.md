---
moduleId: m8
chapterTitle: "13 · 新增可视化图解讲稿（Worktree 与 Handoff）"
---

:::concept{id="m8-concept-visual-walkthrough" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 本课新增可视化图解与建议节奏

1. **串行 vs 并行（2 分钟）**：用 `SlideTimelineGantt` 切换单窗口串行（180 分钟）与 3 路 Worktree 并行（65 分钟）。
2. **工作区隔离（2 分钟）**：用 `SlideFileTreeDiff` 说明为何不隔离会互相覆盖入口文件。
3. **交接文件（2 分钟）**：单步点击 `SlideSequenceSteps`，演示上午/下午 Agent 如何靠 `handoff.md` 接力。
4. **失忆现场（2 分钟）**：用 `SlideBeforeAfterDiff` 对比无交接卡导致推翻重写已测模块的反例。
::::
:::

:::teacher{id="m8-visual-script" duration="8m" only="instructor"}
### M8 可视化图解授课提示
- 讲 `WorktreeTreeDiffSlide` 时强调“一个工作区只配一个分支、一套写权限”。
:::
