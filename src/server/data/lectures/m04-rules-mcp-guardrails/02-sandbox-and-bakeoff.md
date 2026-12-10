---
moduleId: m4
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m4-sandbox-chain" engine="deterministic" sandboxId="cursor-rules" slideId="m4-four-sandbox-chain"}
串联 Lab 14（Prompt 规则生成）与 Lab 02（`.mdc` & `AGENTS.md` 沙盘）检验规则路径匹配，并切换 Lab 03 / Lab 16 审计 MCP 明文密钥与写权限风险。
:::

:::concept{id="m4-concept-bakeoff-lab" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

#### Lab 02 · .mdc 规则与 AGENTS 沙盘（`cursor-rules` · 预计 12 分钟）
- **实验目标**：测试 glob 路径命中机制，区分全局 AGENTS.md 与局部 .mdc 规则职责。
- **初始状态**：预设前后端目录树与多份 .mdc 规则片段。
  - 交付产物：可复用的 .cursor/rules/*.mdc 规则草案
  - 验收准则：规则准确命中目标目录而非全局注入
  - 验收准则：单条规则职责清晰无冲突
  - 典型失误：alwaysApply: true 泛滥挤爆上下文窗口
  - 典型失误：规则间互相矛盾
  - 安全边界：团队规则提交 Git 前需经过 Code Review。

#### Lab 03 · MCP 配置与轨迹模拟（`mcp-toolbox` · 预计 15 分钟）
- **实验目标**：编写通过 4 项安全与预算校验的 .cursor/mcp.json，并追踪工具调用轨迹。
- **初始状态**：内置官方 MCP 预设模板与练习/DoD 实时审计标签页。
  - 交付产物：通过全部 4 项 DoD 审计的 mcp.json 与已完成清单
  - 验收准则：JSON 格式合法且工具集精简（建议 ≤4 个）
  - 验收准则：所有凭证使用 ${env:...} 占位符
  - 验收准则：写操作处于人工确认审批模式
  - 典型失误：直接粘贴明文 ghp_/sk- Token
  - 典型失误：同时启用过多 Server 稀释工具选择准确率
  - 安全边界：沙盘内的轨迹与审计均为本地模拟。真实连接本地 MCP 前请先检查命令来源。

#### Lab 14 · Prompt Crafting 规则生成器（`prompt-crafting` · 预计 8 分钟）
- **实验目标**：按角色、技术栈与禁止事项生成可直接放入仓库的规范提示词与规则文件。
- **初始状态**：结构化表单生成器。
  - 交付产物：可导出的规则与指令模板
  - 验收准则：包含明确的反模式禁用项（Don'ts）与验证指令
  - 典型失误：只写空泛鼓励语而缺少可执行约束
  - 安全边界：生成后须结合实际项目技术栈做人工裁剪。

#### Lab 16 · MCP Registry 浏览器（`mcp-registry` · 预计 12 分钟）
- **实验目标**：对比组合 GitHub/Postgres/Slack 等 MCP Server，观察实时模拟 JSON-RPC 与 60 分钟 SLA 抖动。
- **初始状态**：带 Quick Load 预设组合、事件日志与抖动注入的交互式浏览台。
  - 交付产物：匹配项目场景的精简 MCP 组合方案
  - 验收准则：能说明不同 Server 组合对上下文和权限面的影响
  - 典型失误：盲目开启全套 Server 导致工具调用冲突或延迟飙升
  - 安全边界：模拟事件流与 60 分钟健康率曲线均为教学沙盘数据，非真实网络请求。

### MCP 工具数量预算与 60 分钟抖动仿真（Lab 03 + Lab 16）

| Server 挂载策略 | 工具总量 | JSON-RPC 上下文开销 | 写操作风险暴露面 |
| :--- | :--- | :--- | :--- |
| **全量盲目接入（7 个 Server）** | 32+ 工具 | 每次请求前置消耗 > 4,500 Tokens | 写工具默认自动执行，极易被间接注入诱导 |
| **按场景精简（2–3 个必需 Server）** | <= 4 工具 | 控制在 800 Tokens 内，调用准确率大幅升高 | 所有 `write` 工具挂 `requireApproval: true` |

- **本地 Inspector 自检命令**：`npx @modelcontextprotocol/inspector npx -y @upstash/context7-mcp`，确认返回 JSON-RPC 工具列表干净且无明文私钥。

### 实验过程说明

### 四沙盒串联实战：规则瘦身 → MCP 权限审校 → 只读伴学导出

在 `cursor-rules` (Lab 14)、`prompt-crafting` (Lab 02)、`mcp-toolbox` (Lab 03) 与 `mcp-registry` (Lab 16) 中连续完成四关检查：

| 阶段 | 操作动作 | 验证目标 |
| :--- | :--- | :--- |
| **Step 1** | 将 18 条 `alwaysApply` 拆分进 `AGENTS.md` + 3 份 `globs` `.mdc` | 全局常驻规则行数降至 200 行以内 |
| **Step 2** | 清理 `mcp.json` 中的 `ghp_` 明文密钥并替换为 `${env:GITHUB_TOKEN}` | 密钥审计扫描通过（0 硬编码凭据） |
| **Step 3** | 禁用陌生第三方写工具自动执行开关（改为 `requireApproval: true`） | 触发 `ASI04` 模拟投毒时执行器成功暂停等待审批 |
| **Step 4** | 调用只读 `/api/mcp/courseware` 导出净化护栏 | 响应中所有反例均自动包裹非可执行参考边界标签 |

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：同时开启 7 个服务器和 18 条互斥规则，记录 Token 膨胀与执行混乱。
- **Stage B（施加边界约束）**：精简至 3 个必需 MCP 服务，将写操作切换为 `requireApproval: true`。
- **Stage C（极值与破坏测试）**：在模拟工单正文嵌入覆盖指令，验证写工具调用前成功暂停等待批准。
::::

::::slot{type="fact" ttlDays="90"}
- **防注入铁律**：`/api/mcp/courseware` 只在导出序列化阶段自动插入非可执行参考边界标签，课程母本 Markdown 中禁止手写 XML 原始标签。
::::
:::
