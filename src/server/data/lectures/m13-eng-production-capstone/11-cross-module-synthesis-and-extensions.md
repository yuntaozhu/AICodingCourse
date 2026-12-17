---
moduleId: m13-eng
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m13-eng-concept-cross-synthesis" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M13-Eng 全课程 M1–M13 融会贯通总图
- **从起点到收官**：`M1` 的 Plan 契约保护范围 → `M2/M4` 的 Rulebook 与 ToolRegistry 守边界 → `M9/M3` 的事务与 `23505` 保数据不烂 → `M5/M8` 的冻结测试、LSP 与 `git worktree` 保研发质量 → `M11/M12` 的 HITL、RLS/Wiki 与引用核验保运行时可信 → `M13-Eng` 混沌降级、Replay、OIDC 背书与 `Typst` 结业手册定格专业工程水准。

#### 四选一毕业验收路径（等权标准）
- 可任选 **全栈业务 Agent + RLS KB**、**个人编译式 LLM Wiki**、**带 LSP 与沙盒的最小可控 Coding Agent** 或 **`Case 07` 个人 AI 教练** 交付，全数过齐四道硬门禁。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：为你主线项目的关键检索或规则护栏构建至少 15 条正反评测集，跑通检索召回率与轨迹断言自动核查。
2. **工程加固挑战**：把双层 Eval 脚本配置成 `Pass@3` 连续稳定性检验，并在云端工作流签发带真实 Commit 校验的 OIDC 交付包。
3. **跨课整合挑战**：联合 `M1`–`M12` 构建的所有防线（蓝图、规则、幂等、RLS、HITL、DoD），完成全仓库一次无跳过端到端绿灯演示。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M13-Eng` 是整个课程工程轨的总检验台。当你能稳定让独立 CI 签出含多轮稳定性校验与边界防护的合格证据，便具备了把 AI 系统工程化落地生产的能力。
::::
:::

:::concept{id="m13eng-concept-ce-synthesis" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：结业外脑手册复用
- **外脑 artefact**：`capstone-eng-handoff.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m13-eng/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

