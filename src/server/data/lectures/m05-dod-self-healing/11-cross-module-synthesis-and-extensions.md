---
moduleId: m5
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m5-concept-cross-synthesis" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M5 与后续模块的数据契约衔接
- **向下游 `M6` 输送**：在 `M5` 建立的 `tests/` 防篡改检测脚本，直接成为 `M6` 独立 `Code-Reviewer` 与 CI 的第一道防线。
- **向下游 `M8` 输送**：`M5` 的“2 次失败熔断 + 保留报错指纹”机制是 `M8` 长程循环不失控的核心保护阀。

#### 分角色进阶挑战
- **工程团队线**：为真实项目引入 Brownfield 特征测试流程：挑 1 个老函数先写 5 条输入输出锁死断言再修改实现。
- **AI 教练拓展线**：编写 `Case 07` Data Sanity Check 单元测试，阻断损坏 `<BLOB>` 与超物理速度输入。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：为一处现有 Bug 先写出可复现失败的红灯测试，确保修前必红、修后必绿后再合并。
2. **工程加固挑战**：配置一次受限最多 3 轮的 AI 自愈循环演练，第 4 次失败时验证其自动停止并报告待裁决错误上下文。
3. **跨课整合挑战**：接入一条提交检查命令检查 `git diff tests/`，演练一旦出现擅自跳过测试断言的情况立刻拦截回退。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M5` 提供的红灯先行与客观 DoD 自愈法则，是 `M6` 异步 PR 自动质检与 `M13-Eng` 工程评测的底层验证前提。
::::
:::

:::concept{id="m5-concept-ce-synthesis" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M6 独立评审
- **外脑 artefact**：`kb-m5-dod-anti-cheat.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m5/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

