---
moduleId: m13-eng
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m13-eng-concept-production-runbook" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### M13-Eng 生产上线终极运维 Runbook

- [ ] 已完成本地 `npx tsc --noEmit && npm run lint && npm test` 且包含至少 1 条冻结 OOD 失败轨迹 Replay 测试；
- [ ] 5 类混沌异常（429 切换备选模型、MCP 超时安全返回、Tombstone 空结果拒答、80% 压缩、maxSteps 熔断）全部验证优雅降级；
- [ ] MCP 成功响应省略 `error` 键（防 Promptfoo `error: null` 误报为 Span 故障）；
- [ ] 通过 `.github/workflows/dod-check.yml` 独立 Runner 获取 OIDC 执行背书，并生成最终 `Typst` PDF 交付手册。

```bash
# 一键运行全部工程质量、红队与手册构建前校验
npx tsc --noEmit && npm test && echo "[READY] 可推送分支触发 GitHub Actions OIDC 背书"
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
