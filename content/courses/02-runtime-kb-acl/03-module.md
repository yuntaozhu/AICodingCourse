---
code: "模块 3"
title: "检索前权限预过滤（Pre-filtering）"
summary: "在向量召回之前按租户、角色与有效状态过滤，不靠提示词掩盖。"
failureToCatch: "先召回敏感文档再靠提示词遮掩，被一句追问绕过。"
deliverable: "带过滤条件的检索函数与越权测试用例"
acceptance: "越权测试用例 100% 返回空结果。"
platformModuleIds: ["m12"]
platformLabIds: ["runtime-kb-rag"]
caseIds: ["geo"]
plannedComponents: []
---

### 模块 3 · 检索前权限预过滤（Pre-filtering）

在向量召回之前按租户、角色与有效状态过滤，不靠提示词掩盖。

- **必抓故障**：先召回敏感文档再靠提示词遮掩，被一句追问绕过。
- **核心产出**：带过滤条件的检索函数与越权测试用例
- **验收标准**：越权测试用例 100% 返回空结果。
