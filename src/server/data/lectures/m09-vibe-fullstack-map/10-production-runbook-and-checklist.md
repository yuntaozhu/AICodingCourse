---
moduleId: m9
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m9-concept-production-runbook" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### M9 全栈上线前环境与事务排查检查单

- [ ] 浏览器 DevTools 确认静态产物中没有任何 `DATABASE_URL`、`WEBHOOK_SECRET` 等服务端变量；
- [ ] 开发态通过同源代理转发 `/api/*` 或后端显式校验 White-List Origin；
- [ ] 跨表更新（扣减配额 + 创建资源）全部包裹在 `BEGIN ... COMMIT / ROLLBACK` 事务块内；
- [ ] 数据库连接池禁止使用不带 `LOCAL` 作用域的 `SET` 命令。

```bash
# 排查构建产物是否意外把服务端密钥打进客户端静态 js
rg -n "(DATABASE_URL|STRIPE_SECRET|SESSION_SECRET)" dist/assets/ && exit 1 || echo "[OK] 客户端打包干净"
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
