---
slug: "vibe-coding-team"
order: 13
categoryId: "hands"
title: "团队协作领域的 Vibe Coding：多角色架构、AI 会议与并发交付"
tagline: "用双 PRD 签收、长程 Harness 与 Worktree 目录隔离管住多人多 Agent 协作。"
intro: "多人多 Agent 一起开发时，最常遇到互相覆盖文件、隔夜忘记进度、或者过度抽象没人看得懂。本课串起从业务与研发共签双 PRD 到多 Worktree 并发交付的协作流程。"
audience: ["pro-team"]
audienceLabel: "产品经理、研发团队负责人、校园与科研协作团队"
cadence: "协作架构课 · 本地团队仓库演练"
maturity: "live"
maturityLabel: "已上线"
prerequisites: "熟悉 Git 分支协作与基本产品需求文档流程。"
notFor: "仅个人单兵开发、暂无多人或多智能体协作需求的同学。"
outcomes: ["Workflow 与自主 Agent 的团队选型决策树","业务与研发共同签收的 Data PRD + Prompt PRD + HITL 审批表","遵循 KISS/YAGNI 的会议状态机与设计模式取舍记录","防跨会话失忆的 Harness 与 Git Worktree 并发交付流"]
dualTrack: {"nocode":"M11 双 PRD 模板与 Workflow 决策树（产品经理视角）","coding":"M8 + M13-Eng：init.sh / feature_list.json + Git Worktree + 双层 Eval"}
deliverableSummary: "双 PRD 签收包 + 多 Worktree 零冲突并发交付工程"
samplePreview: {"label":"模块 4 · 长程 Harness 防失忆清单","snippet":"init.sh           --> 一键恢复环境与服务状态\nfeature_list.json --> 记录每个功能的 verified 状态\n交接规则：每完成一项立刻更新状态并提交，严禁跨会话口头接力"}
faqs: [{"q":"非技术的产品经理能参与这门课吗？","a":"可以，模块 1–3 就是围绕产品经理与研发怎样共同定义边界和验收标准展开的。"},{"q":"为什么要用 Git Worktree 而不是让多个 Agent 在同一目录干活？","a":"共享同一个工作目录会导致构建产物互相踩踏、文件覆盖；Worktree 让每个 Agent 拥有独立工作副本。"},{"q":"设计模式是不是越多越好？","a":"不是。我们专门设了四个反思问题，要求没看到真实变化点之前不引入额外抽象。"},{"q":"学完后如何加强上线后的风控？","a":"建议继续学习《AI 决策风险治理与模型换代拆弹》。"}]
nextCourseSlugs: ["ai-decision-making","runtime-kb-acl"]
externalRefs: ["CASE 03 ECE-Brain","M8 / M11 / M13-Eng"]
designNotes: []
---

# 团队协作领域的 Vibe Coding：多角色架构、AI 会议与并发交付

多人多 Agent 一起开发时，最常遇到互相覆盖文件、隔夜忘记进度、或者过度抽象没人看得懂。本课串起从业务与研发共签双 PRD 到多 Worktree 并发交付的协作流程。
