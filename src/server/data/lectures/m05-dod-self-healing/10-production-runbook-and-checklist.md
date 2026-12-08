---
moduleId: m5
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m5-concept-production-runbook" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### M5 客观 DoD 验收与防作弊执行规范

- [ ] 实现阶段冻结测试目录（如 `chmod a-w tests/` 或使用只读目录挂载）；
- [ ] 每次提交附带 3 项硬退出码验证：`npx tsc --noEmit`、`npm run lint`、`npm test`；
- [ ] Review 阶段物理分离查看 `tests/` Diff 与 `src/` Diff，核对无任何隐藏 `.skip`；
- [ ] 同类自愈失败达到 2–3 次即刻中止循环并输出报错指纹，绝不无限死循环重改。

```bash
# 验证本地所有检查通过且 tests/ 目录下不存在新增 skip 跳过断言
rg -n "\.(skip|only)\(" tests/ && exit 1
npx tsc --noEmit && npm run lint && npm test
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
