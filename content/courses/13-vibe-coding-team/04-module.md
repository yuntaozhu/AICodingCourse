---
code: "模块 4"
title: "长程 Harness 与防跨会话失忆"
summary: "装配 init.sh、feature_list.json 与上下文压缩，让 Agent 隔夜可续作。"
failureToCatch: "新开会话的 Agent 重做了昨天已经完成的功能。"
deliverable: "项目 Harness 文件组"
acceptance: "断开会话重启后能从 feature_list.json 准确续作。"
platformModuleIds: ["m8"]
platformLabIds: ["agent-harness"]
caseIds: []
plannedComponents: []
---

### 模块 4 · 长程 Harness 与防跨会话失忆

装配 init.sh、feature_list.json 与上下文压缩，让 Agent 隔夜可续作。

- **必抓故障**：新开会话的 Agent 重做了昨天已经完成的功能。
- **核心产出**：项目 Harness 文件组
- **验收标准**：断开会话重启后能从 feature_list.json 准确续作。
