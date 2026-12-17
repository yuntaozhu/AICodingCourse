---
moduleId: m2
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m2-concept-production-runbook" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### M2 上下文洁净度巡检与防泄露配置清单

- [ ] 仓库根目录 `.cursorignore` 包含 `dist/`、`build/`、`coverage/`、`node_modules/` 与 `.env`。
- [ ] 项目保有简明 `index.md` 地图（<= 60 行），写明核心目录入口。
- [ ] 每次修改前通过 `rg` 核对动态字符串引用，不单靠自然语言搜索。
- [ ] 同一问题超过 3 轮未解决已触发 Scratchpad 重启窗口，不在污染会话死磕。

```bash
# 校验 .cursorignore 是否意外漏掉了敏感凭据文件
grep -qE '^\.env$' .cursorignore || { echo '[FAIL] .cursorignore 必须屏蔽真实 .env'; exit 1; }
grep -qE '^dist/?$' .cursorignore || echo '[WARN] 建议将 dist/ 加入 .cursorignore 降低噪音'
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **Model 反复修复早已废弃的旧文件** | 检查上下文输入中的文件路径是否带 `dist/` | `.cursorignore` 遗漏编译输出目录 | 补全忽略规则并重开清洁会话 |
| **重命名字段后前端界面仍报错 400** | `rg` 检索动态模板字符串路径 | 语义检索漏检字符串拼接路由调用点 | 用正则搜索补改动态路由映射 |
| **会话连续 4 轮打转且开始漏掉早期禁令** | 检查当前对话已占上下文比例 | 失效错误日志堆满窗口引发注意力衰减 | 把进度凝练进 4 行 `Scratchpad.md` 并新开会话 |

### 生产可观测性信号（Telemetry Signals）
- **上下文信噪比**：单次会话喂入有效源码行占比与无用构建日志截断次数。
- **会话重启纪实**：单对话未收敛轮次触发 3 轮硬切换开关的遵守率。

### 上线前一分钟核心核对条目
- 已确认 `.cursorignore` 屏蔽构建目录与真实 `.env`，且未泄露硬编码凭据。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：①意图与权限
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# 统计 @ 文件总 Token 估算
# 核对 .cursorignore 生效
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：高信噪上下文=权限与意图输入，非塞越多越好。
- **外脑**：`CONTEXT_HANDOFF_SUMMARY.md`、`_source-kb/m2/links.md` · 链接库 `_source-kb/m2/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
