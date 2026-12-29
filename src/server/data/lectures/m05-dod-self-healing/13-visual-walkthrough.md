---
moduleId: m5
chapterTitle: "13 · 新增可视化图解讲稿（P80b–P80e）"
---

:::concept{id="m5-concept-visual-walkthrough" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 本课新增可视化图解与建议节奏

1. **P80b · 自愈回放（2 分钟）**：点击 `SlideTerminalReplay` 回放第 1 轮红、第 2 轮锁测试、第 3 轮转绿的过程。
2. **P80c · 偷改测试现场（3 分钟）**：用 `SlideSpotTheBug` 抓出 `toBeGreaterThan(9900)` 放水断言。
3. **P80d · 熔断轮数取舍（3 分钟）**：拖动 `max_heal_rounds` 滑块，说明超过 3 轮必须交回人工。
4. **P80e · 1 分钱尾差（2 分钟）**：用 `SlideEvidenceChart` 对比千单下来浮点舍入与整数分守恒的差距。
::::
:::

:::teacher{id="m5-visual-script" duration="10m" only="instructor"}
### M5 可视化图解授课提示
- 强调 `.mdc` 只读锁住 `tests/` 目录与 `git diff --exit-code tests/` 双重保险。
:::
