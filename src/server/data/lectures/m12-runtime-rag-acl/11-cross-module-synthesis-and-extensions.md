---
moduleId: m12
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m12-concept-cross-synthesis" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M12 与后续模块的数据契约衔接
- **向下游 `M13-Gov` 输送**：`M12` 建立的跨租户零越权与 Tombstone 零召回指标，是 `M13-Gov` 上线评审的第一必审项。
- **向下游 `M13-Eng` 输送**：`M12` 的 Hybrid RAG / LLM Wiki 流水线加上 `verifyCitationGrounding` 即构成 Capstone 系统的核心知识引擎。

#### 分角色进阶挑战
- **工程实现线**：使用 `PersonalVault` 或 `Case 07` 论文库建起一套含 `raw/ -> wiki/ -> index.md -> log.md` 的个人 Wiki 并运行 1 次 Lint。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：整理手头一个百篇以内的笔记库，按 `raw/` -> `wiki/` -> `index.md` 编译出可直接追踪出处的轻量静态知识库。
2. **工程加固挑战**：在多租户矢量检索表启用数据库前置过滤与 `status <> 'deprecated'` 墓碑校验，实测越权问法与旧条文召回均为 0。
3. **跨课整合挑战**：设定检索相关性下限并在无证据时统一返回明确拒答，再纳入双层评测集进行回归检查。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M12` 守住了运行时信息安全与出处真实性，把检索召回精度直接送入 `M13` 双线大考的检索层与治理轨迹考场。
::::
:::

:::concept{id="m12-concept-ce-synthesis" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M13-Gov / Eng Capstone
- **外脑 artefact**：`kb-m12-acl-prefilter-contract.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m12/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

