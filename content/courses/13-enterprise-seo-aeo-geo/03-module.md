---
code: "模块 3"
title: "SSR 直出、JSON-LD 与 /llms.txt"
summary: "打通服务端直出 HTML、Schema.org 结构化数据、AI 爬虫放行策略与 /llms.txt 机器发现层。"
failureToCatch: "官网采用纯 CSR 渲染，curl 首字节返回空壳导致大模型爬虫无法读取正文。"
deliverable: "robots.txt、/llms.txt 与 JSON-LD 工程配置包"
acceptance: "curl 首字节源码包含 H1、对比表与 JSON-LD，且明确放行主流 AI 爬虫。"
platformModuleIds: ["m3"]
platformLabIds: []
caseIds: ["geo"]
plannedComponents: []
---

### 模块 3 · SSR 直出、JSON-LD 与 /llms.txt

打通服务端直出 HTML、Schema.org 结构化数据、AI 爬虫放行策略与 /llms.txt 机器发现层。

- **必抓故障**：官网采用纯 CSR 渲染，curl 首字节返回空壳导致大模型爬虫无法读取正文。
- **核心产出**：robots.txt、/llms.txt 与 JSON-LD 工程配置包
- **验收标准**：curl 首字节源码包含 H1、对比表与 JSON-LD，且明确放行主流 AI 爬虫。
