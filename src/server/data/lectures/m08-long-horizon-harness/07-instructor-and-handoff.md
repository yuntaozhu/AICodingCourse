---
moduleId: m8
chapterTitle: "07 · 验收标准、资产交付与教师指南"
---

:::concept{id="m8-concept-rubric-handoff" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 五维工程验收标准（Rubric）

| 评审维度 | 通过标准 | 客观证据 | 红线警示（一票否决） |
| :--- | :--- | :--- | :--- |
| **五类 Harness 完备度** | 交付物明确覆盖指令、范围与权限、工具与环境、状态与交接、验证与反馈五类配置。 | LONG_HORIZON_HARNESS_RUNBOOK.md 及 init.sh / feature_list.json 骨架。 | 只写了一段系统提示词，缺少目录范围锁、状态持久化或验证命令。 |
| **并发与状态防丢机制** | 列出互不重叠的 Worktree 目录所有权及含不可破坏契约的 ACC 交接卡。 | Worktree 分区表与 ACC 交接摘要。 | 多 Agent 同目录混改且无任何状态锚点。 |
| **边界清晰与客观验证** | 清晰区分 M6 异步 PR 与 M12 运行时 Agent，提供可重复构建与测试退出码 0 证据。 | 本地验证命令记录与可选原型迁移检查单。 | 只依赖对话自述“已完成”而未执行全量回归测试。 |
| **坏味道识别与反过度抽象判断（Stage 1 试点）** | 能识别跨会话上下文漂移或目录写冲突坏味道，用检查点交接与克制事件解耦替代重型持久化总线，并写出触发升级阈值。 | ACC 检查点交接演练与反过度抽象边界声明。 | 只有单一调用调用路径却搭建全局异步 EventBus 导致执行顺序不可追踪。 |

### 可带走工程资产与三层笔记导出清单

- **可带走资产 1**：`init.sh` + `feature_list.json` 长程项目脚手架。
- **可带走资产 2**：跨会话 `Handoff Artifact` 交接单模板与 `AgentAuditRecord` 哈希链结构定义。

### 本模块标准交付物模板（`LONG_HORIZON_HARNESS_RUNBOOK.md` · M8 长程 Coding Harness 五要素装配与多 Worktree 交接卡）

```markdown
## 系统五类长程 Coding Harness 装配清单
1. 指令（Instruction）: 锁定本轮单切片契约与禁止修改目录
2. 范围与权限（Scope & Permission）: Plan 模式 Schema Gating + Git Worktree 目录所有权隔离（agent-a -> src/server/**，agent-b -> src/components/**）
3. 工具与环境（Tools & Environment）: bash init.sh 幂等环境自检 + Lazy MCP 按需挂载
4. 状态与交接（State & Handoff）: feature_list.json（JSON 状态锚点，passes 只读验收）+ ACC 压缩摘要（保留未解报错与路径边界）
5. 验证与反馈（Verification & Feedback）: 3-Nudge 错因分流 + npm run lint && npx tsc --noEmit && npm run build

## 可选参考场景：原型工程化三步迁移
- 仅在迁入 AI Studio 原型时执行：拆 types/api/ui -> 补 Zod 与单测 -> 替换 Mock 为受控接口

## Stage 1 模式与交接反过度抽象说明
- 状态锚点模式: （说明 ACC 检查点与 feature_list.json 如何替代重型状态中间件）
- 为何暂不引入全局 Pub-Sub 总线: （写明旁路订阅消费者触发条件）
```

### 三层认识论笔记导出模板（直接同步至个人学习档案）

```markdown
# M8 认识论三栏复盘记录
## 栏 1 · 外部权威引证（不可与个人猜测混淆）
- 关联原典/实证：[填入本模块 bookId P.xx 与关键实证数字]

## 栏 2 · 个人 Prior 假设与反思纠偏
- 课前直觉预测：[填写提交前判断]
- 推翻或印证点：[写明实操后发现的偏差]

## 栏 3 · 实证运行结果（不可伪造）
- SnapshotHash / 退出码 / git diff --stat：[贴入真实校验输出]
```

### 90 分钟双课时精密推进节奏与学员卡壳 Q&A

| 课堂阶段 | 时间窗 | 教师核心动作 | 学员产出 |
| :--- | :--- | :--- | :--- |
| **1. 先验撞击** | 00–12m | 展示盲写或边界失守事故，锁死 `:::hook` 投票 | 提交个人直觉预测 |
| **2. 故意翻车** | 12–28m | 现场演示 3 步失控或故障实例，引导口述原因 | 圈出越界点或风险步骤 |
| **3. 契约实验** | 28–60m | 对照标准演进路径并在沙盒或本地完成 3 阶段实验 | 取得校验绿灯与 `SnapshotHash` |
| **4. 尸检交付** | 60–90m | 完成 `:::parsons` 与 `:::reverse-teach`，导出资产清单 | 保存三层笔记与交付模板 |

**学员高频卡壳引导问答**：
- **本课带教重点**：现场演练第 15 轮失忆事故，对比 `feature_list.json` + ACC 压缩与 `git worktree` 并行隔离。
- **问：用 Markdown 待办清单让 AI 自己勾 `[x]` 有什么问题？** 答：长程任务进入十几轮后，模型更容易顺手改动或提前勾选尚未跑过验证的 Markdown 行。JSON 账本配合状态机校验才能杜绝跳项。
- **问：开两个终端在同一个目录跑两个 Agent 会怎样？** 答：两个 Agent 会互相覆盖未保存文件并污染 Git 暂存区，导致测试红灯找不到责任方。并行开发必须一人一个独立的 `git worktree` 目录。
- **问：ACC 压缩触发在 60%–80% 之间怎么取舍？** 答：规则约束特别多的仓库建议在 60%–70% 之间提前提炼交接摘要并保留核心不变量，避免接近极限才仓促截断。
::::



### Coding Everything · 外脑写回与人拍板（CE_CONTROL_CONSOLE）

- **人不可委派**：`feature_list 单项推进`、`worktree 隔离`、`handoff 哈希链是否完整`
- **本模块外脑/artefact 文件名**：`init.sh`、`feature_list.json`、`_source-kb/m8/links.md`
- **源知识库**：见 `_source-kb/m8/links.md` 与 `MANIFEST.json`（OA/官方可本地打开；商业书与付费论文仅 URL）

::::slot{type="fact" ttlDays="120"}
### 多课时授课节奏建议

| 授课模式 | 建议时长 | 重点推进路线 |
| :--- | :--- | :--- |
| **双课时 (90m)** | 90 分钟 | 五类统一 Harness 体系映射 + 弱 vs 强长程 Harness 对照 + init.sh / feature_list.json 实操 + Worktree 多 Agent 隔离 + Lab 06 演练。 |
| **短讲座 (45m)** | 45 分钟 | 精讲为什么长会话后半段必定遗忘禁令，以及用状态锚点 + ACC 摘要 + Worktree 物理隔离稳定长程编码。 |
| **工作坊 (45m)** | 45 分钟 | 现场为一个多模块任务编写 init.sh 与 feature_list.json，并在 Lab 06 演练强长程 Harness 与 ACC 交接压缩。 |
| **研讨复盘 (30m)** | 30 分钟 | 辨析 M6 异步 Issue-to-PR、M8 长程 Coding Harness 与 M12 运行时 Agent 应用三层边界，复盘原型迁移可选场景。 |
| **自主学习** | 40 分钟 | 完成 M8 完整验证流程工作台 + Lab 06 长程 Harness 对照演练 + 3 道系统边界测验。 |
::::
:::

:::teacher{id="m8-teacher-script" duration="90m" only="instructor"}
### 教师演示：划清 M8 与 M6 / M12 的边界
1. **Step 1（0–15m）**：用一段真实超长对话展示模型如何把未完成的 Markdown 条目改为已完成，引出 `feature_list.json` 的硬约束设计。
2. **Step 2（15–30m）**：现场创建两个 `git worktree` 演示并行隔离开发，展示在其中一个分支改坏代码不会污染主分支。
3. **Step 3（30–45m）**：清晰说明 M8 讲的是“长程编码控制与自建 Harness 循环”，区别于 M6 的云端异步 PR 与 M12 的业务知识库产品。
:::
