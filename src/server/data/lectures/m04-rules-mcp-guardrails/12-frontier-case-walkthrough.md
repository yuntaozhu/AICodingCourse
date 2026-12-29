---
moduleId: m4
chapterTitle: "12 · 前沿实战：一人工作台 .mdc 宪法与 MCP 直连"
---

:::concept{id="m4-concept-frontier-case" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 本课前沿开发案例：《一人投研/创作工作台的目录级 `.mdc` 宪法与 MCP 直连》

#### 一、探讨议题
规则文件如何成为 AI 时代的新型源代码？本案通过 `globs` 路径隔离与 `${env:...}` 最小特权 MCP，彻底解决全局规则冲突与密钥泄露。

#### 二、三步本地跟跑指令
1. 拆分 `AGENTS.md`（全局）与 `.cursor/rules/*.mdc`（按目录触发）。
2. 在 `.cursor/mcp.json` 中强制使用 `${env:...}`，禁用未审批的写删权限。
3. 运行静态审计并测试只读查询本地数据库。

#### 三、下课带走产出与验收命令
- **产出物**：目录级 `.mdc` 规则集 + 安全 `mcp.json`。
- **验收命令**：执行 MCP 安全审计（零明文密钥、零越权写工具）。
::::
:::

:::teacher{id="m4-case-script" duration="12m" only="instructor"}
### M4 课堂实操要点
- 展示把 `ghp_` 明文写进 `mcp.json` 被静态审计红灯秒拦的现场，并演练 `globs` 按目录精准注入。
:::
