---
moduleId: m6
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m6-concept-production-runbook" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### M6 后台 PR 合并准入门禁与审查清单

- [ ] 严禁后台 Agent 直接向 `main` 推送提交；所有改动走独立 `feat/*` 分支；
- [ ] 单 PR 净增核心逻辑尽量控制在 350 行以内，超过规模先拆 PR；
- [ ] PR 审查启用独立会话，先用 3 句话概括信任边界变化再逐条排查 Log Injection 与密钥泄漏；
- [ ] AI 建议删除既有锁或校验逻辑时，人类审查者须对照 ADR 确认不是误报。

```bash
# PR Diff 规模快速检查与密钥扫描命令
git diff --shortstat origin/main...HEAD
rg -n "(ghp_|sk-|PRIVATE KEY)" $(git diff --name-only origin/main...HEAD) && exit 1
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
