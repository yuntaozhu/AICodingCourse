---
moduleId: m6
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m6-concept-design-patterns" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

#### 设计模式对照：独立审查者（Independent Reviewer）与事件分诊
- **适用变化点**：夜间挂机 Agent 产出巨型 PR；同会话自审自容易漏 Log Injection / 密钥；需要「生成上下文」与「审查上下文」强制分离。
- **缺少该模式的风险**：作者模型在同一对话里对自己刚写的越权分支视而不见；合并权被「一键 Apply 全部建议」让渡。
- **抽象引入代价**：要维护独立 Reviewer 提示词、分诊 rubric（真高危 / 建议 / 误报）与人工合并门。
- **小规模最简替代方案**：单人小改 <80 行且无鉴权面时，可用新鲜只读会话 + 自检清单代替完整 Bugbot 流水线。
- **客观验收项**：
  - 独立会话先输出 3 句变更行为摘要，再逐条审计
  - 至少驳回 1 条不合理风格建议并写明理由
  - `git diff --shortstat` 与密钥扫描 exit 0 后方可合并
::::

::::slot{type="fact" ttlDays="120"}
- 工程模式自检四问：① 当前真实的变化点是什么？② 不用模式会坏在哪里？③ 引入抽象后新人读懂难度增加了多少？④ 现阶段能否先用更简单的纯函数替代？
- Coding Everything：合并权=闸③；独立评审轨迹=闸④。自审自=黑盒。
::::
:::

:::concept{id="m6-concept-case-clinic" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 真实工程案例诊所与迁移路径

#### CASE A · 3200 行夜间 PR 与 Log Injection
- **实际问题起点**：异步 Agent 一夜写出「重构日志 + 加导出」巨型 PR（约 3200 行），同会话自审全部绿灯；合入后发现请求头中的用户可控字段被直接拼进结构化日志，形成 Log Injection，并误改共享鉴权中间件。
- **系统构建产物**：强制「单 Issue → 单垂直切片 PR（建议 ≤350 行核心逻辑）」；独立 Code-Reviewer 会话；分诊 rubric；密钥三道防线（本地钩子 / CI / 轮换 SOP）。
- **客观核验方式**：
  ```bash
  git diff --shortstat origin/main...HEAD
  rg -n "(req\\.(headers|query)|userInput).*(log|logger)" $(git diff --name-only origin/main...HEAD)
  rg -n "(ghp_|sk-|BEGIN (RSA |OPENSSH )?PRIVATE KEY)" $(git diff --name-only origin/main...HEAD) && exit 1
  ```
- **当前边界与诚实限制**：课堂沙盘可演示分诊，不等于已在生产开启全自动合入；合并权必须留在人。

#### CASE B · Bugbot 误报风暴与「全盘 Apply」
- **实际问题起点**：规则过严导致 40+ 条风格告警淹没 2 条真竞态；学员一键全部 Apply，删掉了合法锁。
- **系统构建产物**：分诊表三列（真高危 / 可延后建议 / 有害误报）；误报须附「为何不是缺陷」一句；禁止关闭全仓扫描。
- **客观核验方式**：保留至少 1 条误报驳回记录；竞态相关单测仍红则禁止合入。
- **当前边界与诚实限制**：Bugbot 是辅助闸，不是合并主权。

#### CASE 03 · ECE-Brain · AI 会议系统与协作工程
- **实际问题起点**：会议讨论散落在即时消息；直接接通用聊天机器人会在错误议程插话、越权引用保密附件。
- **系统构建产物**：议程状态机 + AI 发言责任链 + Provider Adapter + 检索前权限过滤；配套失败场景回归集。
- **客观核验方式**：非法状态流转单测、越权拒答 Eval、多模型回退测试与教师边界 Review。
- **当前边界与诚实限制**：开源原型与实训沙盘；落地需补音频转写、鉴权映射与审计日志。

#### 跨场景迁移要点
- 巨型 PR 拆垂直切片；审查用新鲜上下文；密钥泄漏删 commit 不够必须轮换；外脑写回 `BUGBOT_REVIEW_CHECKLIST.md` / `ASYNC_AGENT_PR_HANDOFF.md`。
::::

::::slot{type="primer" audience="pm"}
**非技术背景同学**：盯三件事——PR 是否单一切面、谁有合并权、密钥/日志注入类红线是否由人签字关闭。
::::
:::
