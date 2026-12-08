---
moduleId: m11
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m11-concept-production-runbook" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### M11 Agent 蓝图评审准出清单

- [ ] 已对照 Anthropic 五模式证明确实需要动态编排，而非简单表单或路由脚本；
- [ ] 具备成对的 Data PRD（来源、更新频次、PII 敏感等级、权限键）与 Prompt PRD（工具预算、拒答规则）；
- [ ] 全部写工具与跨系统 A2A 委派均设有明确 HITL 人工审批门与应急停机开关；
- [ ] 确认未试图用模型微调代替动态变动的政策与实时知识。

```bash
# 快速检查前端产品需求文档是否包含必检两张 PRD 核心字段
rg -n "Data PRD|Prompt PRD|HITL|maxSteps" docs/blueprints/ || echo "[WARN] 请补全双 PRD 字段"
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **越权改动/接口异常放行** | `git diff --stat HEAD~1` | 修改超出批准白名单或跳过鉴权检查 | 回滚最近提交或临时收紧权限白名单 |
| **重复入账或并发状态错乱** | 检查数据库唯一索引冲突日志 | 先查后插未设唯一锁或连接池串租户 | 补加唯一索引与事务内 `set_config(..., true)` |
| **Agent 超预算或幻觉引用** | 检查 JSONL `maxSteps` 与引用编号 | 上下文超时未压缩或未做集合交集校验 | 触发步数熔断并开启低置信度统一拒答 |

### 生产可观测性信号（Telemetry Signals）
- **静态与变更健康**：单 PR 变更文件数、测试文件非预期修改告警次数、类型检查通过率；
- **运行时稳定性**：上游 429 降级触发频率、拒绝无据引用比例、人工 HITL 审批响应耗时。
::::

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 的意义在于把人工记忆转化为自动拦截门槛；一旦触发红灯，先查找具体违规行再修改，绝不关闭检测脚本强行提交。
::::
:::
