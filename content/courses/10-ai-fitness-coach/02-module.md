---
code: "模块 2"
title: "可穿戴 HRV 解析与 ACWR 负荷管理"
summary: "接入 Apple Watch / Oura / Whoop 数据，用 NeuroKit2 解析静息 HRV（Thayer 2009 前额叶抑制控制）与睡眠恢复度，结合 Gabbett (2016) 急慢性负荷比（ACWR）判断当天适合突破还是减量。"
failureToCatch: "连续熬夜或出差后仍按固定课表硬冲大重量，触发过度训练与软组织伤病。"
deliverable: "个人 HRV 恢复基线与 ACWR 负荷计算表"
acceptance: "能正确识别 ACWR > 1.5 的高风险负荷尖峰并给出减量提示。"
platformModuleIds: ["m9"]
platformLabIds: []
caseIds: ["ai-squash-coach"]
plannedComponents: []
---

### 模块 2 · 可穿戴 HRV 解析与 ACWR 负荷管理

接入 Apple Watch / Oura / Whoop 数据，用 `NeuroKit2` 解析静息 HRV（Thayer 2009）与睡眠恢复度，结合 Gabbett (2016) 急慢性负荷比判断当天适合大重量突破还是主动减量防伤。
