---
moduleId: m1
chapterTitle: "07 · 验收标准、资产交付与教师指南"
---

:::concept{id="m1-concept-rubric-handoff" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 五维工程验收标准（Rubric）

| 评审维度 | 通过标准 | 客观证据 | 红线警示（一票否决） |
| :--- | :--- | :--- | :--- |
| **范围可控性** | 明确指定目标修改入口并显式列出至少 2 项禁触碰文件或行为边界。 | 蓝图文本中的 Context 与 Guardrails 段落 + 修改后 `git diff --stat`。 | 出现“顺便优化整个项目/相关代码全部改写”等无界描述。 |
| **可观察验收标准** | 给出至少 1 条可执行命令或客观测评点，明确成功与失败判定证据。 | 蓝图 DoD 段（如 `npx tsc --noEmit`、接口状态码与异常输入断言）。 | 仅写“页面好看、功能正常工作、没报错就行”。 |
| **人工审查与决策留痕** | 记录人主动删减或修正 AI 首轮计划中至少 1 处过度设计的决策依据。 | 对比首轮 AI 提案与最终放行清单的调整说明。 | 未阅读 AI 输出的计划清单就直接全选 Accept。 |

### 可带走工程资产与三层笔记导出清单

- **可带走资产 1**：项目根目录 `.cursor/plans/blueprint-template.md` 四段式契约模板；
- **可带走资产 2**：三层认识论笔记（栏 1：METR/DORA 数据与书籍页码；栏 2：你的 Prior 假设与失误复盘；栏 3：`SnapshotHash` 与 `git diff --stat` 输出）。
::::

::::slot{type="fact" ttlDays="120"}
### 多课时授课节奏建议

| 授课模式 | 建议时长 | 重点推进路线 |
| :--- | :--- | :--- |
| **双课时 (90m)** | 90 分钟 | 完整讲授范式演进 + 现场故意翻车演示 + Lab 01 分组演练 + 蓝图互评 + 测验复盘。 |
| **短讲座 (45m)** | 45 分钟 | 聚焦“一句话盲写 vs Plan 四段式”对比与翻车现场演示，现场带过 Lab 01 最小练习。 |
| **工作坊 (40m)** | 40 分钟 | 跳过概念背景，直接拿各自真实功能需求用 Plan 蓝图模板改写并交换做 DoD 挑刺。 |
| **研讨复盘 (30m)** | 30 分钟 | 剖析 2 份过往因为指令模糊导致的返工 PR，现场补齐禁改边界与验收命令。 |
| **自主学习** | 30 分钟 | 按完整验证流程工作台 01–04 标签顺序学习，在 Lab 01 跑通 100 分审计后完成 4 道巩固题。 |
::::
:::

:::teacher{id="m1-teacher-script" duration="90m" only="instructor"}
### 教师 3 步故意翻车演示台本
1. **Step 1（0–15m 故意翻车）**：在 Agent Mode 对 `workspace-ticket-kb` 直接发送模糊请求，刻意不切 Plan Mode，当场打开 `git diff --stat` 展示 `auth.ts` 与 `package.json` 被私自改写。
2. **Step 2（15–30m 加锁收敛）**：只 `@` 目标路由与 schema 两个文件，写明禁改 `auth.ts`，在 Plan 列表中手动删除第 3 个无关文件后再执行写入。
3. **Step 3（30–45m 命令验真）**：终端执行 `npx tsc --noEmit && git diff --stat`，确认 `auth.ts` 为 0 行变动后转入 Lab 01。
- **45m/30m 裁剪**：45m 保留 METR 反直觉数据与 Step 1–3；30m 直接带学员审查自己仓库的返工 Diff。
:::
