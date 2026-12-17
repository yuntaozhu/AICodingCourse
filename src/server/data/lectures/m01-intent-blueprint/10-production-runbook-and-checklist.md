---
moduleId: m1
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m1-concept-production-runbook" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### M1 合并前检查清单与自动化白名单门禁

- [ ] 跨 2 个及以上文件改动已先在 Plan Mode 审阅影响列表。
- [ ] `Guardrails` 明确锁定了鉴权中间件、`package.json` 与生产配置目录。
- [ ] `git diff --stat` 修改文件数完全落入批准白名单内。
- [ ] 本地执行 `npx tsc --noEmit` 返回退出码 0，且附带至少 1 条异常输入断言。

```bash
# Git Pre-Commit 快速防越权校验脚本片段
CHANGED=$(git diff --cached --name-only)
echo "$CHANGED" | grep -E '^(src/server/middleware/auth\.ts|package\.json)$' && {
  echo '[BLOCK] 检测到越权修改受保护边界文件，请确认是否在本次 Plan 授权内。'; exit 1;
}
npx tsc --noEmit
```

#### 突发返工应急处理流程
1. 发现 AI 修改超过 5 个无关文件时，禁止继续在脏工作区追问修补。
2. 立即执行 `git checkout -- <非目标文件>` 恢复纯净起点。
3. 重新编写四段式契约缩小范围后再发起下一轮执行。

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **Agent 未请示直接修改 5+ 文件** | `git diff --stat` | 缺少 Guardrails 文件白名单或跨目录蔓延 | 立刻回滚白名单外文件，重拟四段式切片再执行 |
| **新接口返回 200 但跳过空值校验** | `curl -X POST` 传入空 JSON | DoD 仅检查正常路径未测负向输入 | 补写 Zod 校验与 400 负向用例 |
| **意外新增未经审批的第三方 npm 包** | `git diff package.json` | 提示词未声明依赖冻结条款 | 恢复 `package.json` 与锁文件，删去多余引用 |

### 生产可观测性信号（Telemetry Signals）
- **变更规模与健康度**：单次任务涉及文件数（建议不超过 3 个）、白名单外文件回滚率。
- **契约完整性**：Plan 阶段书面列出禁止触碰区与退出码 DoD 的执行覆盖率。

### 上线前一分钟核心核对条目
- `git diff --name-only` 全部命中约定白名单，且 `npx tsc --noEmit` 退出码为 0。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：①意图与权限 · ③决策与审批
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# npx tsc --noEmit
# npm test
# git diff --stat
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：规格=方向盘；只锁边界与验收，不锁思考路径。
- **外脑**：`PLAN_SPEC_TEMPLATE.md`、`_source-kb/m1/links.md` · 链接库 `_source-kb/m1/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
