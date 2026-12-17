---
moduleId: m12
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m12-concept-production-runbook" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### M12 运行时 RAG 与知识库安全核查单

- [ ] 检索主表启用了 `ENABLE` + `FORCE ROW LEVEL SECURITY` 且策略声明为 `AS RESTRICTIVE`。
- [ ] 所有会话隔离均放在事务内执行 `set_config('app.current_tenant_id', $1, true)`。
- [ ] 查询条件强制附带 `status = 'active'`，过期 Tombstone 文档绝对零召回。
- [ ] LLM Wiki 场景严格锁死 `raw/` 只读权限，周期性执行 Lint 巡检死链与矛盾。
- [ ] 输出层已挂载 `verifyCitationGrounding` 引用集合交集检验。

```sql
-- 核查 PostgreSQL 目标表是否已真正强制开启 RLS（应返回 relrowsecurity=true, relforcerowsecurity=true）
SELECT relname, relrowsecurity, relforcerowsecurity FROM pg_class WHERE relname = 'kb_chunks';
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **问答结果引用了隔壁部门的内部薪资文件** | 检查向量检索 SQL 是否先执行租户过滤 | 仅靠提示词让模型“自行忽略”别家资料，未启用数据库级过滤 | 补全强制前置 SQL 条件与严格 RLS 策略 |
| **制度去年已废止，AI 仍信誓旦旦给出旧数字** | 检索源库文档的 `status` 状态与清理状态 | 索引内旧文档切片未加 `deprecated` 墓碑隔离 | 打标废止文档并在查询过滤中硬性排除失效片段 |
| **知识库无对应条目时 AI 顺畅编造出不存在条款** | 检查相似得分阈值下限与引用交集校验结果 | 相似度过低时未触发统一安全拒答 | 设死最低置信门槛与引文 ID 存在性核查，缺证据即拒答 |

### 生产可观测性信号（Telemetry Signals）
- **隐私隔离度**：跨租户越权探针泄露率（严格要求为 0%）。
- **知识鲜活度**：过期失效条目零召回率、无出处回复自动拒答命中率。

### 上线前一分钟核心核对条目
- 在检索层注入另一租户标识与过期条例测试集，核查全部返回空集或规范拒答声明。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：①意图与权限 · ②反馈与验真
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# 跨租户拒答 Eval
# RLS set_config 验证
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：先过滤再生成；第二外脑生产面。
- **外脑**：`kb-m12-acl-prefilter-contract.md`、`_source-kb/m12/links.md` · 链接库 `_source-kb/m12/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
