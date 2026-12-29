---
moduleId: m13-eng
chapterTitle: "12 · 前沿实战：双层 Eval 门禁生产级 AI 应用交付"
---

:::concept{id="m13-eng-concept-frontier-case" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 本课前沿开发案例：《从 0 到 1 上线带双层 Eval 门禁与 ACL 知识库的 AI-Native 产品》

#### 一、探讨议题
如何用可重复的命令行证据与降级演练，证明自己的 AI 产品不只是玩具 Demo，而是经得起生产流量考验的真系统？

#### 二、三步本地跟跑指令
1. 串联 ACL 预过滤、Tombstone 淘汰与 Citation 溯源知识库。
2. 跑通检索侧（Recall@K / 零越权 / 零过期）与 Agent 侧双层 Eval 探针。
3. 补齐混沌超时降级与 Harness 运维 Runbook 后部署上线。

#### 三、下课带走产出与验收命令
- **产出物**：线上可访问生产级应用 + 双层 Eval 全绿报告 + Runbook。
- **验收命令**：`npx tsc --noEmit && npm test && npm run build`
::::
:::

:::teacher{id="m13-eng-case-script" duration="15m" only="instructor"}
### M13-Eng 课堂实操要点
- 强调结业答辩不接受“3 条正向对话截屏”，必须现场跑出 ACL 越权探针、Tombstone 淘汰与预算熔断命令行全绿退出码。
:::
