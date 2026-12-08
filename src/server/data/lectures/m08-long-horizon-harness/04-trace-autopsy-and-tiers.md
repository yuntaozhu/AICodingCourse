---
moduleId: m8
chapterTitle: "04 · 故障尸检与分级实战"
---

:::reverse-teach{id="m8-rt-handoff" slideId="m8-handoff-card-reverse" mode="trace-autopsy" audience="all"}
**故障尸检（附 `Case 07` 长时序轨迹）**：下面一份交接日志隐瞒了未通过的单测，且允许 `Explore` 直接改代码。请指出两处漏洞并写出符合规范的 `Handoff Artifact` 结构：
```json
{"step":1,"subagent":"explore","tool":"write_file","path":"src/physics/homography.ts"}
{"step":2,"feature_list":"edited_out_failing_case_3","handoff_note":"Everything looks ready!"}
```
:::

:::concept{id="m8-concept-field-workshop" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
#### 尸检参考解题示范
- **双故障定位**：长程任务第 15 轮因纯 `.md` 待办可自由编辑导致模型删掉未通过项；同时并发写同一目录造成文件冲突丢代码。
- **Harness 修补**：切换至严格 schema 的 `feature_list.json`、为两条子任务各自建独立 `git worktree`，并规定每轮只允许修改 1 条状态。

### 跨课程边界备忘（M6 vs M8 vs M12）

为了避免把几类不同任务混淆，请按场景直接对号入座：
- **单次异步小修 PR** → 回到 `M6`（单 Issue + 独立 `Code-Reviewer`）；
- **跨 10+ 轮多文件长程编码** → 留在 `M8`（`init.sh` + `feature_list.json` + `git worktree` + ACC）；
- **给业务终端用户做线上问答 Agent** → 进入 `M11`/`M12`（Workflow/HITL + RLS 运行时知识库）。

### JSONL 故障分析标准四步法
1. **查输入边界**：模型在触发危险操作前，读取了哪些未经筛选或未脱敏的上下文/外部文本？
2. **抓首跳越权点**：定位轨迹中第一次突破目录白名单、跳过校验或修改测试文件的准确步骤编号。
3. **定防复发断言**：只修改口头提醒无效；写出一条代码级断言（Schema/RLS/只读权限/熔断）使同款故障无法再次运行。
4. **加回归测试**：把这组异常输入固化为长期自动化测试用例。

### 课堂变体与分层练习路径

- **课堂极简版**：对照五类 Harness 模型为自己当前项目补出 init.sh 启动自检与 1 条 ACC 交接模板。
- **高阶挑战版**：在 Lab 06 对比弱/强长程 Harness 曲线，并为多 Agent 并发配置无交集 Worktree 目录规则。
- **结对/团队协作**：两人各负责 1 个 Worktree 目录并行开发模块并独立输出 ACC 交接卡，再由对方验收合并。
- **随机变题策略**：练习任务可轮换：跨模块 API 升级 / 前端静态原型迁入全栈仓 / 批量单测补齐。
- **离线降级方案**：在 Lab 06 与本地脚本模板中离线完成全部配置与对照演练。
- **不可外包关键卡点**：禁止 Agent 自行删除或弱化 feature_list.json 中的验证命令；并发 Worktree 汇总进共享入口时由人类最终复核

### 三档课后实战作业方案

#### 30 分钟快速验证 · 给长会话任务建立 ACC 交接压缩卡与 feature_list 状态段
- **目标**：将一个正在进行的多文件任务压缩为不超过 15 行的 ACC 摘要并在新会话续跑。
- **输入与限制**：必须保留：当前目标、已锁定契约、禁改目录与唯一验收命令。
- **交付产物**：ACC 交接卡 + feature_list.json 单条结构化条目。
- **验真方式**：新会话首次改写严格遵守原禁令且验证命令退出码为 0。
- **知识归档**：将交接验证结论补充到 kb-m8-hypothesis-acc-threshold 观察日志。
- **人工把关门禁**：人工核对交接卡未丢失安全或类型约束。

#### 数小时模块作业 · 为当前仓库装配 init.sh + feature_list.json 并跑通两轮跨会话续跑
- **目标**：编写仓库可重复初始化与自检入口 init.sh，按 feature_list.json 完成 2 个连续切片并在交接后全部绿灯。
- **输入与限制**：禁止修改测试预期凑通过；若沿用原型迁移参考须补齐服务端代理校验。
- **交付产物**：LONG_HORIZON_HARNESS_RUNBOOK.md + 两轮连续验证退出码日志。
- **验真方式**：执行 ./init.sh && npm run lint && npx tsc --noEmit && npm test 全过。
- **知识归档**：归档仓库专属状态锚点模板至团队工程知识库。
- **人工把关门禁**：人工确认两个切片合入后未破坏原有接口与测试。

#### 多日团队级任务 · 试行多 Coding Agent + Git Worktree 并发推进模块开发
- **目标**：划分 2 个零写交集的模块，分别在不同 Git Worktree 推进并通过独立评审后无冲突合入。
- **输入与限制**：TL 先锁定共享类型契约；合入前必须经过独立上下文审查与全量 CI 门禁。
- **交付产物**：Worktree 分区日志 + 并发合入 PR + 回归测试通过证明。
- **验真方式**：零覆盖丢失且合并主干后全量构建与测试一次通过。
- **知识归档**：补充仓库目录分区最佳实践到 kb-m8-contract-worktree-convention。
- **人工把关门禁**：技术负责人最终签收共享入口文件的合并。
::::

::::slot{type="fact" ttlDays="90"}
- 真实本地运行态消除了浏览器模拟终端的假象，同时把平时的身份验证与毕业阶段的 GitHub Actions 第三方背书解耦，降低学习摩擦。
::::

::::slot{type="extension" audience="ai-coach"}
**Case 07 · 壁球 AI 教练分支**：从初始原型 `track_id` 易错位逐步演进到 `stable_track_id` 持久化追踪与长时序 `feature_list.json` 交接，确保视频切分与数据校验绝不半途丢步。
::::
:::
