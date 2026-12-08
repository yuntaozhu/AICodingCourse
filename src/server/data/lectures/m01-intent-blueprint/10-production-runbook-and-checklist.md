---
moduleId: m1
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m1-concept-production-runbook" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### M1 合并前检查清单与自动化白名单门禁

- [ ] 跨 2 个及以上文件改动已先在 Plan Mode 审阅影响列表；
- [ ] `Guardrails` 明确锁定了鉴权中间件、`package.json` 与生产配置目录；
- [ ] `git diff --stat` 修改文件数完全落入批准白名单内；
- [ ] 本地执行 `npx tsc --noEmit` 返回退出码 0，且附带至少 1 条异常输入断言。

```bash
# Git Pre-Commit 快速防越权校验脚本片段
CHANGED=$(git diff --cached --name-only)
echo "$CHANGED" | grep -E '^(src/server/middleware/auth\.ts|package\.json)$' && {
  echo '[BLOCK] 检测到越权修改受保护边界文件，请确认是否在本次 Plan 授权内。'; exit 1;
}
npx tsc --noEmit
```

#### 突发返工应急处理流程
1. 发现 AI 修改超过 5 个无关文件时，禁止继续在脏工作区追问修补；
2. 立即执行 `git checkout -- <非目标文件>` 恢复纯净起点；
3. 重新编写四段式契约缩小范围后再发起下一轮执行。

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
