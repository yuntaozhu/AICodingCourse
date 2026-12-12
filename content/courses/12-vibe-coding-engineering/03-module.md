---
code: "模块 3"
title: "规则分层与 MCP 最小特权审计"
summary: "按 globs 触发 .mdc 规则清除 alwaysApply 膨胀，凭据用环境变量占位。"
failureToCatch: "API 密钥被直接写进规则文件并提交到仓库。"
deliverable: "分层规则集与 MCP 配置审计表"
acceptance: "仓库扫描无明文密钥，全局常驻规则不超预算。"
platformModuleIds: ["m4"]
platformLabIds: ["cursor-rules","mcp-toolbox","mcp-registry"]
caseIds: []
plannedComponents: []
---

### 模块 3 · 规则分层与 MCP 最小特权审计

按 globs 触发 .mdc 规则清除 alwaysApply 膨胀，凭据用环境变量占位。

- **必抓故障**：API 密钥被直接写进规则文件并提交到仓库。
- **核心产出**：分层规则集与 MCP 配置审计表
- **验收标准**：仓库扫描无明文密钥，全局常驻规则不超预算。
