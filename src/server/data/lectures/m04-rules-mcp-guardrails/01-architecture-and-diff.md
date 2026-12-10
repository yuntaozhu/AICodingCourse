---
moduleId: m4
chapterTitle: "01 · 主线仓库演化与代码对照"
---

:::scrollycode{id="m4-scrolly-rules-mcp" slideId="m4-rules-mcp-diff" exportableRuleSlug="m4-safe-tool-registry"}
### 从裸奔配置到受控 `globs` + Zod `riskTier` 注册表

::::step{id="step-leaky-mcp" file="before.ts" lines="1-6"}
旧版配置把 Token 明文写进配置、对所有路径常驻生效，且未区分只读查询与数据库写入工具的风险等级。
::::

::::step{id="step-guarded-mcp" file="after.ts" lines="6-20"}
新版配置强制环境变量占位符、限定目录 `globs` 与最大步数，并通过 `riskTier` 把所有 `write` 工具锁定在人工审批门禁内。
::::

```ts twoslash file=before.ts
export const unsafeMcpConfig = {
  alwaysApplyAll: true,
  token: "ghp_ExamplePlaintextSecret123456",
  tools: ["read_ticket", "delete_table"],
  requireApproval: false,
};
```

```ts twoslash file=after.ts
export type ToolRiskTier = "read" | "write";

export interface ToolRegistryEntry {
  name: string;
  globs: string[];
  riskTier: ToolRiskTier;
  requireApproval: boolean;
  envKeys: string[];
}

export const safeToolRegistry: ToolRegistryEntry[] = [
  {
    name: "read_ticket",
    globs: ["src/server/**"],
    riskTier: "read",
    requireApproval: false,
    envKeys: ["DATABASE_URL"],
  },
  {
    name: "close_ticket_batch",
    globs: ["src/server/routes/**"],
    riskTier: "write",
    requireApproval: true,
    envKeys: ["DATABASE_URL"],
  },
];
```
:::

:::concept{id="m4-concept-arch-mechanics" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 控制流与信任边界架构图

```text
[AGENTS.md 仓库共性] + [globs .mdc 局部规则] ──► [Headless Agent Core]
                                                       │ (工具请求)
                                                       ▼
[外部不可信文本] ─(防注入参考标签)─► [Zod ToolRegistry] ─┬─ read ─► 直接放行
                                                        └─ write ─► HITL 人工审批门
```

### `AGENTS.md` 开放标准与 `.cursor/rules/*.mdc` 四种触发模式

当项目同时存在多位开发者以及 Cursor / Claude Code / Codex 等不同工具时，不要把所有规范都塞进 `alwaysApply: true`：

| 规则层级 | 适用文件 | 触发方式与字数上限 |
| :--- | :--- | :--- |
| **跨工具仓库 DNA** | `AGENTS.md` | 随仓库版本演进，写明构建测试命令、目录禁区与技术栈约定（< 200 行） |
| **全局基线 `.mdc`** | `00-project-dna.mdc` | 全仓唯一允许 `alwaysApply: true` 的规则，用 `@example.ts` 指代示例源码 |
| **按路径触发 `.mdc`** | `10-server-auth.mdc` | 设置 `globs: ["src/server/**"]`，只在改后端代码时注入上下文 |
| **MCP vs A2A 分界** | `mcp.json` / `ToolRegistry` | **MCP** 负责模型纵向调用外部工具与资源。**A2A** 负责跨 Agent 横向任务委派 |

引入 **Zod 驱动的 Dynamic Tool Registry（源自 GeneArnold M3）**：每个注册工具必须声明 `riskTier: "read" | "write"`、Schema 输入输出校验与 `requireApproval` 开关，彻底告别脆弱的 `if/else` 工具分发。

#### `AGENTS.md` + `ToolRegistry` 如何配合工作？
- `AGENTS.md` 充当所有编程代理都能读懂的项目宪法，写明测试命令与禁改目录。
- 代码运行侧用 Zod 定义工具输入输出和 `riskTier`，将“可读”与“可写/发外部请求”在运行时硬件隔离，比口头提醒牢靠得多。
::::

::::slot{type="fact" ttlDays="90"}
- **MCP 安全配额**：单个工作流暴露的活跃 MCP 工具尽量控制在 **4 个以内**。多于 12 个工具不仅拉高 Token 消耗，还会显著增大误调用风险。
::::
:::

:::scrollycode{id="m4-scrolly-zod-registry" title="扩展对照：硬编码无校验工具路由 vs Zod 风险分级注册表"}
::::step{id="step-untyped-tools" file="registry-before.ts" lines="1-6"}
所有工具不区分读写风险直接用字符串分发，远端返回长文本时直接触发未经审批的写文件动作。
::::
::::step{id="step-zod-registry" file="registry-after.ts" lines="1-15"}
使用 Zod 约束入参边界并显式标注 riskTier 与 HITL 审批门槛，写操作在运行前强制拦截。
::::
```ts twoslash file=registry-before.ts
// ❌ 无风险分级、无参数校验的脆弱分发
export async function runToolUnsafe(name: string, args: Record<string, any>) {
  if (name === 'execSql') return { executed: true, sql: args.sql };
  return { executed: true };
}
```
```ts twoslash file=registry-after.ts
// ✅ 强类型 Zod Schema + 风险分级与写操作人工门禁
import { z } from 'zod';
export interface ToolEntry<T> {
  name: string;
  riskTier: 'read' | 'write';
  requireApproval: boolean;
  schema: z.ZodType<T>;
}
export const searchTicketTool: ToolEntry<{ query: string }> = {
  name: 'search_tickets',
  riskTier: 'read',
  requireApproval: false,
  schema: z.object({ query: z.string().trim().min(2).max(120) }),
};
```
:::

:::scrollycode{id="m4-scrolly-mcp-config" title="扩展实战 3：完整 .cursor/mcp.json 明文密钥清理与调度守门"}
::::step{id="step-bad-mcp-json" file="mcp-before.json" lines="1-8"}
配置中直接硬编码真实 API Token，且开启未经限制的高危全库读写服务，极易随 Git 提交泄漏。
::::
::::step{id="step-safe-mcp-json" file="mcp-after.json" lines="1-11"}
改为 ${env:...} 动态引用本机环境变量、限制连接只读账号或加装审批网关，兼顾可用性与供应链安全。
::::
```json file=mcp-before.json
{
  "mcpServers": {
    "github": { "env": { "GITHUB_TOKEN": "ghp_plainSecret998877" } },
    "postgres": { "args": ["postgresql://admin:pass123@prod-db:5432/app"] }
  }
}
```
```json file=mcp-after.json
{
  "mcpServers": {
    "context7": { "command": "npx", "args": ["-y", "@upstash/context7-mcp"] },
    "postgres-readonly": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres", "${env:READONLY_DB_URL}"]
    }
  }
}
```
:::
