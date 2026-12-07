---
moduleId: m11
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m11-concept-book-seminars" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《AI Engineering: Building Applications with Foundation Models (Chip Huyen)》（`ai-engineering-chip-huyen`）
- **作者 / 来源**：O'Reilly · Chip Huyen · 分类：AI Engineering
- **核心论点**：全面阐述大模型应用工程体系：模型评测基准、Prompt 与 Context 工程、RAG vs 长上下文权衡、Agent 工具链与生产防幻觉护栏。
- **在本课落地应用**：支撑 M2 上下文去噪与 M5 评测完整验证流程：教独立开发者如何建立客观可复现的 Eval/DoD 体系，而非靠主观体感调优。

#### 《AI Agents in Action》（`ai-agents-in-action`）
- **作者 / 来源**：Manning · 分类：AI Engineering
- **核心论点**：深入剖析自主智能体的记忆、规划、工具调用 (Tool Use)、多 Agent 协同模式与人机共驾回环。
- **在本课落地应用**：丰富 M4 MCP 工具协议与 M6 Cursor Background Agents 异步任务剖析的实战代码模板。

#### 《Building Applications with AI Agents: Designing and Implementing Multiagent Systems》（`building-apps-ai-agents`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：系统梳理多 Agent 编排拓扑（顺序、路由、监督者、辩论）、状态共享契约与工具沙盒隔离原则。
- **在本课落地应用**：与 M4 Agent Teams“Contract-First 契约先行 + Worktree 隔离”教学页深度核对一致，给出生产级多智能体设计范式。

#### 《Generative AI Design Patterns》（`generative-ai-design-patterns`）
- **作者 / 来源**：O'Reilly · 分类：AI Architecture
- **核心论点**：归档生成式 AI 领域的 30+ 经典工程设计模式：结构化输出、Context Caching、流式反馈、多模态路由与可信降级。
- **在本课落地应用**：提炼为 Cursor `.cursor/rules` 的架构模式清单，帮助开发者为 Express `/api/*` 与前端流式交互选择标准解。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步；若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m11-concept-team-kb-templates" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### Agent 产品蓝图双文档：Data PRD + Prompt PRD + HITL 对照表（`kb-m11-agent-prd-blueprint` · 运行时领域工坊）
- **核心摘要**：先用 Workflow vs Agent 决策树排除过度设计，再通过 Data PRD 锁定隐私与失效代价、Prompt PRD 锁定工具预算与人工升级条件。
- **启用场景**：开发或评审任何多步骤 AI 应用（会议助手、医疗 GEO、数学建模 Wiki、客服代理）之前。
- **禁区警示**：能用确定性脚本与表单解决的流程，不要强行做成自主多轮 Agent。
- **验收门禁**：Data PRD 必须显式标注 PII 分级与权限隔离键；写操作工具挂 humanApprovalGate。

```markdown
## 1. Data PRD
- 数据源与敏感级别: [public | internal | restricted-PII]
- 权限隔离键: tenantId + roleScope（检索前强过滤）
## 2. Prompt PRD & HITL
- 工具白名单预算: <= 4 个（写操作必须挂 humanApprovalGate）
- 拒答与升级条件: 检索置信度 < 0.65 或命中过期版本时中止生成并转交人工
```

#### 个人 AI 教练运行时契约：论文 KPI 溯源 + 物理 Sanity 前置门禁（`kb-m12-ai-coach-paper-rag` · 运行时领域工坊）
- **核心摘要**：AI 教练绝不直接对未校验的视频坐标或像素指标自由发挥；必须先通过确定性物理/Schema 门禁，再检索已授权的运动科学论文条款生成带引用的训练复盘，并按 athleteTenantId 严格隔离私有训练视频。
- **启用场景**：设计或上线任何读取个人训练数据并给出改进处方的 AI 教练应用时。
- **禁区警示**：严禁绕过物理上界断言读取旧版 <BLOB> / 像素速率报告，也不得把个人业余分析包装成医疗或职业执教诊断。
- **验收门禁**：coach-sanity-eval-v1 零跨学员视频泄露（0%）｜已废弃 <BLOB> 流程 0 召回 ｜ 物理超速切片触发拒答。

```markdown
## AI 教练运行时 3 道硬闸门
1. Pre-filter ACL: athleteTenantId + active (屏蔽 deprecated <BLOB>/像素报告)
2. Deterministic Sanity Gate: BLOB == 0 且 maxSpeed <= 9.0 m/s 才允许触发 LLM 解说
3. Citation + Disclaimer: 建议必须附论文依据 [Buote et al., 2016]，声明不替代专业教练/医学诊断
```
::::

::::slot{type="extension" audience="eng"}
**双线知识库隔离守则**：开发规范库（`teamKnowledgeBase`）服务本地 IDE 编写与审查，运行时知识库（`runtimeKnowledgeBase`）服务线上 Agent 检索与权限控制，二者检索源与导出产物必须严格分离。
::::
:::
