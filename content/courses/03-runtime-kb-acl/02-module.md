---
code: "模块 2"
title: "3D-BAKB 三层架构设计"
summary: "划分先验底座、似然边界层（专家红线与例外）与后验推演沙盒。"
failureToCatch: "只建先验文档层，系统答得全但不会处理例外情况。"
deliverable: "三层数据结构定义（Markdown / JSON Schema）"
acceptance: "每层至少含 5 条真实样例数据。"
platformModuleIds: ["m2","m12"]
platformLabIds: ["context-slice"]
caseIds: ["geo"]
plannedComponents: ["三层结构示意图"]
---

### 模块 2 · 3D-BAKB 三层架构设计

划分先验底座、似然边界层（专家红线与例外）与后验推演沙盒。

- **必抓故障**：只建先验文档层，系统答得全但不会处理例外情况。
- **核心产出**：三层数据结构定义（Markdown / JSON Schema）
- **验收标准**：每层至少含 5 条真实样例数据。
