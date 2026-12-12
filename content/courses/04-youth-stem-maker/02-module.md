---
code: "模块 2"
title: "思维链分段与刹车截断（W3–W4）"
summary: "把多过程应用题分段，写脚本用 np.maximum(v,0) 拦住刹车倒车错解。"
failureToCatch: "位移公式套用到停车之后，算出负速度。"
deliverable: "带停止时刻判断的运动学脚本"
acceptance: "手算停车时刻并与脚本结果一致。"
platformModuleIds: []
platformLabIds: []
caseIds: ["keymaster"]
plannedComponents: ["刹车负数沙盘"]
---

### 模块 2 · 思维链分段与刹车截断（W3–W4）

把多过程应用题分段，写脚本用 np.maximum(v,0) 拦住刹车倒车错解。

- **必抓故障**：位移公式套用到停车之后，算出负速度。
- **核心产出**：带停止时刻判断的运动学脚本
- **验收标准**：手算停车时刻并与脚本结果一致。
