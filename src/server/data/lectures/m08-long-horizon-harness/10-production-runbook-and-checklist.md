---
moduleId: m8
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m8-concept-production-runbook" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### M8 长程多代理 Harness 运维检查单

- [ ] 启动长程任务前已通过 `bash init.sh` 验证全仓基础构建和端口可用。
- [ ] `feature_list.json` 采用 JSON 格式维护，严禁任何步骤擅自减少数组条目数量。
- [ ] 并行编码代理全部处于各自的 `git worktree` 目录，互不写入公共配置目录。
- [ ] 上下文接近 60%–80% 已主动运行 ACC 压缩并写出交接摘要卡（Handoff Artifact）。

```bash
# 查看当前所有活跃 git worktree 与对应分支状态，合并后及时清理
git worktree list
# 完成并入主干后移除临时目录：git worktree remove ../wt-feature-a
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **长程任务跑到第 15 轮突然破坏早期约定** | 检查 JSONL 轨迹最后一次压缩前的内容 | 关闭或拖延 ACC 压缩导致关键约束被上下文挤出 | 调低 ACC 压缩触发阈值（60%–70%）并在每次交接保留不变量 |
| **两个并发修 Bug 代理写乱了同一个目录** | 检查进程工作路径是否共用同一主目录 | 未给并行代理分配独立的 `git worktree` | 立即清理冲突现场并为每个任务创建独立工作树 |
| **账本状态显示完成但实际上接口不能启动** | 运行独立验真脚本 `init.sh` 与日志完整性校验 | 用易被改写的 Markdown 充当任务列表且缺少执行哈希链 | 切换至严格 `feature_list.json` 并开启步进执行验证 |

### 生产可观测性信号（Telemetry Signals）
- **长程记忆保留率**：第 15+ 轮仍严格遵守初始 Guardrails 的测试占比。
- **并发隔离安全**：`git worktree` 零冲突合并率与 ACC 压缩后核心信息零丢失率。

### 上线前一分钟核心核对条目
- 确认所有长时间 Agent 任务均具备结构化状态账本、隔离工作树与阶段停机检查点。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：④追踪与理解
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# feature_list.json 校验
# init.sh 可复跑
# worktree 冲突检查
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：跨会话状态机；失忆删待办=无追踪。执行介质跃迁须声明边界。
- **外脑**：`init.sh`、`feature_list.json`、`_source-kb/m8/links.md` · 链接库 `_source-kb/m8/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
