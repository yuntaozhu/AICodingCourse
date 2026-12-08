---
moduleId: m4
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m4-concept-production-runbook" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### M4 规则工程与 MCP 供应链安全检查单

- [ ] 仓库根目录 `AGENTS.md` 行数保持在 200 行以内，只写公共命令与目录禁区；
- [ ] `.cursor/rules/*.mdc` 仅保留最多 1 个全局基线，其余按 `globs` 精确匹配目录；
- [ ] `.cursor/mcp.json` 中不存在任何明文 `ghp_`、`sk-` 或数据库连接密码，统一使用 `${env:...}`；
- [ ] 活跃 MCP 工具数量控制在 4 个以内，所有 `write` 类工具均设 `requireApproval: true`。

```bash
# CI / Pre-Commit 自动阻止明文密钥或过多 alwaysApply 规则合入
rg -n "(ghp_|sk-|postgres://[^$])" .cursor/ && exit 1
node -e "const fs=require('fs'),p=require('path'); const files=fs.readdirSync('.cursor/rules'); if(files.filter(f=>fs.readFileSync(p.join('.cursor/rules',f),'utf8').includes('alwaysApply: true')).length>1) process.exit(1);"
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
