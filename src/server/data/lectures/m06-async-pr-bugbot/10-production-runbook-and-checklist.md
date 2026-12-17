---
moduleId: m6
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m6-concept-production-runbook" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### M6 后台 PR 合并准入门禁与审查清单

- [ ] 严禁后台 Agent 直接向 `main` 推送提交。所有改动走独立 `feat/*` 分支。
- [ ] 单 PR 净增核心逻辑尽量控制在 350 行以内，超过规模先拆 PR。
- [ ] PR 审查启用独立会话，先用 3 句话概括信任边界变化再逐条排查 Log Injection 与密钥泄漏。
- [ ] AI 建议删除既有锁或校验逻辑时，人类审查者须对照 ADR 确认不是误报。

```bash
# PR Diff 规模快速检查与密钥扫描命令
git diff --shortstat origin/main...HEAD
rg -n "(ghp_|sk-|PRIVATE KEY)" $(git diff --name-only origin/main...HEAD) && exit 1
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **合入大体积 PR 后多个边缘接口连环报错** | 查看该 PR 涉及文件总数与行数 | 混杂架构调整与多模块需求，审阅走过场 | 立即回滚并按垂直切片拆成独立小 PR 重提 |
| **Bugbot 未指出竞态问题导致并发出错** | 检查仓库 Bugbot 规则覆盖维度 | 仅做了语法与命名规则检查，缺并发与权限模板 | 补充异步幂等与权限边界提示至自定义规则库 |
| **并行开发两个分支合并时发生配置覆盖** | 执行 `git log --merge -p` 排查合并冲突 | 多代理同时修改了同一个共享 Schema 文件 | 设立单分支独占 Schema 约定并按顺序合并 |

### 生产可观测性信号（Telemetry Signals）
- **PR 体积控制**：单个合并请求平均更改行数（目标 `<= 250` 行）与跨越目录数。
- **机器复核命中率**：Bugbot 提前拦下的真实安全或空指针缺陷比例。

### 上线前一分钟核心核对条目
- 确认当前待合并 PR 为单个聚焦切面，Bugbot 高危红线提示已全部消解并留档记录。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：③决策与审批 · ④追踪与理解
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# git diff --shortstat
# 密钥扫描 rg
# 独立会话审查清单
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：自审自=黑盒；独立评审上下文才是闸④证据。
- **外脑**：`BUGBOT_REVIEW_CHECKLIST.md`、`ASYNC_AGENT_PR_HANDOFF.md`、`_source-kb/m6/links.md` · 链接库 `_source-kb/m6/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
