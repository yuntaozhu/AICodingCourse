---
moduleId: m4
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m4-concept-production-runbook" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### M4 规则工程与 MCP 供应链安全检查单

- [ ] 仓库根目录 `AGENTS.md` 行数保持在 200 行以内，只写公共命令与目录禁区。
- [ ] `.cursor/rules/*.mdc` 仅保留最多 1 个全局基线，其余按 `globs` 精确匹配目录。
- [ ] `.cursor/mcp.json` 中不存在任何明文 `ghp_`、`sk-` 或数据库连接密码，统一使用 `${env:...}`。
- [ ] 活跃 MCP 工具数量控制在 4 个以内，所有 `write` 类工具均设 `requireApproval: true`。

```bash
# CI / Pre-Commit 自动阻止明文密钥或过多 alwaysApply 规则合入
rg -n "(ghp_|sk-|postgres://[^$])" .cursor/ && exit 1
node -e "const fs=require('fs'),p=require('path'); const files=fs.readdirSync('.cursor/rules'); if(files.filter(f=>fs.readFileSync(p.join('.cursor/rules',f),'utf8').includes('alwaysApply: true')).length>1) process.exit(1);"
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **AI 再次在生产接口跳过鉴权校验** | 检查 `.cursor/rules/` 内 `.mdc` 是否被删除或改写 | 规则文件生效条件 `globs` 与路由路径不匹配 | 修正规则通配路径并增加静态提交门禁 |
| **某只读分析助手误调用删除表工具** | 审计 MCP Server 工具注册清单与调用日志 | 写权限工具未与只读工具做账号权限隔离 | 拆除混合权限，改为只读 DB 账号配写操作确认弹窗 |
| **第三方仓库文本触发了未授权外部请求** | 检查工作区外连告警与系统提示标签日志 | 外部读取内容直接拼接进可执行指令上下文 | 包裹受控非可执行参考边界标签并禁用自动写权 |

### 生产可观测性信号（Telemetry Signals）
- **规则守恒度**：`.mdc` 核心安全基线被意外绕过次数、写操作 MCP 人工拒批比例。
- **门禁拦截率**：Pre-commit / CI 静态脚本拦截的违规提交次数。

### 上线前一分钟核心核对条目
- 确认写操作 MCP 均带有显式人工确认开关，且安全基线 `.mdc` 在版本库锁定受保护。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：①意图与权限 · ③决策与审批
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# 规则冲突审计
# MCP 最小特权核对
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：换代减法：不把 CoT 话术写进 .mdc；经验固化为边界与验收。
- **外脑**：`SOCRATIC_PACK.md`、`_source-kb/m4/links.md` · 链接库 `_source-kb/m4/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
