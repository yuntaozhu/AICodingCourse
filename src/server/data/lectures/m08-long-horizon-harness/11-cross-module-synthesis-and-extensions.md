---
moduleId: m8
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m8-concept-cross-synthesis" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M8 与后续模块的数据契约衔接
- **集大成收官 Track 2**：整合 `M2` 切片、`M4` 规则沙盒、`M5` 冻结验证与 `M6` 角色分离。
- **向下游 `M13-Eng` 输送**：`M8` 编写的 `init.sh`、`feature_list.json` 与 `AgentAuditRecord` 哈希链结构将作为 `M13-Eng` 工程交付的核心底座。

#### 分角色进阶挑战
- **工程实现线**：使用最小 Headless 循环与 `validateLedgerTransition` 完成跨 3 文件改造并导出链式审计日志。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：用 `git worktree` 同屏开启两个平行修改分支跑完各自初始化验证，再体会无冲突逐一合入的隔离体验。
2. **工程加固挑战**：在一轮超过 15 步的长对话任务里切换使用 `feature_list.json` 账本与 60%–70% ACC 压缩，验证早期禁令零遗忘。
3. **跨课整合挑战**：把每次阶段验证退出码与局部摘要记入审计轨迹日志，与 `M13-Eng` 轨迹级稳定性考核衔接起来。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M8` 解决长程任务衰减与并发目录践踏，是连接独立编排节点（`M11`）和工程自动化总决战（`M13-Eng`）的核心桥梁。
::::
:::

:::concept{id="m8-concept-ce-synthesis" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M11 Agent 蓝图 / M13-Eng
- **外脑 artefact**：`feature_list.json`
- **源知识库**：`src/server/data/lectures/_source-kb/m8/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

