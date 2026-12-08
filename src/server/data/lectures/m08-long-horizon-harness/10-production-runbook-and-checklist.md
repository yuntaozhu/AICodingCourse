---
moduleId: m8
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m8-concept-production-runbook" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### M8 长程多代理 Harness 运维检查单

- [ ] 启动长程任务前已通过 `bash init.sh` 验证全仓基础构建和端口可用；
- [ ] `feature_list.json` 采用 JSON 格式维护，严禁任何步骤擅自减少数组条目数量；
- [ ] 并行编码代理全部处于各自的 `git worktree` 目录，互不写入公共配置目录；
- [ ] 上下文接近 60%–80% 已主动运行 ACC 压缩并写出交接摘要卡（Handoff Artifact）。

```bash
# 查看当前所有活跃 git worktree 与对应分支状态，合并后及时清理
git worktree list
# 完成并入主干后移除临时目录：git worktree remove ../wt-feature-a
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
