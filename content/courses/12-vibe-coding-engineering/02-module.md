---
code: "模块 2"
title: "服务端安全与契约校验防线"
summary: "守住服务端鉴权、Webhook 验签与 Zod 校验，不信任客户端传参。"
failureToCatch: "前端传入 price=0.01 后订单直接成立。"
deliverable: "带服务端校验的 API 路由"
acceptance: "篡改请求参数的测试用例全部被服务端拒绝。"
platformModuleIds: ["m3","m9"]
platformLabIds: ["vibe-stack-map"]
caseIds: ["keymaster"]
plannedComponents: []
---

### 模块 2 · 服务端安全与契约校验防线

守住服务端鉴权、Webhook 验签与 Zod 校验，不信任客户端传参。

- **必抓故障**：前端传入 price=0.01 后订单直接成立。
- **核心产出**：带服务端校验的 API 路由
- **验收标准**：篡改请求参数的测试用例全部被服务端拒绝。
