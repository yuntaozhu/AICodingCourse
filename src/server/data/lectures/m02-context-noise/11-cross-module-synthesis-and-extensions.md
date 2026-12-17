---
moduleId: m2
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m2-concept-cross-synthesis" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M2 与后续模块的数据契约衔接
- **承接 `M1`**：将 M1 定义的 Context 白名单落到实际文件索引隔离。
- **向下游 `M8` 输送**：M2 的单窗口 4 字段 Scratchpad 是 `M8` 跨 15 轮自动 ACC 上下文压缩与交接单的直接原型。
- **向下游 `M12` 输送**：M2 引入的 `index.md` 一句话目录思想在 `M12` 演化为编译式 LLM Wiki 知识索引入口。

#### 分角色进阶挑战
- **全栈工程线**：为你正在维护的中型项目生成一份 40 行的 `index.md`，测试在仅挂载 3 个文件下完成一次改写改名。
- **非技术线**：用“会议桌只放当前议题 3 份纸质材料”检查自己每次发给 AI 的附件是不是过多。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：在你常用的开发仓库建立一份干净 `.cursorignore`，使用扫描对比确认已过滤构建目录与 `.env`。
2. **工程加固挑战**：找一个老仓库让代理只读扫描骨架生成 40 行以内 `index.md`，再挑一个带动态拼接路由的接口测试精准 3 文件切片。
3. **跨课整合挑战**：尝试在一个复杂排错对话进行到第 3 轮仍未果时，亲手写一份 4 行 `Scratchpad.md` 重开新会话完成修复。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M2` 为 `M4` 规则挂载与 `M8` 长程记忆交接清除了上下文污染。以后遇到上下文过载先减噪，不要继续堆字。
::::
:::

:::concept{id="m2-concept-ce-synthesis" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M3 信任边界 / M4 Rules
- **外脑 artefact**：`CONTEXT_HANDOFF_SUMMARY.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m2/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

