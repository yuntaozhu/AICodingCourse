---
moduleId: m11
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m11-concept-production-runbook" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### M11 Agent 蓝图评审准出清单

- [ ] 已对照 Anthropic 五模式证明确实需要动态编排，而非简单表单或路由脚本。
- [ ] 具备成对的 Data PRD（来源、更新频次、PII 敏感等级、权限键）与 Prompt PRD（工具预算、拒答规则）。
- [ ] 全部写工具与跨系统 A2A 委派均设有明确 HITL 人工审批门与应急停机开关。
- [ ] 确认未试图用模型微调代替动态变动的政策与实时知识。

```bash
# 快速检查前端产品需求文档是否包含必检两张 PRD 核心字段
rg -n "Data PRD|Prompt PRD|HITL|maxSteps" docs/blueprints/ || echo "[WARN] 请补全双 PRD 字段"
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **Agent 卡死在一个报错工具里连续调用数十次** | 查看轨迹日志中的工具连续调用次数与步数计数 | 状态图缺少单步预算 `maxSteps` 或同类报错去重退出 | 强行中止运行，设定硬步数上限与连续报错停机分支 |
| **外部网页或用户输入诱使 Agent 执行了删改操作** | 回放上下文注入点与高危工具触发前的权限检查记录 | 未区分普通资料与可执行命令，且高危写操作无确认闸门 | 加上非可执行参考标签隔离，所有写操作接入 `preview -> approve` 闸门 |
| **人工点确认超时导致整个后端请求阻塞挂死** | 检查 HITL 异步挂起与状态持久化存储 | 采用同步 HTTP 长挂等待审批而不是状态机异步挂起恢复 | 改为持久保存草稿状态并返回待审编号，批准后再异步继续 |

### 生产可观测性信号（Telemetry Signals）
- **执行安全性**：单次任务命中 `maxSteps` 保护占比、高危动作人工二次拦截率。
- **状态可靠性**：`pause -> preview -> approve -> commit` 断点恢复成功率。

### 上线前一分钟核心核对条目
- 验证刻意输入注入指令时，Agent 仅停留在安全建议态，任何写操作绝不未经人手批准自动执行。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：③决策与审批
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# 签收表字段齐全
# Pilot 决策树走通
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：无代码也守主权；预制蓝图诚实边界。
- **外脑**：`agent-blueprint-signoff.md`、`_source-kb/m11/links.md` · 链接库 `_source-kb/m11/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
