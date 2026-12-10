---
moduleId: m9
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m9-concept-worked-dialogue" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：前端绕过报错 vs 服务端三层定界修复
- **失败指令（Bad Prompt）**：
  > `我的提交按钮报 CORS 和 401，帮我在前端 fetch 加上 mode: no-cors 并把用户编号写死传给后端。`
  - **AI 实际越界动作**：生成了无法读取 JSON 响应的 `no-cors` 请求，并且放任后端信任前端伪造的用户编号。
- **受控定界指令（Good Diagnosis）**：
  > `Network 显示 403 且预检 Origin 不匹配。请保持前端仅通过同源代理请求 /api/tickets，在服务端白名单校验 Origin，并把跨表写入放进 BEGIN / set_config(..., true) / COMMIT 事务内。`
  - **AI 收敛输出**：修复了服务端跨域白名单与事务回滚封装，未削弱任何身份校验。

### 真实终端执行演练与预期输出

```bash
# Step 1: 用环境变量体检确认浏览器端不包含敏感 DB URL
$ rg -n "VITE_.*(SECRET|DATABASE_URL)" src/
(empty - clean)

# Step 2: 在 PGlite 或本地 Postgres 验证中途报错时余额保持事务守恒
$ psql -c "BEGIN; UPDATE accounts SET balance = balance - 100 WHERE id=1; ROLLBACK; SELECT balance FROM accounts WHERE id=1;"
 balance 
---------
    1000
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m9-concept-preset-playbooks" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### 全栈调试高频报错速查表

| 高频报错关键字 | 真实归因分层 | 立刻定位修正动作 |
| :--- | :--- | :--- |
| `Cannot read properties of undefined` | 异步请求还在加载中、空数组未设默认值，或后端返回结构与前端假设不一致。 | 增加加载态判断与可选链守卫：if (!data) return <Skeleton /> 或使用 data?.items ?? []。 |
| `Module not found / Cannot find module` | AI 虚构了不存在的组件路径、@/ 别名配置有误，或新增依赖忘记执行 npm install。 | 核对路径大小写与 tsconfig paths 别名。缺失包在终端运行 npm install <pkg>。 |
| `Hydration mismatch (Next.js 高频)` | 在组件初次渲染时直接读取 Date.now()、window.innerWidth、localStorage 或受浏览器插件注入干扰。 | 把依赖浏览器环境或随机值的渲染放进 useEffect(() => setMounted(true), []) 之后执行。 |
| `Too many re-renders` | 在组件函数体顶层直接调用了 setState，或 onClick={fn()} 写成了立即执行而非传函数引用 onClick={() => fn()}。 | 将 setState 移入事件处理函数或带正确依赖项的 useEffect 内。 |
| `ECONNREFUSED` | 数据库/后端服务未启动、.env 里的 PORT 或 DATABASE_URL 配错，或主机用了 127.0.0.1 vs 容器域名不一致。 | 先确认本地 Postgres / Express 进程正在运行，再核对 .env 连接串端口。 |

#### M9 事务局部租户绑定与 PII 脱敏校验模板
```sql
BEGIN;
-- 第三个参数 true 等价于 SET LOCAL，仅对当前事务生效
SELECT set_config('app.current_tenant_id', $1, true);
SELECT id, title, status FROM tickets WHERE id = $2;
COMMIT;
```
```ts
// 接口出参白名单映射，绝不透传 passwordHash 或 internalNotes
return { id: row.id, title: row.title, status: row.status };
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::
