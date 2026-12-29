---
moduleId: m4
chapterTitle: "13 · 新增可视化图解讲稿（P40b–P40e）"
---

:::concept{id="m4-concept-visual-walkthrough" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 本课新增可视化图解与建议节奏

1. **P40b · 有规则 vs 无规则（2 分钟）**：用 `SlideBeforeAfterDiff` 对比同一提示词在有无 `.mdc` 下的密钥与校验差异。
2. **P40c · 规则作用范围（2 分钟）**：点击 `SlideFileTreeDiff` 查看 `globs` 如何让规则只管指定目录。
3. **P40d · MCP 权限开关（3 分钟）**：勾选读写、联网、Shell 权限，实时观察风险分与雷达暴露面变化。
4. **P40e · 规则命中热力（2 分钟）**：用 `SlideHeatGrid` 解释为什么长期零命中的冗余规则应该删掉。
::::
:::

:::teacher{id="m4-visual-script" duration="9m" only="instructor"}
### M4 可视化图解授课提示
- 讲 `P40d` 时依次打开“外网请求”和“Shell 执行”，让学员直观看到风险分从 30 跳到 90。
:::
