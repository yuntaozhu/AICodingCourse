---
moduleId: m13-eng
chapterTitle: "07 · 验收标准、资产交付与教师指南"
---

:::concept{id="m13-eng-concept-rubric-handoff" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 五维工程验收标准（Rubric）

| 评审维度 | 通过标准 | 客观证据 | 红线警示（一票否决） |
| :--- | :--- | :--- | :--- |
| **运行时系统与安全底线完备度** | 交付带真实服务端 ACL Pre-filter、Tombstone 淘汰、引用锚点与预算熔断的可运行服务与测试。 | 源码仓库、测试代码及命令行全绿运行证据。 | 仅在前端硬编码 mock 对话或靠 Prompt 约束权限。 |
| **双层 Eval 客观验收证明** | 分别报告检索侧（0 越权、0 过期、Recall@K）与端到端侧（工具准确率、忠实度、熔断测试）指标。 | ENG_CAPSTONE_DELIVERY.md 双层 Eval 评测表与无篡改测试输出。 | 只有几张正向对话截图而无对抗测试与回归数据。 |
| **长期演进 Coding Harness 归档** | 项目保留精简 AGENTS.md、作用域 .mdc、初始化自检与可重复 CI/本地验证门禁命令。 | 仓库 Harness 配置文件清单与 Runbook。 | 为赶工期临时删掉规则、类型校验或跳过测试。 |

### 可带走工程资产与三层笔记导出清单

- **可带走资产 1**：完整可运行工程模板（含 `.github/workflows/dod-check.yml`、`promptfooconfig.yaml` 与 Replay 用例）；
- **可带走资产 2**：由 `Typst` 自动装订的企业级浅色 PDF 工程交付与运维 Runbook 手册。

### 本模块标准交付物模板（`ENG_CAPSTONE_DELIVERY.md` · M13-Eng 生产级 Agent、Harness 与运行时 KB 工程 Capstone 交付单）

```markdown
## 1. 可运行系统与 Harness 护栏验收
- [ ] 长程开发期已通过 init.sh + Worktree 隔离 + 5 类 Coding Harness 检查
- [ ] 运行时 KB 已实施数据库/索引级 tenantId + role + active pre-filter（附单测退出码 0）

## 2. 双层 Eval 实测证据（严禁仅凭 3 条正向 Demo 过关）
- 检索侧 Eval: Recall@K 达标 ｜ 跨租户越权探针命中 = 0 ｜ 过期 Tombstone 召回 = 0
- Agent 端到端 Eval: 预算超限 maxSteps 熔断通过 ｜ 写操作 HITL 挂起通过 ｜ 忠实度校验通过
- 验证命令: npm run lint && npx tsc --noEmit && npm test
```
::::

::::slot{type="fact" ttlDays="120"}
### 多课时授课节奏建议

| 授课模式 | 建议时长 | 重点推进路线 |
| :--- | :--- | :--- |
| **双课时 (90m)** | 90 分钟 | 工程 Capstone 验收全图景 + 双层 Eval 实战拆分（KB 检索层 vs 端到端轨迹）+ Harness 五要素回顾 + 综合答辩指导。 |
| **短讲座 (50m)** | 50 分钟 | 精讲为什么工程 Capstone 禁止“只演 3 条对话 Demo”，必须提供零越权/零过期探针与可重复命令行退出码。 |
| **工作坊 (60m)** | 60 分钟 | 在工作坊组装 ENG_CAPSTONE_DELIVERY.md 验收清单，现场跑通检索指标、越权探针与熔断断言测试。 |
| **研讨复盘 (30m)** | 30 分钟 | 评审典型的工程失败模式：测试作弊凑高 Eval 分、单层聚合指标掩盖检索故障、长期维护缺 Harness 退化。 |
| **自主学习** | 60 分钟 | 完成 M13-Eng 综合单元与双层 Eval 交付清单 + 4 道最终工程校验测验。 |
::::
:::

:::teacher{id="m13-eng-teacher-script" duration="120m" only="instructor"}
### 教师演示：从混沌压测到 Typst 交付手册装订
1. **Step 1（0–20m）**：当堂手动把上游接口打成 429 并把全部制度条目标成 `deprecated`，要求学员系统演示优雅降级与诚实拒答，不准报 500 或瞎编条文。
2. **Step 2（20–45m）**：示范如何把今天抓住的一条故障 JSONL 轨迹冻结为 `tests/replay-*.test.ts` 回归集，保证团队永不再犯相同错误。
3. **Step 3（45–90m）**：带领检查 `.github/workflows/dod-check.yml` 跑通 OIDC 执行背书，并调用导出接口生成 `Typst` 结业架构手册。
:::
