---
moduleId: m3
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m3-concept-production-runbook" requiresPriorHookId="m3-hook-webhook-bypass"}
::::slot{type="narrative"}
### M3 商业与权限上线前红线核查单

- [ ] 支付回调路由挂载在全局 `express.json()` 之前并使用原始 `Buffer` 验签。
- [ ] 回调处理验证时间戳窗口并捕获唯一约束 `23505` 防并发重复入账。
- [ ] 全部读写私有资源的 API 均同时具备登录检查（401）与所有权/角色校验（403 IDOR 防护）。
- [ ] 大型媒体附件已与主业务数据库标量表分离，严禁 `<BLOB>` 入主库。

```bash
# IDOR 与未登录接口冒烟回归命令示例
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/tickets/1002
# 期望返回 401；携带 UserA Cookie 请求 UserB 资源期望返回 403
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **支付网关重复回调导致余额双倍增加** | 查询 `webhook_events` 主键冲突日志 | 先查后插竞态绕过、缺少表级 `PRIMARY KEY` | 建立唯一事件键并捕获 `23505` 返回 `200 OK` |
| **客户端直传订单金额被篡改下单** | 抓取下单 `POST` 请求体与服务器算价日志 | 轻信前端传入价格而非数据库查询结果 | 强制仅接收 `skuId` 与数量并在服务端算价 |
| **并发更新库存出现超卖负数** | 审计 SQL 事务隔离与行级锁日志 | 读取余额和扣减未放在同一原子 SQL 更新内 | 改为 `WHERE stock >= $qty` 条件原子更新 |

### 生产可观测性信号（Telemetry Signals）
- **交易与状态完整性**：Webhook 重复投递 `23505` 幂等命中次数、账单总额负向核对零差异。
- **服务端算价命中率**：100% 订单金额由后端源表实时核算。

### 上线前一分钟核心核对条目
- 用同一 `event_id` 连续两次发送模拟 Webhook，库中仅保留 1 条流水且两次皆返 `200`。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：①意图与权限 · ②反馈与验真
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# 伪造 body 负向验真
# 并发重试唯一锁
# npx tsc --noEmit
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：人守信任边界；伪造请求必须红灯。
- **外脑**：`WEBHOOK_LAUNCH_CHECKLIST.md`、`_source-kb/m3/links.md` · 链接库 `_source-kb/m3/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
