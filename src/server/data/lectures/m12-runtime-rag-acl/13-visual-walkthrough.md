---
moduleId: m12
chapterTitle: "13 · 新增可视化图解讲稿（ACL 预过滤与溯源）"
---

:::concept{id="m12-concept-visual-walkthrough" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 本课新增可视化图解与建议节奏

1. **PreVsPostSeqSlide · 先查后过滤的泄露（2 分钟）**：单步演示 Post-filter 如何把高管薪酬放进模型窗口。
2. **AclSwitchSlide · 权限开关演示（3 分钟）**：切换主管、实习生、外部访客身份，实时看数据库层放行与拦截的文档。
3. **CitationTraceSlide · 出处溯源（2 分钟）**：用连线图说明为什么无出处的第 3 句必须触发拒答。
4. **ThresholdSimSlide · 拒答率与准确率（3 分钟）**：拖动证据门槛滑块，体会幻觉率与误拒答率的此消彼长。
::::
:::

:::teacher{id="m12-visual-script" duration="10m" only="instructor"}
### M12 可视化图解授课提示
- 讲 `AclSwitchSlide` 时点到“外部访客”，强调“隔壁租户 B 报表”在任何身份下都返回 0 行。
:::
