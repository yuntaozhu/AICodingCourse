---
moduleId: m2
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m2-concept-production-runbook" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### M2 上下文洁净度巡检与防泄露配置清单

- [ ] 仓库根目录 `.cursorignore` 包含 `dist/`、`build/`、`coverage/`、`node_modules/` 与 `.env`；
- [ ] 项目保有简明 `index.md` 地图（<= 60 行），写明核心目录入口；
- [ ] 每次修改前通过 `rg` 核对动态字符串引用，不单靠自然语言搜索；
- [ ] 同一问题超过 3 轮未解决已触发 Scratchpad 重启窗口，不在污染会话死磕。

```bash
# 校验 .cursorignore 是否意外漏掉了敏感凭据文件
grep -qE '^\.env$' .cursorignore || { echo '[FAIL] .cursorignore 必须屏蔽真实 .env'; exit 1; }
grep -qE '^dist/?$' .cursorignore || echo '[WARN] 建议将 dist/ 加入 .cursorignore 降低噪音'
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
