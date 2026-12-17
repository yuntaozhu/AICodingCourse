---
moduleId: m12
chapterTitle: "07 · 验收标准、资产交付与教师指南"
---

:::concept{id="m12-concept-rubric-handoff" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 五维工程验收标准（Rubric）

| 评审维度 | 通过标准 | 客观证据 | 红线警示（一票否决） |
| :--- | :--- | :--- | :--- |
| **双调用路径分离与 ACL Pre-filter 执行力** | 检索路径严格在查询前校验服务端会话 tenantId、role 与 active 状态，禁止先召回后提示词掩盖。 | Lab 18 验证记录或 retrieveAuthorizedChunks 过滤逻辑测试。 | 把无权限原文放入上下文并仅靠 Prompt 叮嘱“勿透露”。 |
| **Citation Grounding 与 Tombstone 淘汰** | 每条结论绑定 docId/version/section 引用锚点，deprecated 版本召回率为 0，无证据时拒答。 | 带引用结构输出与旧版本冲突测试用例通过结果。 | 允许模型脱离检索上下文自由发挥且无法回溯原文位置。 |
| **运行时循环控制与熔断** | 实现工具白名单、maxSteps/费用硬上限及高危写操作挂起 HITL 机制。 | Lab 19 熔断曲线与 RUNTIME_AGENT_KB_IMPL.md 控制表。 | 无步数上限或无人工审批直接放行不可逆修改。 |

### 可带走工程资产与三层笔记导出清单

- **可带走资产 1**：PostgreSQL `FORCE` + `AS RESTRICTIVE` RLS 安全建表与事务查询模板。
- **可带走资产 2**：编译式 LLM Wiki 四件套（`raw/`、`wiki/`、`index.md`、`log.md` + `AGENTS.md`）。

### 本模块标准交付物模板（`RUNTIME_AGENT_KB_IMPL.md` · M12 运行时 Agent 与领域知识库实现契约（ACL Pre-filter + Eval））

```markdown
## 1. 运行时 KB 六步工程检查
- [ ] Ingestion: 文档切片携带 docId / version / tenantId / allowedRoles / status('active'|'deprecated')
- [ ] ACL Pre-filter: 查询索引前先按 caller.tenantId 与 caller.role 过滤，严禁先召回后靠 Prompt 遮蔽
- [ ] Hybrid + Wiki 路由: 结构化概念走 Wiki 词条路由，长文档走 BM25 + 向量混合召回
- [ ] Tombstone 淘汰: 发现新版本发布立即置 deprecated，检索零命中过期条款
- [ ] Citation Grounding: 输出校验每条事实均有有效引用 ID
- [ ] Dual Eval: 分别跑检索侧（0 越权 / 0 过期）与 Agent 端到端（步数熔断 + HITL 挂起）测试
```

### 三层认识论笔记导出模板（直接同步至个人学习档案）

```markdown
# M12 认识论三栏复盘记录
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
- **本课带教重点**：结合 6 维向量点积心算演示，看清检索层 RLS 前置过滤与 Tombstone 隔离原理。
- **问：只有 80 篇内部经验文档，有必要直接上向量数据库吗？** 答：百篇以内的团队知识优先使用编译式 LLM Wiki（`raw/` + `wiki/` + `index.md`）。零向量运维成本且交叉引用精确，万级以上且并发高时再上混合 RAG。
- **问：把权限校验写在拿到 Top-K 结果之后的提示词里可以吗？** 答：不可以。即使模型最终拒绝回答，邻租户的敏感正文已经进过上下文窗口，遇到越狱问法仍有泄露风险。RLS 必须在 SQL 检索前生效。
- **问：旧版规范删除或改名了，为什么 AI 有时还在引用旧数字？** 答：旧文档对应的向量切片没有失效标记。更新文档时必须同步写入 `status='deprecated'` 墓碑标记，并在查询条件里硬排除过期条目。
::::



### Coding Everything · 外脑写回与人拍板（CE_CONTROL_CONSOLE）

- **人不可委派**：`ACL 预过滤先于生成`、`跨租户探针是否红灯`、`Citation 是否可追溯`
- **本模块外脑/artefact 文件名**：`kb-m12-acl-prefilter-contract.md`、`_source-kb/m12/links.md`
- **源知识库**：见 `_source-kb/m12/links.md` 与 `MANIFEST.json`（OA/官方可本地打开；商业书与付费论文仅 URL）

::::slot{type="fact" ttlDays="120"}
### 多课时授课节奏建议

| 授课模式 | 建议时长 | 重点推进路线 |
| :--- | :--- | :--- |
| **双课时 (90m)** | 90 分钟 | 工程 KB vs 运行时 KB 双链架构 + ACL 检索前强过滤漏洞演示 + Hybrid/Wiki 检索与 Tombstone + Lab 18/19 实战。 |
| **短讲座 (50m)** | 50 分钟 | 直击运行时 RAG 六步调用路径，重点演示“先召回后 Prompt 掩盖导致越权泄密”及“无熔断工具死循环”。 |
| **工作坊 (50m)** | 50 分钟 | 基于 retrieveAuthorizedChunks 骨架扩展 Tombstone 淘汰与引用锚点校验，跑通 Lab 18 & Lab 19。 |
| **研讨复盘 (30m)** | 30 分钟 | 比较纯向量切片 RAG 与结构化 Wiki 索引路由在数学/哲学/合规条目场景下的检索精度与幻觉差异。 |
| **自主学习** | 55 分钟 | 完成 M12 六步调用路径学习 + Lab 18 & Lab 19 沙盘全部验证 + 4 道运行时工程测验。 |
::::
:::

:::teacher{id="m12-teacher-script" duration="90m" only="instructor"}
### 教师演示：一分钟抓出无 RLS 泄露与 Wiki Lint 审计
1. **Step 1（0–15m）**：现场输入注入句，展示不加 RLS 时相邻租户隐私被原样吐出的效果，再开启 `FORCE/RESTRICTIVE RLS` 验证彻底归零。
2. **Step 2（15–30m）**：打开 6 维点积玻璃盒微件，用两行心算消除“高维语义检索很神秘”的错觉。
3. **Step 3（30–45m）**：演示在个人知识库下用 `raw/`、`wiki/`、`index.md`、`log.md` 做一次矛盾页面 `Lint` 审计，说明与企业 RLS RAG 的边界分工。
:::
