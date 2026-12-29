---
moduleId: m12
chapterTitle: "12 · 前沿实战：ACL 预过滤与溯源拒答知识引擎"
---

:::concept{id="m12-concept-frontier-case" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 本课前沿开发案例：《企业/投研级防泄密知识问答引擎》

#### 一、探讨议题
为什么让 AI 学会说“我不知道”比滔滔不绝难 10 倍？本案用检索前 ACL Pre-filter、Tombstone 淘汰与出处锚点校验，实现越权与作废文档 0% 召回。

#### 二、三步本地跟跑指令
1. 在向量/全文查询入口强制注入 `tenantId`、`role` 与 `status === "active"`。
2. 对作废版本打淘汰标记并设置回归探针确保 0% 召回。
3. 启用步数/费用预算熔断与无出处拒答出口。

#### 三、下课带走产出与验收命令
- **产出物**：带 ACL 预过滤、版本淘汰与出处溯源的检索服务骨架。
- **验收命令**：越权探针与过期文档召回率均为 `0%`。
::::
:::

:::teacher{id="m12-case-script" duration="12m" only="instructor"}
### M12 课堂实操要点
- 演示“先搜再删”为何仍会把内部薪酬片段喂进大模型上下文，对比检索前预过滤的硬隔离效果。
:::
