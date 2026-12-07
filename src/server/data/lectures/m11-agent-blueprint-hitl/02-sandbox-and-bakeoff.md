---
moduleId: m11
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m11-sandbox-pilot" engine="deterministic" sandboxId="m11-pilot-studio" slideId="m11-pilot-and-parsons"}
**同台对抗实验 2（Routing Workflow vs 自由 ReAct）**：在设计模式推演台中切换「确定性路由（3 步固定流程）」与「无界 ReAct 自由探索」，对比两者在 100 次报销分类请求下的耗时、Token 花费与越权写入事故率。
:::

:::concept{id="m11-concept-bakeoff-lab" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

- 本模块以工作区本地验证命令及交互实验台为核心。

### 实验过程说明

### 同台对抗实验 2（Head-to-Head Bake-Off）：Routing Workflow vs 无界 ReAct

针对主线仓库 `workspace-ticket-kb` 中“工单退款与跨部门审批分流”场景，对比两组跑批结果：

| 对比指标 | Routing 确定性编排 + 审批门 | 无界自主 ReAct Agent |
| :--- | :--- | :--- |
| **端到端耗时** | 约 1.8 秒（固定分类 + 规则校验） | 高达 14–18 秒（反复规划自我质疑） |
| **Token 消耗** | 约 1 倍基准 | 膨胀 12–20 倍 |
| **越权写库风险** | 写操作受 Zod Schema 与 HITL 门控拦截（0 越权） | 曾在第 4 轮尝试直接跳过财务批准修改状态 |

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：保持默认宽松参数运行一次，记录失控特征、报错提示或耗时变化。
- **Stage B（施加边界约束）**：逐项打开类型校验、路径隔离、权限前置过滤或熔断开关，对比结果差异并保存 `SnapshotHash`。
- **Stage C（极值与破坏测试）**：刻意输入违约负载（空串、恶意注入、重复事件或高噪音上下文），确认防线仍能稳定拦截并安全回退。
::::

::::slot{type="fact" ttlDays="90"}
- `DesignPatternPilotStudio`（`pair-agent-product` 模式）支持无代码产品经理选择编排模式并实时生成审校清单。
::::
:::
