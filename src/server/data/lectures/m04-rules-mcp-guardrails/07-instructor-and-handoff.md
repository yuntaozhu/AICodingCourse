---
moduleId: m4
chapterTitle: "07 · 验收标准、资产交付与教师指南"
---

:::concept{id="m4-concept-rubric-handoff" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 五维工程验收标准（Rubric）

| 评审维度 | 通过标准 | 客观证据 | 红线警示（一票否决） |
| :--- | :--- | :--- | :--- |
| **规则分层与路径隔离** | 区分全局 `AGENTS.md` 与 `globs` 专属 `.mdc`，无无意义 `alwaysApply: true` 膨胀。 | 规则文件头部元数据与命中目录验证。 | 把所有技术栈规范全塞进单一常驻规则或规则间指令互相矛盾。 |
| **凭证安全与最小特权** | MCP/脚本全部使用 `${env:...}` 引用，优先只读权限，写操作保留人工确认。 | Lab 03 审计 4/4 通过状态及配置文件 Diff。 | 出现 `ghp_` / `sk-` / 明文密码，或给予无审批生产库写权限。 |
| **可维护与去重规范** | 每条规则给出对应验证方式与清晰负责目录，可被团队成员在 1 分钟内看懂。 | `RULES_AND_MCP_AUDIT_CHECKLIST.md` 与同行评审确认。 | 规则充满空泛口号（如“写出世界一流代码”）却无具体约束。 |

### 可带走工程资产与三层笔记导出清单

- **可带走资产 1**：仓库级 `AGENTS.md` + 按目录隔离的 `.cursor/rules/*.mdc`；
- **可带走资产 2**：经 `/api/mcp/courseware` 导出的防注入规则包与 `socratic-tutor.skill.md`。

### 本模块标准交付物模板（`20-api-and-mcp-guardrails.mdc` · M4 作用域规则与最小特权 MCP 配置骨架）

```markdown
---
description: 约束服务端路由校验与 MCP 只读最小特权访问
globs: ["src/server/**/*.ts", ".cursor/mcp.json"]
alwaysApply: false
---
- 所有外部输入必须经过 Schema 校验，严禁将 req.body 直接写入存储
- .cursor/mcp.json 严禁出现明文 Token，统一使用 \${env:VAR_NAME} 引用
- 涉及写操作工具默认开启人工确认闸门，不配置生产库删除权限
```
::::

::::slot{type="fact" ttlDays="120"}
### 多课时授课节奏建议

| 授课模式 | 建议时长 | 重点推进路线 |
| :--- | :--- | :--- |
| **双课时 (90m)** | 90 分钟 | AGENTS vs .mdc 分层原理 + MCP JSON-RPC 架构 + 坏规则排雷演示 + Lab 02/03/16 实操。 |
| **短讲座 (55m)** | 55 分钟 | 聚焦“为什么 alwaysApply 泛滥会拖垮上下文”及“MCP 明文凭证与只读最小特权”。 |
| **工作坊 (45m)** | 45 分钟 | 用 Lab 02 + Lab 03 + Lab 14 实战产出本团队可直接提交仓库的 .mdc 与 mcp.json。 |
| **研讨复盘 (30m)** | 30 分钟 | 审计 3 份“反面示范”规则与 MCP 配置，识别权限过大、规则互打和密钥隐患。 |
| **自主学习** | 45 分钟 | 通读 M4 完整验证流程案例 + Lab 03 拿满分 DoD + Lab 16 比较 Server 组合影响。 |
::::
:::

:::teacher{id="m4-teacher-script" duration="90m" only="instructor"}
### 教师演示：明文密钥拦截与防注入包装
1. **Step 1（0–15m）**：现场把 `ghp_` 假密钥写入 Lab 03 配置框，触发审计面板红色告警，对比改为 `${env:...}` 后一键转绿。
2. **Step 2（15–30m）**：演示工单正文里藏着删除语句时，说明为何 MCP 必须做非执行标签隔离并强制写入类工具人工确认。
3. **Step 3（30–45m）**：演示从本模块点击导出 Socratic Companion Pack 到本地项目目录的方法。
:::
