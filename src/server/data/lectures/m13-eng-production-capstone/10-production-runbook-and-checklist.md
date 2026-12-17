---
moduleId: m13-eng
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m13-eng-concept-production-runbook" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### M13-Eng 生产上线终极运维 Runbook

- [ ] 已完成本地 `npx tsc --noEmit && npm run lint && npm test` 且包含至少 1 条冻结 OOD 失败轨迹 Replay 测试。
- [ ] 5 类混沌异常（429 切换备选模型、MCP 超时安全返回、Tombstone 空结果拒答、80% 压缩、maxSteps 熔断）全部验证优雅降级。
- [ ] MCP 成功响应省略 `error` 键（防 Promptfoo `error: null` 误报为 Span 故障）。
- [ ] 通过 `.github/workflows/dod-check.yml` 独立 Runner 获取 OIDC 执行背书，并生成最终 `Typst` PDF 交付手册。

```bash
# 一键运行全部工程质量、红队与手册构建前校验
npx tsc --noEmit && npm test && echo "[READY] 可推送分支触发 GitHub Actions OIDC 背书"
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **相同代码与提示连续跑三次 Eval 有一次突然挂掉** | 对比三次执行的检索结果与轨迹中间输出 | 边界条件脆弱，模型单次采样输出恰好跌破稳定阈值 | 用 `Pass@3` 替代单次通过标准，定位脆弱规则并收紧断言 |
| **本地验证全绿但云端 CI Eval 报告找不到工具执行结果** | 检查 CI 环境依赖配置、密钥域与 Runner 运行权限 | 依赖本地未上传的硬编码文件或环境差距 | 补全隔离环境初始化步骤，在无头 CI Runner 重现并修绿 |
| **提交的交付产物报告哈希与 CI 实际运行记录不一致** | 校验 OIDC 签发的构建证据签名与提交 Commit ID | 手工修改报告数值或混入未同步分支构建包 | 全部退回重跑，只采信 CI 自动生成的签名校验报告 |

### 生产可观测性信号（Telemetry Signals）
- **双层 Eval 核心水位**：检索层 Recall / Precision 指标、轨迹层 `Pass@3` 稳定通过率。
- **交付可信度**：带 OIDC 防篡改证据校验通过的候选发布包比例。

### 上线前一分钟核心核对条目
- 确认所有发布候选均拥有带 Commit 锚点的 OIDC CI 验收包，且 `Pass@3` 与负向越权测试全绿。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：②反馈与验真 · ④追踪与理解
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# 混沌演练退出码
# Replay 哈希链
# Typst/手册导出
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：双半区测功机结业；Demo→生产雪崩防控；冷却脱 AI 复测。
- **外脑**：`capstone-eng-handoff.md`、`_source-kb/m13-eng/links.md` · 链接库 `_source-kb/m13-eng/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
