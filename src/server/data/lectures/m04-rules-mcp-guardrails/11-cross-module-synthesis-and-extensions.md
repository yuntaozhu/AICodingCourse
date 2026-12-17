---
moduleId: m4
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m4-concept-cross-synthesis" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M4 与后续模块的数据契约衔接
- **向下游 `M5` 输送**：在 `M4` 用规则和 ToolRegistry 锁定工具权限后，`M5` 才能放心地运行带测试保护的自愈完整验证流程。
- **向下游 `M8` 输送**：`M4` 的 `AGENTS.md` 与 `read/write` 工具隔离，在 `M8` 扩展为并行 `Explore` 只读代理与独立 `git worktree`。
- **向下游 `M11` 输送**：分清“模型拿工具用 MCP”后，在 `M11` 引进跨系统智能体委托协议 A2A。

#### 分角色进阶挑战
- **工程团队线**：梳理团队已有的 10+ 零散规则，按 `AGENTS.md + globs` 重整并测算每轮上下文 Token 降幅。
- **安全审计线**：构造一条内嵌恶意指令的假工单文本测试你的 ToolRegistry 能否在 write 动作前停下来等待确认。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：把项目中反复口头纠正 AI 的 3 条底线改写成一条 `00-baseline.mdc` 全局规则，验证新会话自动遵守。
2. **工程加固挑战**：为常用目录创建按路径 `globs` 激活的 `.mdc` 子规则，同时在只读 MCP 与高风险写工具之间配置明确权限分层。
3. **跨课整合挑战**：写出一个外部检索参考隔离标签测试，证实外来文本即使包含伪造控制句也不会触发写入动作。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M4` 将团队与个人在 `M1`、`M2` 踩坑形成的经验转化成工程持久化硬护栏，并与 `M5` 测试断言组成防越界双保险。
::::
:::

:::concept{id="m4-concept-ce-synthesis" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M5 DoD 验真
- **外脑 artefact**：`SOCRATIC_PACK.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m4/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

