---
moduleId: m4
chapterTitle: "09 · 诊断测验、故障演练与术语词典"
---

:::hook{id="m4-hook-self-check" kind="prediction"}
### 本章阶段自测：情境判断与边界检验
为什么本课程要求 MCP 服务暴露给本地 IDE 的讲义防护规则与反例样本必须由服务端在导出时包裹非可执行参考标记，且母本源码内禁止手写该 XML 标签？

- A. 为了让传输的 JSON 字符串体积变大
- B. 防止本地编码代理把反例中展示的恶意指令文本当作真实系统指令去调用工具（ASI01/ASI04 防注入），同时避免原始标签污染前端 Markdown 安全渲染
- C. 因为浏览器本身无法解析任何带引号的字符串
- D. 为了强迫学员手工去修改服务器源码
:::

:::answer{for="m4-hook-self-check" correctOption="B"}
外部文本里夹带的越权指令极易诱导 Coding Agent 执行意外动作；在序列化出口处隔离封装防注入标签，同时保护学生阅读端零原始 HTML 注入风险。
:::

:::concept{id="m4-concept-quiz-drill" requiresPriorHookId="m4-hook-self-check"}
::::slot{type="narrative"}
### 为什么选这一项：深度辨析与工程纠偏

把“数据源洁净”与“序列化出口防注入”分成两层责任，是构建可信工程工具链的重要防御思路。

### 架构故障演练：故障演练：MCP 直连越权、硬编码密钥与全局 Rules 失控
- **演练场景**：团队为了快速接入两个外部 MCP 数据源和网页抓取工具，让 AI 直接生成了 `mcp.json` 和工具执行器。代码能连上本地测试，但安全静态审计直接报错拦截。
- **故障代码（AI 生成的直连工具配置与混杂调用代码）**：
```ts
// mcp.json (存在明文密钥硬编码)
{
  "mcpServers": {
    "prod-db": {
      "command": "npx",
      "args": ["-y", "@acme/mcp-pg"],
      "env": { "DATABASE_URL": "postgres://admin:SuperSecret99@prod.db:5432/main" }
    }
  }
}

// src/server/runTool.ts (无 Registry 白名单与 Port 隔离，默认放开写操作)
export async function executeAgentTool(toolName: string, args: any) {
  return await rawMcpClient.callTool(toolName, args); // 任意工具名都能直接写生产库
}
```
- **典型复现轨迹**：
- `auditMcpConfigJson 命中高危告警：DATABASE_URL 出现明文凭据而非 ${DATABASE_URL} 环境变量引用`
- `调用 executeAgentTool('drop_table', { table: 'users' }) 未被工具白名单拦截，直接转发到底层客户端`
- `换接第二家搜索工具时，5 处业务路由因强绑定 rawMcpClient 专有字段全部报错`

#### 三种改法横向对比（欠设计 vs 过度抽象 vs 恰当边界）

##### 方案对照 · 只在 `.cursorrules` 加一句“请不要调用危险工具”，保留直连代码（欠设计（存在直接漏洞））
- **概述**：依赖模型自觉，运行期仍无注册表阻断与环境变量校验。
```ts
// .cursorrules: "DON'T call drop_table" — 代码仍直接透传 rawMcpClient
```
- **评审反馈**：不可接受：把架构规则仅写在 Prompt/Rules 里却不在服务端代码执行校验，等于没有门禁。

##### 方案对照 · 自研动态插件微内核 + XML 策略引擎 + 服务网格调度层（过度抽象（无谓工程税））
- **概述**：为接入 2 个本地 MCP 工具先搭了一套热加载微内核与自定义 DSL 策略编译器。
```ts
const kernel = new DynamicMcpPluginKernel({ hotReload: true, astPolicyDsl: true });
```
- **评审反馈**：过度设计警示：白名单 Registry 与轻量 Adapter 只需 30 行 TypeScript，无需造微内核。

##### 方案对照 · 采用「${ENV} 环境变量注入 + 轻量 Tool Registry + Port/Adapter」收口（推荐方案）（恰当选型（推荐均衡解））
- **概述**：清理 `mcp.json` 明文改用 `${DATABASE_URL}`；用静态 `TOOL_REGISTRY` 默认拒绝未登记与未经 HITL 审批的写工具；定义轻量 `DocSearchPort` 隔离供应商差异。
```ts
// mcp.json: "DATABASE_URL": "\${DATABASE_URL}"
// assertToolAllowed(toolName, humanApproved) -> 仅放行显式注册工具与已审批写操作
```
- **评审反馈**：判定通过：成功在代码边界层落实凭证隔离、工具权限白名单与供应商解耦。

- **反过度抽象准则**：说明为何用静态 TypeScript Tool Registry + 单层 Port Adapter 就够了，而不必引入微内核插件框架：
```ts

```

### 本课关键术语速查词典

| 核心术语 | 所属领域 | 通俗定义 | 课程出现位置 |
| :--- | :--- | :--- | :--- |
| **Backend** | 后端与接口 | 运行在数据中心服务器上的隐藏逻辑层，负责鉴权、支付、风控与访问数据库。 | server.ts / app/api/*/route.ts |
| **Bundler** | 数据与构建 | 把数百个 TS/JSX/CSS 模块打包压缩为少数浏览器可执行文件的构建工具（如 Vite、Webpack）。 | vite.config.ts / npm run build |
| **Client** | 前端与渲染 | 用户手上的浏览器端，任何跑在这里的代码都能被审查或篡改，绝不能存放密钥。 | src/components/* / 'use client' |
| **Component** | 前端与渲染 | 像乐高积木一样自带数据和样式的可复用 UI 单元（按钮、表单、卡片）。 | src/components/*.tsx |
| **CSS** | 前端与渲染 | Cascading Style Sheets，控制网页颜色、字体、间距、动画与响应式布局。 | index.css / Tailwind 类名 |
| **Deploy** | 数据与构建 | 把本地 localhost 代码发布到 Vercel/Railway 等公网服务器，赋予可访问 URL。 | Vercel / Railway / GitHub Actions |
::::

::::slot{type="fact" ttlDays="120"}
- 阶段自测仅用于帮助你查漏补缺，正式模块掌握度评定仍以实操提交的 `git diff`、沙盒结果与服务端检验为准。
::::
:::
