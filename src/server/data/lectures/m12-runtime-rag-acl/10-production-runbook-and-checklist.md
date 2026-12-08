---
moduleId: m12
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m12-concept-production-runbook" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### M12 运行时 RAG 与知识库安全核查单

- [ ] 检索主表启用了 `ENABLE` + `FORCE ROW LEVEL SECURITY` 且策略声明为 `AS RESTRICTIVE`；
- [ ] 所有会话隔离均放在事务内执行 `set_config('app.current_tenant_id', $1, true)`；
- [ ] 查询条件强制附带 `status = 'active'`，过期 Tombstone 文档绝对零召回；
- [ ] LLM Wiki 场景严格锁死 `raw/` 只读权限，周期性执行 Lint 巡检死链与矛盾；
- [ ] 输出层已挂载 `verifyCitationGrounding` 引用集合交集检验。

```sql
-- 核查 PostgreSQL 目标表是否已真正强制开启 RLS（应返回 relrowsecurity=true, relforcerowsecurity=true）
SELECT relname, relrowsecurity, relforcerowsecurity FROM pg_class WHERE relname = 'kb_chunks';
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
