---
moduleId: m11
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m11-concept-cross-synthesis" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M11 与后续模块的数据契约衔接
- **向下游 `M12` 输送**：`M11` Data PRD 规定好的 `tenantId`、`roleScope` 与 PII 分级，直接转化为 `M12` 数据库 RLS 与 Tombstone 过滤字段。
- **向下游 `M13-Gov` 输送**：`M11` Prompt PRD 的 HITL 与拒答条目将成为 `M13-Gov` 红队评测用例的验收准则。

#### 分角色进阶挑战
- **产品经理主战线**：挑一个公司真实拟建的 AI 客服或内部审批流，45 分钟产出双 PRD 文档交研发评审。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：为一个工具编排代理添加 `maxSteps` 硬预算和重复调用检测，实测陷入死循环时能及时刹车退出。
2. **工程加固挑战**：挑选一个修改状态或对外写出的危险工具，接入“展示预览草稿 -> 人工按钮批准 -> 才正式执行”的 HITL 闸门。
3. **跨课整合挑战**：联合 `M4` 外部数据非可执行标记与 `M11` 权限拦截，演练对抗一句嵌入工单正文的越权注入攻击。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M11` 把自动化执行权与人机决策拍板权解耦，直接对应 `M12` 运行时检索护栏和 `M13-Gov`/`M13-Eng` 终局交付要求。
::::
:::

:::concept{id="m11-concept-ce-synthesis" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M12 运行时 KB
- **外脑 artefact**：`agent-blueprint-signoff.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m11/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

