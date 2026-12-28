---
slug: "alphaos-quant-architect"
scope: "course"
pillar: "law"
tags: [ontology, coding-everything, law]
---

# alphaos-quant-architect

> 量化场景里 AI 写代码最致命的不是语法错，而是未来函数、T+1 算错与过拟合；必须用静态安全审计 + 样本外压力测试 + 本地模拟盘四重门禁护航。

## 核心因果链
- 静态安全审计与规则锁 —反驳（代码级拦截未来函数）→ 未来函数与回测暴赚幻觉
- 样本外与蒙特卡洛压力测试 —依赖（合规源码方进压测）→ 静态安全审计与规则锁
- 单日最大回撤熔断线 —约束（锁定压测尾部风控线）→ 样本外与蒙特卡洛压力测试

## 适用边界与失效条件
- ⚠️ 严禁跳过静态审计、样本外检验与模拟盘观察直接接入实盘资金

## 知识外脑双向链接
- 核心概念：[[concept-harness-engineering]]
- 关联底座模块：[[module-m4]] [[module-m5]] [[module-m8]] [[module-m13-eng]]
- 关联专题课程：[[course-ai-decision-making]] [[course-runtime-kb-acl]]
- 关联 Blog 实证：[[blog-15-ai-agents-software-engineers-should-build]] [[blog-tiny-4b-big-harness-deep-research]]
