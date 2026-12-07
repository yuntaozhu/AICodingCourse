---
moduleId: m2
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m2-sandbox-slice" engine="deterministic" sandboxId="context-slice" widgetId="bpe-attention-budget" slideId="m2-context-slice-lab"}
在 Lab 17 上下文切片沙盘中剔除测试覆盖率、构建产物和重复日志，观察高信号占比恢复到 75% 以上的临界变化。
:::

:::concept{id="m2-concept-bakeoff-lab" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

#### Lab 17 · 上下文切片与 Token 预算沙盘（`context-slice` · 预计 10 分钟）
- **实验目标**：针对多文件任务装配最小高信噪比文件切片，检验无关目录噪音与 Context Rot 临界点。
- **初始状态**：预设电商鉴权与构建配置混合文件清单，可切换包含文件并实时核算预算。
  - 交付产物：单任务最小文件上下文切片清单与 .cursorignore 排除建议
  - 验收准则：保留核心调用链与测试契约文件，剔除 node_modules/dist/日志与无关路由
  - 典型失误：全仓无差别 @ 引用导致关键约束被淹没在海量无关代码中
  - 安全边界：本地教学沙盘预算，严禁将 .env 等真实凭证文件放入模型上下文。

### BPE Token 膨胀与 Attention 衰减数值对照

- **Attention 计算代价**：序列长度为 `n` 时，标准 Self-Attention 关联计算随 `n²` 增长；上下文塞满冗余 JSON 与构建产物会同时拉高首字延迟与关键约束遗忘率。
- **信号比公式**：`有效上下文信号密度 = 核心调用链关键行数 / 会话总 Token 数`。当总输入突破 30k Tokens 而有效约束不足 150 行时，指令遗漏风险陡增。
- **实践记录项**：在 `bpe-attention-budget` 分别粘贴“未经筛选的 package-lock 片段 + 报错堆”与“3 文件调用摘要”，记录有效信号比变化百分比。

### 实验过程说明

### 沙盒对比观测：`context-slice` (Lab 17) + `bpe-attention-budget`

| 切片方案 | 喂入文件数 | Token 占用 | 有效召回与命中表现 |
| :--- | :--- | :--- | :--- |
| **全仓盲搜** | 50+ 文件（含 `dist/` 与 mock JSON） | 极高 | 命中大量冗余产物，遗漏动态字符串路由第 4 个引用点 |
| **最小 3 文件切片** | 3 个核心调用文件 + `.cursorignore` | 下降约 80% | 完整覆盖类型定义、服务端路由与前端调用处 |

请在 `bpe-attention-budget` 微件中分别贴入含测试报告的上下文与精简后的 3 文件列表，记录压缩前后预算占比。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：保持默认宽松参数运行一次，记录失控特征、报错提示或耗时变化。
- **Stage B（施加边界约束）**：逐项打开类型校验、路径隔离、权限前置过滤或熔断开关，对比结果差异并保存 `SnapshotHash`。
- **Stage C（极值与破坏测试）**：刻意输入违约负载（空串、恶意注入、重复事件或高噪音上下文），确认防线仍能稳定拦截并安全回退。
::::

::::slot{type="fact" ttlDays="90"}
- Lab 17 实操验收要求：在 `.cursorignore` 中正确隔离真实 `.env` 密钥文件，同时保留 `.env.example` 作为字段结构说明。
::::
:::
