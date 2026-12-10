---
moduleId: m9
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m9-sandbox-pglite" engine="pglite" sandboxId="m9-pglite-tx-lab" slideId="m9-pglite-tx-lab"}
在浏览器内存 PGlite 沙盒中亲手运行跨表扣减与异常中断 SQL：对比未包事务（余额扣完但工单插入失败造成脏数据）与 `BEGIN ... ROLLBACK`（状态完全回退守恒）的执行差异。
```sql
CREATE TABLE IF NOT EXISTS org_quotas (
  tenant_id TEXT PRIMARY KEY,
  remaining_credits INT NOT NULL CHECK (remaining_credits >= 0)
);
CREATE TABLE IF NOT EXISTS ticket_audit (
  id SERIAL PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  title TEXT NOT NULL
);
```
:::

:::concept{id="m9-concept-bakeoff-lab" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

#### Lab 07 · Vibe 全栈图谱与报错解码（`vibe-stack-map` · 预计 12 分钟）
- **实验目标**：定位常见建站报错属于前端、服务端还是数据库层，并给出正确修复指令。
- **初始状态**：全栈分层图谱与真实高频报错解码卡。
  - 交付产物：全栈三层职责对照判断记录
  - 验收准则：准确识别 CORS、环境变量缺失、401 鉴权报错的所属层级
  - 典型失误：把后端环境变量问题强行让 AI 改前端组件绕过
  - 安全边界：排查服务端报错时避免把完整含密钥堆栈发给公开讨论区。

#### Lab 11 · 架构决策模拟器（`arch-decision-sim` · 预计 12 分钟）
- **实验目标**：在真实约束下完成数据库、鉴权、部署与可观测性技术选型权衡。
- **初始状态**：多场景全栈架构选型沙盘。
  - 交付产物：贴合团队规模与预算的架构决策记录
  - 验收准则：能解释每个选型背后的运维与安全代价
  - 典型失误：小团队盲目引入过度复杂的分布式微服务
  - 安全边界：选型落地前须核对对应云服务最新隐私与计费条款。

### `PGlite` WASM Postgres 16 事务与唯一锁实验指南

1. **初始化幂等表**：在浏览器 SQL 编辑器运行 `CREATE TABLE stripe_events (event_id TEXT PRIMARY KEY, created_at TIMESTAMPTZ DEFAULT now());`。
2. **并发重放验证**：连续两次执行同 `event_id` 的 `INSERT`，观察第二次准确抛出 PostgreSQL 唯一约束错误码 `23505`，后端捕获后安静返回 `200 OK` 而不重复入账。
3. **局部租户绑定**：所有多表更新包裹在 `BEGIN; SELECT set_config('app.current_tenant_id', $1, true); ... COMMIT;` 内，严禁裸跑全局 `SET`。

### 实验过程说明

### `PGlite` (WASM Postgres 16) + 架构选型模拟实验

在浏览器内加载 `@electric-sql/pglite` 运行以下两组事务对照，无需配置本地数据库服务即可验证 ACID 保护：

| 实验组 | SQL 执行路径 | 发生中途异常后的账户余额结果 |
| :--- | :--- | :--- |
| **无事务裸写** | `UPDATE` 扣款 → 中途 `INSERT` 失败抛错 | 钱已扣但订单未生成（产生不可逆脏数据） |
| **显式事务包裹** | `BEGIN` → `SET LOCAL` → 扣款与建单 → 异常后 `ROLLBACK` | 扣款自动回滚，余额与工单记录保持完全守恒 |

完成后使用 `arch-decision-sim` (Lab 11) 对比“前端状态暂存 vs 后端数据库事务”的适用场景。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：不包裹事务执行双表更新并在中途抛错，观察账户扣款与订单不一致。
- **Stage B（施加边界约束）**：包裹 `BEGIN / set_config(..., true) / COMMIT`，确认异常后自动 `ROLLBACK` 守恒。
- **Stage C（极值与破坏测试）**：用无 Cookie 与错误 Origin 发起请求，对照 5 步白盒解码准确归因分层。
::::

::::slot{type="fact" ttlDays="90"}
- `PGlite` 以约 3.3MB gzipped 体积在浏览器内存运行完整 PostgreSQL 16 引擎，适合 50–200 条教学高频测试数据快速重置。
::::
:::
