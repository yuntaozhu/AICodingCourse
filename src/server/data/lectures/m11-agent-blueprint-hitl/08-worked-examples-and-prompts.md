---
moduleId: m11
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m11-concept-worked-dialogue" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：盲目全自主 ReAct vs 确定性 Routing + HITL 蓝图
- **失败指令（Bad Prompt）**：
  > `做一个报销审批智能体，给它挂上读取发票、查制度和直接向财务表打款的 10 个工具，让它全自动聪明判断。`
  - **AI 实际越界动作**：遇到一张模糊截图报销单时连续自我反思 11 轮、调用 18 秒后居然跳过合规复核直接调用了写入打款状态的工具。
- **受控工程蓝图（Good Blueprint）**：
  > `仅在提取后使用确定性 Routing Workflow 分流：标准低额直接查规校验，超额或异常发票强制挂起触发 HITL 人工审批门，限制只读工具与写操作隔离，写清 Data PRD PII 分级与 Art.14 急停开关。`
  - **AI 收敛输出**：延迟压回 2 秒内，敏感打款路径 100% 经过授权人员二次确认。

### 真实终端执行演练与预期输出

```bash
# Step 1: 核验蓝图规则中是否所有 write 类工具都强制绑定了 HITL 审批标志
$ node -e "const bp=require('./agent-blueprint.json'); const bad=bp.tools.filter(t=>t.tier==='write'&&!t.requireHitl); if(bad.length) process.exit(1); console.log('HITL Gate OK');"
HITL Gate OK
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m11-concept-preset-playbooks" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### 常用 MCP 工具最小权限分工参考表

| MCP Server | 核心职责 | 只读工具 | 需人工确认写工具 |
| :--- | :--- | :--- | :--- |
| `figma` (Figma MCP) | 读取设计稿组件树、颜色间距 Token 与图层结构 | `get_figma_data, download_figma_images` | `无` |
| `github` (GitHub MCP) | 读取 Issue 需求、历史 PR 上下文与创建提交分支 | `get_issue, list_pull_requests, get_file_contents` | `create_branch, create_pull_request` |
| `postgres` (PostgreSQL / Supabase MCP) | 实时探测表结构、索引分布与执行计划（拒绝猜测字段名） | `query_readonly, list_tables, describe_table` | `execute_migration` |
| `playwright` (Playwright Browser MCP) | 驱动无头浏览器点击交互、截取渲染画面并读取 Console 错误 | `browser_navigate, browser_snapshot, browser_console_messages` | `browser_click, browser_type` |

#### M11 Agent 步数熔断与 HITL 审批状态契约模板
```ts
export interface AgentActionGuard {
  maxSteps: 8;
  readOnlyTools: ['searchDocs', 'readTicket'];
  requireHumanApprovalTools: ['updateTicketStatus', 'refundOrder'];
}
// 命中高风险写工具时必须返回 pending_approval 预览负载，等待人确认后方可执行
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::

:::concept{id="m11-concept-ce-signoff" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### Coding Everything · HITL 签收演练（CE_THICKEN）

**Bad**：`直接上多轮 ReAct Agent 报销分流，不用人工审批。`

**Good**：`按选型阶梯先 Workflow；Data PRD + Prompt PRD；HITL 审批表与 EU Art.14 签收；声明蓝图≠已上线系统。`

外脑：`agent-blueprint-signoff.md` · `_source-kb/m11/links.md`
::::
:::
