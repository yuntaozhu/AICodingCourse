---
moduleId: m4
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m4-misc-tool-poisoning" severity="critical" mcpGuardrail="所有写操作 MCP 工具必须设置 requireApproval=true，凭据必须采用 ${env:...} 引用，外部教材反例与第三方工单正文本身不得作为指令执行" antiPattern="禁止将 ghp_ 或 sk- 密钥明文写进 mcp.json，禁止为全部 .mdc 设置 alwaysApply=true"}
**OWASP ASI04 工具投毒与明文密钥入库**：哪怕工具本身没有破坏性，只要 `mcp.json` 里硬编码了 `${env:...}` 之外的真实明文 Token，一旦提交仓库或被日志打印就会造成凭证失守。同时读取未经净化的外部文本极易触发隐蔽工具调用。

```ts twoslash file=misconception.ts
// @errors: 2322
type SecretRef = `\${env:${string}}`;
const leakedConfigToken: SecretRef = "ghp_hardcoded_secret_never_allow";
void leakedConfigToken;
```
:::

:::misconception{id="m4-misc-prompt-injection-asi01" slideId="m4-four-sandbox-chain" severity="critical" mcpGuardrail="所有来自外部工单、网页或第三方工具返回值的文本一律视为不可信数据，严禁直接串联进系统指令或触发未经审批的写入与删库工具" antiPattern="禁止在 AGENTS.md 或系统规则外再叠加 10 份以上 alwaysApply: true 的互斥规则，禁止将外部输入直接映射为无审批写操作参数"}
**OWASP `ASI01`（间接注入劫持）+ 全局规则税**：当外部工单正文里藏有一句覆盖指令，而你的后端工具又没有划分只读与需人工确认的高危写操作分级时，Agent 会顺从工单里的文字执行越权删除。

```ts twoslash file=misconception-2.ts
// @errors: 2322
interface SafeWriteTool { riskTier: "write"; requireApproval: true }
// 错误：高危写工具关闭了审批门
const badTool: SafeWriteTool = { riskTier: "write", requireApproval: false };
void badTool;
```
:::

:::concept{id="m4-concept-triage-guide" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：抄别人上千行“万能超级规则”全设为 `alwaysApply: true`，导致每次交互信噪比暴跌。
- **看似正常实则危险**：`mcp.json` 语法完全合法、本地也能连上，但把管理员级写删 Token 直接写进文件并推到团队仓。
- **上下文或工具失灵**：同时挂载 8 个以上重复功能 MCP Server，Agent 在类似工具名间频繁选错且耗时倍增。
- **止损处置规则**：遵循 `kb-m4-rules-mcp-audit` 与 `kb-m4-deprecated-always-apply` 执行最小特权与按需挂载。

**临床分诊三问（出现异常时依次核对）**：
1. 我写 UI 按钮时，AI 真的需要读取数据库迁徙守则吗？
2. 如果把这份 `mcp.json` 公开截图发在讲义里，是否会暴露任何真凭证或越权路径？

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么先抽出共性进 `AGENTS.md` 再按 `globs` 拆 `.mdc`？** 全局上下文只承载不超过 200 行的项目共性指令，前后端各自规范只在触碰对应目录时才加载。
- **为什么要先裁剪工具数（≤4）再为写工具加 `requireApproval: true`？** 工具越多模型分心概率越高，精简清单后再落审批锁，才能形成可靠最小权限。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m4-deprecated-always-apply` 与 `kb-m4-rules-mcp-audit` 规定：规则冲突与明文 Token 属于发布阻断级错误。
::::
:::

:::parsons{id="m4-parsons-mcp-setup" title="按安全工程配置顺序排列 Rules 与 MCP 落地步骤（含 2 个干扰项）"}
1. `将跨工具通用命令与禁改目录写进根目录 AGENTS.md`
2. `为服务端与前端目录分别编写带精确 globs 的 .mdc 规则文件`
3. `在 ToolRegistry 中将查询类工具标为 read，并把工具数量精简至 4 个以内`
4. `为 write 类工具设置 requireApproval: true，凭据一律改为 \${env:...} 占位符`
#distractor `把所有 18 份工程与界面规则全部设为 alwaysApply: true`
#distractor `直接把真实数据库管理员密码粘贴进 mcp.json 方便调试`
:::

:::parsons{id="m4-parsons-supply-chain" title="扩展练习：企业接入第三方 MCP Server 安全准入顺序（含 2 项干扰）"}
1. `核对仓库来源、固定具体版本号或哈希摘要并限制仅暴露必要工具`
2. `将明文 Token 替换为 ${env:VAR} 环境变量引用并核对 .cursorignore`
3. `把涉及删改写文件与外部发送的工具设为 requireApproval: true`
4. `用非可执行边界标记测试间接注入样本确保代理不会顺从外源文本指令`
#distractor `一次性启用 15 个默认全自动审批 MCP Server 提升操作流畅度`
#distractor `把个人管理员 Personal Access Token 直接提交到团队共享 mcp.json`
:::
