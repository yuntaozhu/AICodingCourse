---
moduleId: m9
chapterTitle: "11 · 前后模块串讲与进阶扩展"
---

:::concept{id="m9-concept-cross-synthesis" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### 本模块在全课程演化中的输入与输出位置

#### M9 与后续模块的数据契约衔接
- **向下游 `M3` 输送**：在 `M9` 学会事务回滚与报错定界后，才能在 `M3` 正确实现支付回调签名与数据库 `23505` 幂等锁。
- **向下游 `M12` 输送**：`runTenantTx` 里的 `set_config('app.current_tenant_id', $1, true)` 是 `M12` 数据库级多租户 RLS 隔离的直接入口。

#### 分角色进阶挑战
- **全栈工程线**：在浏览器 `PGlite` 跑通跨表异常自动 `ROLLBACK` 测试用例并导出日志。
- **PM / 非技术线**：对照一份线上故障截图（`401`、`CORS`、`500`），用 3 分钟准确归因到三层架构中的对应层。

### 四类学员角色专属通关计划

| 学员角色 | 重点聚焦章节 | 本模块必交落地产物 | 检验标准 |
| :--- | :--- | :--- | :--- |
| **后端 / Agent 工程师** | `01` 代码演化 + `03` 反例 + `10` CI 门禁 | 可运行 TypeScript/SQL 补丁与边界测试 | `tsc` 与负向安全测试全绿 |
| **前端 / 全栈界面构建者** | `01` 三态组件 + `02` 沙盒 + `08` 对话实录 | 无障碍对比度合标界面 + 状态防绕过验证 | 窄屏零溢出且三态齐全 |
| **产品经理 / 合规负责人** | `00` 先验原理 + `06` 案例诊所 + `07` Rubric | 结构化边界文档 / PRD 审核验收单 | 能精确指出禁改区与 HITL 开关 |
| **独立开发者 / `Case 07`** | `04` 分层实战 + `05` 规范模板 + `09` 演练 | 垂直切片与防幻觉/防物理失真校验脚本 | 本地仓库可重复跑通验证命令 |

### 三级进阶扩展挑战（按能力自选深入）
1. **基础巩固挑战**：结合 DevTools Network 与后端堆栈独立排查 1 次从“界面保存消失”到数据库约束的完整全栈故障。
2. **工程加固挑战**：将所有多租户更新语句统一收拢至带 `set_config('app.current_tenant_id', $1, true)` 的事务内运行并写入并发交叉测试。
3. **跨课整合挑战**：把后端只传必要出参字段的 PII 过滤习惯融合到 `M10` 前端三态组件中，构建安全且可读的业务工单表单。
::::

::::slot{type="extension" audience="all"}
**跨模块综合检验建议**：`M9` 补齐的前后端信任边界与数据库会话隔离，为 `M10` 界面完善与 `M12` 多租户知识库隔离提供坚实全栈底座。
::::
:::

:::concept{id="m9-concept-ce-synthesis" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### Coding Everything · 串讲收口与源知识库（CE_SYNTHESIS_KB）

- **下游衔接**：M3 产品切片 / M10 审美
- **外脑 artefact**：`WHITEBOX_ENV_PREFLIGHT.md`
- **源知识库**：`src/server/data/lectures/_source-kb/m9/links.md`（付费论文/商业书仅 URL；OA/官方/GitHub 可本地打开）
- **冷却脱 AI**：合上提示词，口述本模块主攻闸门、一条可跑验真命令、一件必须人拍板事项

刷新知识库：`node scripts/build-module-source-kb-seed.mjs && node scripts/fetch-module-source-kb.mjs`
::::

::::slot{type="extension" audience="all"}
把本模块 `links.md` 里至少 1 条官方文或 OA 论文对照读完，在个人外脑记 3 条可迁移规则（禁止抄 CoT 进 `.mdc`）。
::::
:::

