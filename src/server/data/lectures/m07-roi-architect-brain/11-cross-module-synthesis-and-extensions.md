---
moduleId: m7
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m7-concept-cross-synthesis" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M7 与后续模块的数据契约衔接
- **向上游总结**：把 `M1`–`M6` 的实践效果量化成技术债与认知债资产负债表。
- **向下游 `M11` / `M13` 输送**：大小模型路由预算控制思想直接沿用到 `M11` Prompt PRD Token 上限设定及 `M13-Eng` 429 模型降级策略中。

#### 分角色进阶挑战
- **管理 / PM 线**：写一份 1 页纸给团队的“真实效能看板季度改进方案”，列出 3 条取消与新增的指标。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：检查你现有 AI 工具的一段长系统提示词，把静态结构定在最开头，将动态时间与用户入参移到最后以保前缀缓存。
2. **工程加固挑战**：设计一份由 20% 深度审查与 80% 轻量结构分拣构成的双层路由配置，并测算一次批处理任务前后的费用差。
3. **跨课整合挑战**：把下游限流 429 的指数退避和失败降级逻辑与 `M5` 负向测试用例结合，确认弱网演练下系统可控止损。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M7` 教会从算力账单与缓存机制审视系统结构，是 `M8` 长程状态控制与 `M11` 编排预算控制的经济学依据。
::::
:::

:::concept{id="m7-concept-ce-synthesis" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M8 长程 Harness
- **外脑 artefact**：`ADR-ROI-BASELINE.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m7/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

