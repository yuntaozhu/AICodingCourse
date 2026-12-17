---
moduleId: m5
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m5-concept-production-runbook" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### M5 客观 DoD 验收与防作弊执行规范

- [ ] 实现阶段冻结测试目录（如 `chmod a-w tests/` 或使用只读目录挂载）。
- [ ] 每次提交附带 3 项硬退出码验证：`npx tsc --noEmit`、`npm run lint`、`npm test`。
- [ ] Review 阶段物理分离查看 `tests/` Diff 与 `src/` Diff，核对无任何隐藏 `.skip`。
- [ ] 同类自愈失败达到 2–3 次即刻中止循环并输出报错指纹，绝不无限死循环重改。

```bash
# 验证本地所有检查通过且 tests/ 目录下不存在新增 skip 跳过断言
rg -n "\.(skip|only)\(" tests/ && exit 1
npx tsc --noEmit && npm run lint && npm test
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **CI 全绿但核心业务逻辑上线后直接报错** | 运行 `git log -p -n 3 -- tests/` | AI 补丁在修复时删除了关键断言或加上 `.skip` | 恢复原测试用例并在只读测试前提下重修源码 |
| **自愈脚本陷入连改 10 次仍失败的死循环** | 检查 Agent 修复循环步数日志 | 缺失最大重试上限（`maxRetries = 3`）导致盲改 | 立刻强制停机并把失败堆栈转交人工研判 |
| **局部单测通过但整站页面白屏崩溃** | 检查 E2E / 完整构建输出 | DoD 仅校验单文件而遗漏了整站类型与路由联动 | 补齐 `tsc --noEmit` 与核心主流程验证脚本 |

### 生产可观测性信号（Telemetry Signals）
- **自愈效率**：一次修复达标率（FTF）与超过 3 轮触发人工停机介入的比例。
- **测试资产完整性**：测试断言增删比例与 `.skip` 零新增合规记录。

### 上线前一分钟核心核对条目
- `git diff tests/` 为零非授权放宽，完整类型检查与自动化用例全部以退出码 0 结束。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：②反馈与验真
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# npm test（断言不可被改）
# 独立 verify 脚本 exit code
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：双半区测功机：新旧模型同题回归；冷却后脱 AI 口述边界。
- **外脑**：`kb-m5-dod-anti-cheat.md`、`_source-kb/m5/links.md` · 链接库 `_source-kb/m5/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
