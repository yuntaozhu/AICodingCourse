---
code: "模块 2"
title: "契约先于像素与 AI Coding 纪律（MA–MB）"
summary: "用 scene_plan.json 管镜头契约，可读字归代码，一回合只改一处。"
failureToCatch: "Agent 一轮重写整个 src/，或向视频模型提示词里塞标题字。"
deliverable: "scene_plan.json、Agent 任务卡与一次小 diff"
acceptance: "无契约和词预算时，禁止触发生成算力。"
platformModuleIds: ["m4"]
platformLabIds: ["cursor-rules"]
caseIds: ["coding-video"]
plannedComponents: []
---

### 模块 2 · 契约先于像素与 AI Coding 纪律（MA–MB）

用 scene_plan.json 管镜头契约，可读字归代码，一回合只改一处。

- **必抓故障**：Agent 一轮重写整个 src/，或向视频模型提示词里塞标题字。
- **核心产出**：scene_plan.json、Agent 任务卡与一次小 diff
- **验收标准**：无契约和词预算时，禁止触发生成算力。
