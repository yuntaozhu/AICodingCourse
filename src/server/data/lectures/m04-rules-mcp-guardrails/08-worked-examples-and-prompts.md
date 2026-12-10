---
moduleId: m4
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m4-concept-worked-dialogue" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：18 条全局规则互斥 vs `AGENTS.md` + `globs` 分层规则
- **失败指令（Bad Prompt）**：
  > `把我们公司前端命名、后端 SQL、测试规范和 12 个第三方 MCP 全部设为全局默认启用。`
  - **AI 实际越界动作**：每次只改一行 CSS 都要先吞入 4,000 行冲突规章和 40 个工具定义，甚至发生规则自相矛盾。
- **受控分层配置（Good Layered Rules）**：
  > `共性构建命令与目录禁区写入根目录 AGENTS.md；按路径拆分为 src/server/** 与 src/components/** 专属 .mdc；ToolRegistry 仅挂载 3 个必需工具且写操作强制 requireApproval: true，凭据一律改为 ${env:...}。`
  - **AI 收敛输出**：指令遵从率恢复稳定，外部文本注入尝试在写操作前被审批门拦截。

### 真实终端执行演练与预期输出

```bash
# Step 1: 审计 .cursor/mcp.json 是否存在明文 Token（ghp_/sk- 等）
$ rg -n "(ghp_|sk-|Bearer\s+[A-Za-z0-9])" .cursor/
(empty - only ${env:...} references found)

# Step 2: 验证 MCP 配置 JSON 结构与服务列表
$ node -e "const c=JSON.parse(require('fs').readFileSync('.cursor/mcp.json','utf8')); console.log(Object.keys(c.mcpServers))"
[ 'context7', 'postgres-readonly' ]
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m4-concept-preset-playbooks" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### 可参考 Cursor 规则模板：`00-project-dna.mdc`（`全局架构与技术栈 DNA`）
- 适用路径：`**/*` · `alwaysApply: true`

```markdown
# Project DNA
- Use TypeScript strict mode; avoid \
```

#### 可参考 Cursor 规则模板：`10-ui-tailwind.mdc`（`UI 组件与 Tailwind 排版规范`）
- 适用路径：`src/components/**/*.tsx, src/styles/**/*.css` · `alwaysApply: false`

```markdown
# Frontend & Tailwind Guidelines
- Use Tailwind CSS utilities only; avoid inline styles or legacy CSS overrides.
- Ensure WCAG AA contrast, \
```

#### 常用 MCP 工具最小权限分工参考表

| MCP Server | 核心职责 | 只读工具 | 需人工确认写工具 |
| :--- | :--- | :--- | :--- |
| `figma` (Figma MCP) | 读取设计稿组件树、颜色间距 Token 与图层结构 | `get_figma_data, download_figma_images` | `无` |
| `github` (GitHub MCP) | 读取 Issue 需求、历史 PR 上下文与创建提交分支 | `get_issue, list_pull_requests, get_file_contents` | `create_branch, create_pull_request` |
| `postgres` (PostgreSQL / Supabase MCP) | 实时探测表结构、索引分布与执行计划（拒绝猜测字段名） | `query_readonly, list_tables, describe_table` | `execute_migration` |
| `playwright` (Playwright Browser MCP) | 驱动无头浏览器点击交互、截取渲染画面并读取 Console 错误 | `browser_navigate, browser_snapshot, browser_console_messages` | `browser_click, browser_type` |

#### M4 提交前防线巡检命令清单
```bash
# 1. 检查工作区未包含真实密钥或未忽略环境文件
git status --short | findstr /R "\.env$"
# 2. 检查本次变更是否越过测试与鉴权禁改目录
git diff --name-only
# 3. 确认规则文件前缀头与 globs 路径无拼写失效
type .cursor\rules\00-safety-baseline.mdc
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::
