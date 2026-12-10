---
moduleId: m9
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m9-misc-vite-secret" severity="critical" mcpGuardrail="服务端凭据严禁使用 VITE_ 前缀暴露给前端。多租户查询必须在事务内使用 set_config(..., true)" antiPattern="禁止为了消除 CORS 或 401 报错而注释服务端鉴权，禁止在前端打包变量写入数据库与 API 密钥"}
**用 `VITE_` 暴露密钥与删鉴权修报错**：很多初学者看到后端报错 `Missing API Key` 后，顺手把密钥改成 `VITE_GEMINI_API_KEY` 并在前端直接 `fetch`，导致整条密钥随着静态 JS 暴露给所有访客。

```ts twoslash file=misconception.ts
// @errors: 2339
declare const importMetaEnv: { VITE_PUBLIC_APP_NAME: string };
// 服务端私有密钥绝不应存在于客户端环境变量类型中
const leakedSecret = importMetaEnv.DB_ADMIN_PASSWORD;
void leakedSecret;
```
:::

:::misconception{id="m9-misc-global-set-leak" slideId="m9-pglite-tx-lab" severity="critical" mcpGuardrail="数据库连接池环境下设置租户会话变量必须包裹在事务内并使用 set_config(..., true) 或 SET LOCAL。禁止客户端直接访问敏感表" antiPattern="禁止在连接池连接上执行无作用域的全局 SET 语句，禁止用前端 fetch no-cors 掩盖服务端跨域配置缺陷"}
**连接池中的「幽灵租户号」**：Node/Express 应用复用同一批 PostgreSQL 长连接。
如果在事务外执行全局 `SET app.current_tenant_id = 'acme'`，请求结束连接归还池中，下一位属于 `beta` 租户的请求就会读取或写入 `acme` 的数据。

```ts twoslash file=misconception-2.ts
// @errors: 2345
declare function bindTenantScoped(mode: { isLocalTransaction: true; tenantId: string }): void;
// 漏掉事务局部作用域标识，编译期应直接拒绝不安全调用
bindTenantScoped({ isLocalTransaction: false, tenantId: "acme" });
```
:::

:::concept{id="m9-concept-triage-guide" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：1 人小工具硬上微服务+多数据库消息队列，连本地启动都要半小时，AI 每次改一个功能都要同时改 4 个仓库。
- **看似正常实则危险**：为了消除前端报错，AI 把失败回调全改成 `catch { return mockData }`，表面一切正常实则后端早就挂了。
- **上下文或工具失灵**：把服务器 500 报错当成浏览器问题让 AI 疯狂改 React 组件，来回 5 轮毁掉整个页面状态。
- **止损处置规则**：遵循 `kb-m9-debug-adr-template` 五步排查与 `kb-m9-deprecated-blind-vibe`（禁止无定层盲贴）。

**临床分诊三问（出现异常时依次核对）**：
1. 看一眼 Network 面板状态码和服务端日志，错到底出在哪一层？
2. 这个技术选型如果半年后只有我一个人维护，半夜出问题能最快定位恢复吗？

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么先排查 `Network` 面板再改代码？** 前端报错文字往往高度相似（比如一律表现为页面没反应），不看 HTTP 状态码就动手改只会越改越偏。
- **为什么数据库写入要包在 `BEGIN ... COMMIT` 中？** 多表更新（扣减配额 + 新增工单）一旦中途报错，只有原子事务能保证自动 `ROLLBACK`，不留下半截脏记录。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m9-debug-adr-template` 规定：禁止在未区分 HTTP 层/鉴权层/SQL 层之前把完整控制台截屏无脑反复贴给 AI。
::::
:::

:::parsons{id="m9-parsons-debug" title="按三层定位因果顺序排列全栈报错排查动作（含 2 个干扰项）"}
1. `打开浏览器 Network 面板确认报错发生阶段与 HTTP 状态码`
2. `查看服务端路由日志与环境变量配置，区分鉴权缺失还是 CORS 白名单未配置`
3. `检查数据库迁移是否执行以及事务内是否使用 set_config(..., true)`
4. `在服务端修复路由逻辑并补充对应边界单测`
#distractor `给前端 fetch 加上 mode: 'no-cors' 并把数据存进 localStorage`
#distractor `将数据库连接串命名为 VITE_DATABASE_URL 以便前端直接读写`
:::

:::parsons{id="m9-parsons-env-preflight" title="扩展练习：全栈应用启动前环境与鉴权自检顺序（含 2 项干扰）"}
1. `核对 .env 仅存放在服务端且未以 VITE_ 前缀暴露敏感密钥`
2. `检查 API 路由 CORS 白名单与 Session 中间件挂载顺序`
3. `使用事务包裹跨表写操作并捕获唯一约束冲突错误码`
4. `在浏览器 Network 与后端日志双侧确认 HTTP 状态码语义`
#distractor `把数据库管理员密码写入 VITE_ADMIN_SECRET 方便前端调试直连`
#distractor `遇到 401 报错时把路由鉴权中间件临时注释并直接提交代码`
:::
