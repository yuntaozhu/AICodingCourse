---
moduleId: m1
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m1-concept-cross-synthesis" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M1 与后续模块的数据契约衔接
- **向下游 `M2` 输出**：`M1` 确定了“必须只挂载最小上下文文件”，`M2` 教你用 `.cursorignore`、`index.md` 与 3 文件调用链保证上下文不被噪音淹没。
- **向下游 `M4` 输出**：把 `M1` 每次手写的 `Guardrails` 规则归档为仓库长期 `.mdc` 与 `AGENTS.md` 文件。
- **向下游 `M5` 输出**：将 `M1` 约定的 `DoD` 命令升级为不可篡改的自动化测试与静态扫描门禁。

#### 分角色进阶挑战
- **全栈工程线**：将 `assertScopeBoundaries` 接入你当前项目的 PR 检查脚本，实测拦截一次越权改动。
- **产品 / 非技术线**：为团队最常出错的需求（如“导表 / 权限审批”）编写一份标准 Plan 模板。
- **AI 教练拓展线**：为 `Case 07` 视频坐标预处理脚本写清四段式蓝图，禁止 AI 更改物理换算公式。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：选你手头项目的一个简单接口新增任务，在写入首行代码前写出包含 Context/Intent/Guardrails/DoD 的 4 段契约，记录最终改动文件数。
2. **工程加固挑战**：刻意对 AI 下一句“把整个模块优化顺便美化一下”，观察 Diff 如何蔓延，并用 `git diff --stat` 与单文件回退练熟紧急刹车。
3. **跨课整合挑战**：将本课 4 段式契约模板与下课 `.cursorignore` 结合，在启动任何编码代理前完成一次双人互查蓝图审阅。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：把 `M1` 练熟的四段式契约当作后续全部实验的前置门禁。每次发给 AI 修改代码前，先确保白名单与禁改区清晰。
::::
:::

:::concept{id="m1-concept-ce-synthesis" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M2 上下文切片
- **外脑 artefact**：`PLAN_SPEC_TEMPLATE.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m1/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

