---
moduleId: m13-gov
chapterTitle: "13 · 新增可视化图解讲稿（无代码治理审签）"
---

:::concept{id="m13-gov-concept-visual-walkthrough" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 本课新增可视化图解与建议节奏

1. **DemoVsProdDiffSlide · 演示全绿陷阱（2 分钟）**：用 `SlideBeforeAfterDiff` 对比汇报 3 题全绿与红队集暴露的越权泄露。
2. **TraceAuditSeqSlide · 执行轨迹审阅（3 分钟）**：单步查看投研助理如何越权调用 `export_all_clients_csv` 并被审签驳回。
3. **GovThresholdSlide · 误报与漏报（3 分钟）**：拖动风控拦截严格度滑块，讨论业务可接受的平衡区间。
4. **GoNoGoHeatSlide · Go / No-Go 审签表（2 分钟）**：用状态格总结“核心红线出现红灯即整单 No-Go”。
::::
:::

:::teacher{id="m13-gov-visual-script" duration="10m" only="instructor"}
### M13-Gov 可视化图解授课提示
- 讲 `GoNoGoHeatSlide` 时提醒非技术负责人：不需要看懂代码实现，只需核对红黄绿四项证据是否齐全。
:::
