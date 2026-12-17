---
code: "模块 5"
title: "Data Sanity Check 防假指标"
summary: "查出 SQLite `<BLOB>` 静默损坏与 `9431 px/s` 越界伪指标并拦截。"
failureToCatch: "AI 基于损坏数据夸奖“你的爆发力惊人”。"
deliverable: "确定性校验脚本与异常数据报告"
acceptance: "注入 5 条异常脏数据，100% 被拦截。"
platformModuleIds: ["m5"]
platformLabIds: ["smart-code-review"]
caseIds: ["ai-squash-coach"]
plannedComponents: []
---

### 模块 5 · Data Sanity Check 防假指标

查出 SQLite `<BLOB>` 静默损坏与 `9431 px/s` 越界伪指标并拦截。

- **必抓故障**：AI 基于损坏数据夸奖“你的爆发力惊人”。
- **核心产出**：确定性校验脚本与异常数据报告
- **验收标准**：注入 5 条异常脏数据，100% 被拦截。
