---
moduleId: m2
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m2-concept-worked-dialogue" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：全仓 `@codebase` 瞎搜 vs 三文件精准切片 + `index.md`
- **失败指令（Bad Prompt）**：
  > `@codebase 把整个项目里的 userId 都改成 authorId，怎么还有编译错误？把刚才 dist 里的报错再看看。`
  - **AI 实际越界动作**：检索了编译后的 `dist/server.js`，按旧构建缓存改写了不相干的监控字段，漏掉动态拼接路由。
- **受控切片指令（Good Slice）**：
  > `Context: 先读 @wiki/index.md 定位调用方，只挂载 @src/db/schema.ts @src/server/routes/tickets.ts @src/lib/apiClient.ts；已配置 .cursorignore 屏蔽 dist/ 与 coverage/。请检查上述 3 文件及字符串路由引用处的字段重命名。`
  - **AI 收敛输出**：Token 占用降约 80%，精准定位 3 处类型定义与 1 处路由字段映射。

### 真实终端执行演练与预期输出

```bash
# Step 1: 先用确定性检索找出真实引用，避免纯语义搜索漏掉动态路由
$ rg -n "userId" src/
src/db/schema.ts:44:  userId: integer("user_id"),
src/server/routes/tickets.ts:91:  const uid = req.body?.userId;

# Step 2: 核对 .cursorignore 屏蔽目录，确保真实 .env 未混入索引
$ cat .cursorignore
dist/
coverage/
.env
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m2-concept-preset-playbooks" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### 可参考 Cursor 规则模板：`20-api-security.mdc`（`服务端接口与数据安全护栏`）
- 适用路径：`server/**/*.ts, db/**/*.sql, vite.config.ts` · `alwaysApply: false`

```markdown
# API & Security Guardrails
- Never inject secrets or GEMINI_API_KEY into frontend bundles or \
```

#### 可参考 Cursor 规则模板：`30-dod-checks.mdc`（`DoD 完成定义与自愈门禁`）
- 适用路径：`全局基线` · `alwaysApply: false`

```markdown
# Definition of Done (DoD)
- Before declaring completion, run \
```

#### M2 标准 `.cursorignore` 基线与 `Scratchpad` 交接模板
```text
# .cursorignore 必拦清单
node_modules/
dist/
coverage/
.env
.env.local
*.log
tmp-frames/
```
```markdown
# Scratchpad.md (连续 3 轮卡壳即开新会话)
- 目标：将 userId 统一迁移为 authorId
- 已改完并通过校验：src/db/schema.ts, src/server/routes/tickets.ts
- 当前唯一未解错误：src/web/TicketForm.tsx:42 TS2339
- 下轮禁扫路径：dist/, coverage/
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::
