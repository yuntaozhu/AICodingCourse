---
moduleId: m6
chapterTitle: "13 · 新增可视化图解讲稿（P90b–P90e）"
---

:::concept{id="m6-concept-visual-walkthrough" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 本课新增可视化图解与建议节奏

1. **P90b · 跨租户越权（2 分钟）**：单步查看 `SlideSequenceSteps`，解释为什么单测全绿仍可能漏掉 `tenant_id`。
2. **P90c · 双人并发覆盖（3 分钟）**：用 `SlideTimelineGantt` 切换无锁丢稿与 `version` 409 乐观锁保护。
3. **P90d · 审查批量大小（3 分钟）**：拖动 `review_batch_lines` 滑块，看一次审 3200 行 PR 的漏检飙升。
4. **P90e · 提交前安检（2 分钟）**：回放 `SlideTerminalReplay`，演示本地拦下 `sk-proj-xxxx` 明文密钥。
::::
:::

:::teacher{id="m6-visual-script" duration="10m" only="instructor"}
### M6 可视化图解授课提示
- 结合 `P90b` 和 `P90d`，说明“独立上下文 + 小批量 Diff”比堆更大模型更有效。
:::
