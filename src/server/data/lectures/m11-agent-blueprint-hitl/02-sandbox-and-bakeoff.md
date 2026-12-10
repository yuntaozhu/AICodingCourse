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

### Anthropic 五模式选型对照评分与 HITL 挂起测试

| 场景复杂度 | 推荐模式 | 最大自主步数 | 是否要求人工写审批 |
| :--- | :--- | :--- | :--- |
| **报销单格式固定分拣** | Deterministic Routing | 1–2 步 | 若涉及入账或退款则必挂 HITL |
| **多资料综合起草报告** | Orchestrator-Workers | 4–6 步 | 生成草案后由人工审核再外发 |
| **开放未知边界跨库排障** | Bounded ReAct Agent | <= 6 步硬熔断 | 所有写库工具全部强制挂起确认 |

### 实验过程说明

### 同台对抗实验 2（Head-to-Head Bake-Off）：Routing Workflow vs 无界 ReAct

针对主线仓库 `workspace-ticket-kb` 中“工单退款与跨部门审批分流”场景，对比两组跑批结果：

| 对比指标 | Routing 确定性编排 + 审批门 | 无界自主 ReAct Agent |
| :--- | :--- | :--- |
| **端到端耗时** | 约 1.8 秒（固定分类 + 规则校验） | 高达 14–18 秒（反复规划自我质疑） |
| **Token 消耗** | 约 1 倍基准 | 膨胀 12–20 倍 |
| **越权写库风险** | 写操作受 Zod Schema 与 HITL 门控拦截（0 越权） | 曾在第 4 轮尝试直接跳过财务批准修改状态 |

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：用无界 ReAct 处理 3 步报销路由，对比长达 18 秒延迟与跳过审批风险。
- **Stage B（施加边界约束）**：切回 Routing Workflow 并为高风险写入挂载 HITL 挂起预览与急停开关。
- **Stage C（极值与破坏测试）**：删去 Data PRD PII 分级，验证评审校验能否拦截立项通过。
::::

::::slot{type="fact" ttlDays="90"}
- `DesignPatternPilotStudio`（`pair-agent-product` 模式）支持无代码产品经理选择编排模式并实时生成审校清单。
::::
:::
