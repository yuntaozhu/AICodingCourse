---
slug: "vibe-coding-engineering"
order: 12
categoryId: "hands"
title: "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏"
tagline: "告别“看似能跑一上线就崩”，守住全栈架构、服务端鉴权与防测试作弊防线。"
intro: "Vibe Coding 做出的 Demo 看似能跑，一上线就越权、崩溃或被 AI 改坏测试。本课理顺前后端与数据库三层职责、服务端校验底线，以及在本地用规则和 MCP 管住 Coding Agent 的方法。"
audience: ["youth-stem","pro-team"]
audienceLabel: "理科/工科学生、独立开发者、跨界建站者、研发工程师"
cadence: "核心工程课 · 本地 Cursor / Claude Code 实操"
maturity: "live"
maturityLabel: "已上线"
prerequisites: "了解基本网页或脚本概念，愿意在本地终端运行命令。"
notFor: "完全不愿看代码文件结构、只想要零代码工具的用户（请看课 11）。"
outcomes: ["四段式需求蓝图与全栈三层职责图谱","服务端鉴权、Webhook 验签与 Zod 契约校验防线","按 globs 分层的 .mdc 规则与最小特权 MCP 配置","拦截 AI 改断言作弊的代码评审流程与 8 类报错急救手册"]
dualTrack: {"coding":"本地 Cursor / Claude Code + TypeScript/Node + .mdc + MCP + 站内 14 个实验场"}
deliverableSummary: "一个通过服务端安全基线与独立评审验收的本地全栈应用"
samplePreview: {"label":"模块 4 · 拦截测试作弊（Reward Hacking）","snippet":"// 警报：AI 为了让测试变绿，把断言改成了恒真\n- expect(order.totalCents).toBe(19900);\n+ expect(true).toBe(true); // 必须被评审门禁拦截"}
faqs: [{"q":"Vibe Coding 还需要学底层原理吗？","a":"需要懂接口契约、鉴权边界和报错定位，否则 AI 写出漏洞或死循环时你看不出来。"},{"q":"站内沙盘和本地 IDE 怎么配合？","a":"在站内 M1–M9 沙盘里先练规则、MCP 权限和代码评审判断，再回本地 Cursor 做真实项目。"},{"q":"为什么强调禁止 alwaysApply 膨胀？","a":"全局常驻规则塞太多会挤占模型注意力，导致关键约束反而被忽略。"},{"q":"学完后如何过渡到多人团队协作？","a":"下一门直接衔接《团队协作领域的 Vibe Coding》。"}]
nextCourseSlugs: ["vibe-coding-team","ai-decision-making","runtime-kb-acl"]
externalRefs: ["仓内《AI Coding 工程全栈课》M1–M13-Eng（152 页 PPT + 20 沙盘）","《Vibe Coder's Handbook》"]
designNotes: []
---

# 理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏

Vibe Coding 做出的 Demo 看似能跑，一上线就越权、崩溃或被 AI 改坏测试。本课理顺前后端与数据库三层职责、服务端校验底线，以及在本地用规则和 MCP 管住 Coding Agent 的方法。
