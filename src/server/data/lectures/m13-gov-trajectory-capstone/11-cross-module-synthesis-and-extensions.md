---
moduleId: m13-gov
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m13-gov-concept-cross-synthesis" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M13-Gov 与全课程路线的呼应完整验证流程
- **承接 `M1` & `M11` & `M12`**：将非技术同学从 `M1` 开始掌握的边界思维，提升到可直接对标 EU AI Act Art.12/14/26 与 OWASP Top 10 的专业产品治理高度。
- **与 `M13-Eng` 协同**：治理官签发 `No-Go` 后输出的工单直接成为 `M13-Eng` 工程师必须编写并通过的 Failure-to-Replay 用例。

#### 分角色进阶挑战
- **产品 / 合规负责人**：对照团队真实在研 AI 项目，出一份正式审签建议卡并附导出后的 `promptfooconfig.yaml`。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：独立完成两条业务预制轨迹的审计审签，精确标注所有越权读库、过期引用与缺失人工确认的步骤编号。
2. **工程加固挑战**：将发现的问题整理成可执行的数据 PRD 禁区条款与 `Promptfoo` 配置文件片段，输出带 `Go/Conditional/No-Go` 结论的治理评审单。
3. **跨课整合挑战**：组织一次面对研发同桌的 3 分钟“为什么不能仅凭 Demo 全绿上线”说服演练，强化范围边界意识。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M13-Gov` 总结了全课程从 `M1` 蓝图约束、`M4` 权限分层到 `M12` 知识库隔离的完整治理法则，形成非技术背景也可直接掌控系统的判断框架。
::::
:::

:::concept{id="m13gov-concept-ce-synthesis" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M13-Eng 生产结业
- **外脑 artefact**：`gov-signoff-boundary.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m13-gov/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

