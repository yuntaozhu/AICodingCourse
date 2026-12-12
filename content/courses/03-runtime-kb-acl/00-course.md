---
slug: "runtime-kb-acl"
order: 3
categoryId: "core"
title: "企业级三维活性知识库（3D-BAKB）：权限预过滤与防泄密架构"
tagline: "防越权泄漏、防新旧政策混答，让一线专家经验真正进系统。"
intro: "企业知识库上线后最怕三件事：越权看到敏感文件、过期制度还在误导客户、老员工经验留不进系统。本课按 3D-BAKB 三层架构在本机演练检索前权限过滤与双层评测。"
audience: ["pro-team"]
audienceLabel: "研发工程师、AI 产品架构师、企业知识工程负责人"
cadence: "专题工程课（进阶） · 本地运行"
maturity: "live"
maturityLabel: "已上线"
prerequisites: "熟悉基础 TypeScript / Python 与后端接口概念。"
notFor: "仅需个人笔记整理、不涉及多租户或权限隔离的学习者。"
outcomes: ["研发库与运行时业务库物理隔离方案","3D-BAKB 三层数据结构（先验 / 似然边界 / 推演沙盒）","检索前 tenantId / role / active 强制预过滤代码","召回率与零越权泄漏率的双层自动评测脚本"]
dualTrack: {"coding":"本地 RAG 服务 + ACL 预过滤 + Tombstone 状态字段 + Dual Eval 脚本"}
deliverableSummary: "带检索前 ACL 过滤与双层自动评测的企业知识库原型"
samplePreview: {"label":"模块 3 · 检索前过滤反例 vs 正例","snippet":"// 错误：先召回 10 条再让 Prompt “不要说出来”\n// 正确：检索前注入 WHERE tenant_id = $1 AND role = ANY($2) AND active = true"}
faqs: [{"q":"站内工作台和本地开发怎么配合？","a":"站内 M12 与沙盘用于快速理解检索隔离与工作流边界，真实代码和评测集在学员本机仓库运行。"},{"q":"没有向量数据库经验能学吗？","a":"可以，课程从最基础的 SQL 预过滤和本地混合检索讲起，重点在权限和版本边界。"},{"q":"为什么不直接用大模型的超长上下文塞全文？","a":"长上下文解决不了多租户权限隔离与新旧口径冲突，仍需先过滤再送入模型。"},{"q":"学完后如何继续进阶？","a":"可衔接《AI 决策风险治理与模型换代拆弹》或《团队协作领域的 Vibe Coding》。"}]
nextCourseSlugs: ["ai-decision-making","vibe-coding-team"]
externalRefs: ["《3D-BAKB 知识库架构》","M2 / M12 工程文档"]
designNotes: []
---

# 企业级三维活性知识库（3D-BAKB）：权限预过滤与防泄密架构

企业知识库上线后最怕三件事：越权看到敏感文件、过期制度还在误导客户、老员工经验留不进系统。本课按 3D-BAKB 三层架构在本机演练检索前权限过滤与双层评测。
