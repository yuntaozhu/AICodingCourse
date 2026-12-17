---
moduleId: m6
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m6-concept-cross-synthesis" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M6 与后续模块的数据契约衔接
- **向下游 `M7` 输送**：`M6` 统计出来的 PR 排队时长、Bugbot 误报清理时间与返工率，正是 `M7` 度量研发 ROI 的一手输入。
- **向下游 `M8` 输送**：`M6` 的独立 `Explore / Reviewer` 角色分权直接融入 `M8` 长程多 Agent 架构。

#### 分角色进阶挑战
- **团队 Tech Lead**：为团队配置一份 PR 模板，要求标注“AI 修改占比”“测试文件是否变动”和“关键风险点人工复核签字”。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：把一次原本涵盖 600 行变动的需求强制划分为 3 个相互独立的垂直切面小 PR 并逐个通过类型自检。
2. **工程加固挑战**：配置一段自动化 PR 审查规则，演练在并发新增表字段冲突或遗漏鉴权边界时输出清晰阻断建议。
3. **跨课整合挑战**：联合 `M5` 门禁测试，构建“提交小切片 -> 机器审图复核 -> 人工确认合入”的异步团队协作示范流。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M6` 让开发节奏从单兵直改转向可审查异步流，为 `M7` 路由成本评估与 `M8` 多分支 Worktree 并发贯通团队协同通道。
::::
:::

:::concept{id="m6-concept-ce-synthesis" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M7 ROI 真指标
- **外脑 artefact**：`BUGBOT_REVIEW_CHECKLIST.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m6/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

