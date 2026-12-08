---
moduleId: m2
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m2-misc-env-index" severity="critical" mcpGuardrail="必须将 .env、私钥目录与 dist/ 构建产物加入 .cursorignore；调试超 3 轮未收敛时必须生成交接摘要并重置会话" antiPattern="禁止把真实 .env 密钥暴露进索引或 @codebase，禁止在已污染的长会话里连续追问超过 5 轮"}
**把真实 `.env` 放进全仓索引并漏改动态引用**：未屏蔽 `.env` 不仅会导致凭据外泄风险，而且把全部文件塞进窗口后，模型最容易漏掉跨文件动态拼接的接口路径。

```ts twoslash file=misconception.ts
// @errors: 2322
const endpointPath: `/api/tickets/${string}` = "/api/v1/legacy" as const;
void endpointPath;
```
:::

:::misconception{id="m2-misc-env-and-dynamic-route" slideId="m2-ignore-and-slice" severity="critical" mcpGuardrail="禁止将真实 .env、dist/ 构建缓存与大体积测试快照纳入模型检索上下文；接口改名必须同时运行正则检索检查动态拼接路径" antiPattern="禁止用全仓 @codebase 替代最小调用链切片，禁止把含明文密钥的环境文件拷贝为普通文档供模型读取"}
**纯语义检索在动态路由上的视觉盲区**：当路由通过模板字符串（如 `` `/api/v1/${entity}/submit` ``）拼接时，向量相似度搜索往往召回不到该文件；同时若未配置 `.cursorignore` 屏蔽 `.env`，模型会在摘要或建议中直接复述出敏感密钥片段。

```ts twoslash file=misconception-2.ts
// @errors: 2322
type IgnoredPathRule = "dist/" | "coverage/" | ".env";
// 错误配置：把 .env.example 屏蔽却放行了真实 .env
const wrongIgnoreEntry: IgnoredPathRule = ".env.example";
void wrongIgnoreEntry;
```
:::

:::concept{id="m2-concept-triage-guide" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：把 `.env`、`node_modules` 或上万行日志文件纳入上下文，导致模型注意力稀释或敏感配置外泄。
- **看似正常实则危险**：AI 根据之前报错摘要成功改对了 3 个文件，但因为漏读通过字符串映射调用的第 4 个处理器，运行期才崩。
- **上下文或工具失灵**：在已严重污染的长会话里不断加“注意千万别改错”，反而加重模型注意力负担。
- **止损处置规则**：执行 `kb-m2-cursorignore-baseline` 与状态摘要重启规范，把敏感路径锁在上下文门外。

**临床分诊三问（出现异常时依次核对）**：
1. AI 刚才引用的代码行是否来自真实源码，而不是构建目录、副本或旧对话缓存？
2. 当前会话是否已经连续偏航 3 轮以上，到了必须摘要重启的阈值？

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么先配 `.cursorignore` 再检索？** 排除 `dist/` 和日志后，索引与搜索结果不再被编译生成的混淆文件淹没。
- **为什么必须先看 `index.md` 地图再用 `rg` 精准锚定 3 文件？** 地图给出全貌，正则检索补足动态路由引用，二者配合既省 Token 又不漏调用方。
- **为什么干扰项有害？** 把 `production.env` 复制成文档等于公开泄露凭据；多轮失败仍堆叠旧报错只会加剧注意力稀释。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m2-cursorignore-baseline` 规定：大型导出数据、构建目录、覆盖率报告和二进制日志一律列入忽略规则。
::::
:::

:::parsons{id="m2-parsons-slice" title="按上下文防衰减顺序排列以下操作步骤（含 2 个干扰项）"}
1. `创建 .cursorignore，屏蔽 dist/、coverage/ 与 .env（保留 !.env.example）`
2. `先读仓库 index.md 定位涉及字段修改的调用链`
3. `仅 @ 引用路由、Schema 与对应测试共 3 个源文件`
4. `若第 3 轮仍未修通，把当前目标与阻塞点写入 Scratchpad 后重开会话`
#distractor `把 10 个报错堆栈全文粘贴进原对话末尾并加上三句加粗警告`
#distractor `关闭 .cursorignore 让索引扫描整个 node_modules 目录`
:::

:::parsons{id="m2-parsons-ignore-audit" title="扩展练习：仓库接入 AI 前的降噪与安全配置顺序（含 2 项干扰）"}
1. `检查 git status 识别构建输出目录 dist/ 与覆盖率报告目录 coverage/`
2. `编写 .cursorignore 排除构建产物并屏蔽真实 .env 文件`
3. `保留 .env.example 并在 wiki/index.md 记录核心模块 1 行索引`
4. `用 grep/ripgrep 精准检索调用链中的 3 个目标文件并绑定到会话`
#distractor `将 production.env 复制到 docs/ 下以便 AI 自动校验配置名称`
#distractor `把所有历史归档备份分支合并进主索引供语义搜索参考`
:::
