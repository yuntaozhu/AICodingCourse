---
moduleId: m9
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m9-concept-production-runbook" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### M9 全栈上线前环境与事务排查检查单

- [ ] 浏览器 DevTools 确认静态产物中没有任何 `DATABASE_URL`、`WEBHOOK_SECRET` 等服务端变量。
- [ ] 开发态通过同源代理转发 `/api/*` 或后端显式校验 White-List Origin。
- [ ] 跨表更新（扣减配额 + 创建资源）全部包裹在 `BEGIN ... COMMIT / ROLLBACK` 事务块内。
- [ ] 数据库连接池禁止使用不带 `LOCAL` 作用域的 `SET` 命令。

```bash
# 排查构建产物是否意外把服务端密钥打进客户端静态 js
rg -n "(DATABASE_URL|STRIPE_SECRET|SESSION_SECRET)" dist/assets/ && exit 1 || echo "[OK] 客户端打包干净"
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **页面提示操作成功，刷新后数据依然空白** | 对照浏览器 Network 状态码与数据库真实行 | 前端本地先乐观更新而后端事务静默回滚或跨库写偏 | 在后端路由日志定位真错误并在库层核查写入结果 |
| **用户 A 刷新列表偶现用户 B 的工单记录** | 审计数据库连接池事务边界与 `set_config` 调用 | 连接池执行全局 `SET` 未带 `true` 参数导致状态串号 | 改用 `BEGIN; SELECT set_config(..., true); ... COMMIT;` |
| **前端打包文件意外暴露第三方私有密钥** | 搜索构建目录中是否存在敏感前缀变量 | 把应仅存在于后端 `.env` 的键值写成前端公开前缀 | 撤销并轮换泄露密钥，将调用收拢至服务端 API 代理 |

### 生产可观测性信号（Telemetry Signals）
- **全栈一致性**：端到端写入成功率、CORS / `401` / `500` 接口错误分类占比。
- **数据隔离严密度**：多租户跨账号交叉读取拦截测试 100% 通过记录。

### 上线前一分钟核心核对条目
- 实测前端提交后强制刷新页面数据持久存在，且非本租户查询返回严格 `403` 或空集。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：①意图与权限 · ④追踪与理解
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# SET LOCAL 事务回滚验证
# 五步报错解码
# 环境预检脚本
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：盲修报错=让渡理解；白盒三层分权。
- **外脑**：`WHITEBOX_ENV_PREFLIGHT.md`、`_source-kb/m9/links.md` · 链接库 `_source-kb/m9/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
