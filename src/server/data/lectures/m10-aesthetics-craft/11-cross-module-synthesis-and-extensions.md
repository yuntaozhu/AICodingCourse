---
moduleId: m10
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m10-concept-cross-synthesis" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M10 与后续模块的数据契约衔接
- **视觉体系导出**：把 M10 总结的科研白卡 Token 固化成 `10-ui-craft.mdc`，直接纳入 Track 2 的自动化规则库。
- **向下游 `M11`–`M13` 输送**：在 `M11` HITL 人工审批卡与 `M13-Gov` 浅色表单化红队评估界面直接复用这套高信噪比界面规范。

#### 分角色进阶挑战
- **全栈前端线**：挑一个最难看的“深紫渐变弹窗”组件改造成 WCAG 2.2 AA 浅色诊断卡并通过响应宽度检验。
- **PM / 设计线**：针对产品关键工作台整理一份 1 页纸视觉局部截图与 Don'ts 清单。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：为你正在做的项目抽出一套统一颜色、间距与排版 Token 文件，再让 AI 严格依据 Token 修改页面样式。
2. **工程加固挑战**：检查并补全关键数据页面缺失的 Loading 骨架屏、Empty 空态引导与 Error 明确错误回退按钮。
3. **跨课整合挑战**：在 375px 移动端视口逐页核查对比度 >= 4.5:1 与防重复点击锁，确保功能不脱离真实交互体验。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M10` 把正确但脆弱的原型打磨成可用产品，其三态严密性也将直接接受 `M11` HITL 人工确认弹窗的真实交互考验。
::::
:::

:::concept{id="m10-concept-ce-synthesis" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M11 蓝图输入规格
- **外脑 artefact**：`anti-ai-slop.mdc`
- **源知识库**：`src/server/data/lectures/_source-kb/m10/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

