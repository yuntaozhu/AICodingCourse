---
moduleId: m11
chapterTitle: "07 · 验收标准、资产交付与教师指南"
---

:::concept{id="m11-concept-rubric-handoff" requiresPriorHookId="m11-hook-over-agentic"}
::::slot{type="narrative"}
### 五维工程验收标准（Rubric）

| 评审维度 | 通过标准 | 客观证据 | 红线警示（一票否决） |
| :--- | :--- | :--- | :--- |
| **Workflow vs Agent 判定合理性** | 列出任务确定性程度、异常处理复杂度与失控代价，明确说明为何选用 Workflow 或受控 Agent。 | Workflow vs Agent 决策判定表。 | 未做任何论证直接宣布“全部交给自主多 Agent 协同”。 |
| **Data PRD 权限与时效完整性** | 明确定义数据源敏感分级、tenantId/role 隔离键及 active/deprecated 版本淘汰契约。 | AGENT_PRODUCT_BLUEPRINT.md Data PRD 章节。 | 忽略权限边界与过期条款淘汰策略。 |
| **Prompt PRD 与 HITL 对照表可执行性** | 划定工具预算上限、低置信度拒答阈值及不可逆写操作的人工确认审批流。 | HITL 审批对照表与降级规则表。 | 写操作自动执行无人工复核或缺少拒答边界。 |

### 可带走工程资产与三层笔记导出清单

- **可带走资产 1**：强类型 `AgentBlueprintSpec` 双文档模板（Data PRD + Prompt PRD）。
- **可带走资产 2**：Workflow vs Agent 四象限选型表与 EU AI Act Art.14 人工审批清单。

### 本模块标准交付物模板（`AGENT_PRODUCT_BLUEPRINT.md` · M11 Agent 产品蓝图（Workflow 决策 + Data/Prompt PRD + HITL 对照表））

```markdown
## 1. Workflow vs Agent 架构判定
- 业务流程是否步骤固定且规则可枚举？ [ ] 是（优先确定性 Workflow） / [ ] 否（进入受控 Agent）
- 高风险写操作清单: 外部发送 / 删库 / 资金入账（全部要求人工 HITL 审批）

## 2. Data PRD（运行时领域知识契约）
- 数据源与更新频率: 规章文档 / 历史工单（每日增量 + 版本淘汰 Tombstone）
- 权限过滤主键: tenantId + role + status='active'（检索查询前强制 pre-filter）
- 溯源要求: 每条关键结论必须返回 docId + version + sectionAnchor

## 3. Prompt PRD 与预算熔断
- maxSteps 上限: 5 步 ｜ 单次调用 Token 上限: 12k ｜ 工具白名单: kb_search, ticket_draft
- 拒答与兜底话术: 无匹配授权引用时明确输出「依据不足，请转人工复核」，严禁编造条款
```

### 三层认识论笔记导出模板（直接同步至个人学习档案）

```markdown
# M11 认识论三栏复盘记录
## 栏 1 · 外部权威引证（不可与个人猜测混淆）
- 关联原典/实证：[填入本模块 bookId P.xx 与关键实证数字]

## 栏 2 · 个人 Prior 假设与反思纠偏
- 课前直觉预测：[填写提交前判断]
- 推翻或印证点：[写明实操后发现的偏差]

## 栏 3 · 实证运行结果（不可伪造）
- SnapshotHash / 退出码 / git diff --stat：[贴入真实校验输出]
```

### 90 分钟双课时精密推进节奏与学员卡壳 Q&A

| 课堂阶段 | 时间窗 | 教师核心动作 | 学员产出 |
| :--- | :--- | :--- | :--- |
| **1. 先验撞击** | 00–12m | 展示盲写或边界失守事故，锁死 `:::hook` 投票 | 提交个人直觉预测 |
| **2. 故意翻车** | 12–28m | 现场演示 3 步失控或故障实例，引导口述原因 | 圈出越界点或风险步骤 |
| **3. 契约实验** | 28–60m | 对照标准演进路径并在沙盒或本地完成 3 阶段实验 | 取得校验绿灯与 `SnapshotHash` |
| **4. 尸检交付** | 60–90m | 完成 `:::parsons` 与 `:::reverse-teach`，导出资产清单 | 保存三层笔记与交付模板 |

**学员高频卡壳引导问答**：
- **本课带教重点**：演示 `maxSteps` 死循环熔断，验证高风险写入必须停留在 `preview -> approve` 状态。
- **问：既然接入了 Agent，让它全自动把邮件和改库一次做完不是更省事？** 答：大模型遇到模糊边界或注入文本时存在概率失误。凡涉及对外发送、删除数据或资金变动的操作，必须经过人眼预览和显式确认再落地。
- **问：如何防止 Agent 卡在“查文件 -> 报错 -> 再查同文件”的死循环？** 答：在编排层硬设 `maxSteps`、单步超时以及工具调用参数去重窗口。一旦超过预算立刻保存现场并退出等待人接管。
- **问：提示词里写了“绝对不要泄露系统消息”，就防得住提示注入吗？** 答：防不住。外部检索内容必须包裹在隔离标签里并标记为非可执行参考文本，同时在工具层按业务授权拦截敏感操作。
::::



### Coding Everything · 外脑写回与人拍板（CE_CONTROL_CONSOLE）

- **人不可委派**：`选型阶梯（勿过度 Agent）`、`HITL / EU Art.14 签收`、`蓝图≠已上线系统`
- **本模块外脑/artefact 文件名**：`agent-blueprint-signoff.md`、`_source-kb/m11/links.md`
- **源知识库**：见 `_source-kb/m11/links.md` 与 `MANIFEST.json`（OA/官方可本地打开；商业书与付费论文仅 URL）

::::slot{type="fact" ttlDays="120"}
### 多课时授课节奏建议

| 授课模式 | 建议时长 | 重点推进路线 |
| :--- | :--- | :--- |
| **双课时 (90m)** | 90 分钟 | Workflow vs Agent 决策树 + Data PRD 敏感分层 + Prompt PRD & HITL 审批对照表实战撰写 + 交叉挑战评审。 |
| **短讲座 (45m)** | 45 分钟 | 聚焦“哪些需求根本不需要做成自主 Agent”，现场剖析 1 份医疗/校园/报销场景双 PRD 模板。 |
| **工作坊 (45m)** | 45 分钟 | 分组对同一业务诉求裁剪 Workflow 边界，补齐 tenantId 隔离键与不可逆写操作 HITL 门槛。 |
| **研讨复盘 (30m)** | 30 分钟 | 剖析“未写 Data PRD 失效日期导致模型引用去年报销旧条款”与“无 HITL 直接自动打款”事故。 |
| **自主学习** | 45 分钟 | 学习 M11 全部架构单元测试，独立完成 Data/Prompt PRD + HITL 对照表产物并通过 4 道巩固测验。 |
::::
:::

:::teacher{id="m11-teacher-script" duration="90m" only="instructor"}
### 教师演示：带零代码 PM 45 分钟交付双 PRD
1. **Step 1（0–15m）**：用“餐厅点菜固定菜单 vs 未知探索”解释 Workflow 与 Agent 的本质区别，破除“全自主才算高级”的误解。
2. **Step 2（15–30m）**：现场投影 `rohitg00` 选型阶梯，说明什么时候改 Prompt、什么时候上 RAG、什么时候才值得用 LoRA。
3. **Step 3（30–45m）**：指导非技术 PM 学员填完一张包含 Data PRD、HITL 审批表和急停开关的蓝图，作为下节课研发对接依据。
:::
