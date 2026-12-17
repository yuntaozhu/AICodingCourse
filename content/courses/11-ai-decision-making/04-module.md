---
code: "模块 4"
title: "敏感性压测与不可逆拍板闸门"
summary: "用轻量脚本对关键变量（转化率、成本、周期）做 ±30% 敏感性扫描；凡涉及大额预算、对外发布或合同签署，强制挂起并生成 30 秒可读清单由人签字。"
failureToCatch: "模型在单点均值假设下给出高分推荐，参数波动 10% 即出现亏损。"
deliverable: "敏感性测试脚本与人类拍板闸门规范"
acceptance: "关键变量波动时能自动标出盈亏临界点并触发人工确认。"
platformModuleIds: ["m5","m11"]
platformLabIds: ["smart-code-review"]
caseIds: ["quant-control-lab"]
plannedComponents: []
---

### 模块 3 · 敏感性压测与不可逆拍板闸门

对关键变量做边界扫描，并在不可逆动作前强制挂起，生成 30 秒可读的变更与风险清单由人签字放行。
