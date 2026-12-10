---
moduleId: m13-eng
chapterTitle: "04 · 故障尸检与分级实战"
---

:::reverse-teach{id="m13-eng-rt-replay" slideId="m13-eng-typst-handoff" mode="trace-autopsy" audience="eng"}
**故障尸检（Failure-to-Replay）**：下面是一条线上工单系统的 429 超时崩溃与 `error: null` 误报轨迹，请将其冻结为一条可复现的回归测试用例并写明 2 项混沌降级期望：
```json
{"step":1,"upstream_model":"429 Rate Limit","fallback":"none","http_status":500}
{"step":2,"mcp_response":{"ok":true,"error":null},"promptfoo_span":"ERROR_FALSE_POSITIVE"}
```
:::

:::concept{id="m13-eng-concept-field-workshop" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
#### 尸检参考解题示范
- **生产雪崩定位**：`error: null` 触发评测框架误报为失败。上游 429 限流无备用降级引起全请求挂死。同时缺少历史故障回放导致旧越权路径复发。
- **最终修正路径**：响应成功时剔除 `error` 键、配置模型降级与 0 引用拒答、将典型越权对话冻结写入 Replay 用例并通过 GitHub Actions OIDC 完成验签。

### 全课程 M1–M13 生产主线交付总览

走到 `M13-Eng`，你的 `workspace-ticket-kb`（或等权自选工程项目）已经完整贯穿全课程体系：
- **规划与边界（M1/M2/M4）**：四段式蓝图 + `AGENTS.md` + `globs` `.mdc` + Zod `ToolRegistry`。
- **全栈与幂等（M9/M3/M10）**：`SET LOCAL` 事务 + `rawBody` + `23505` + WCAG 2.2 AA 三态界面。
- **自愈与长程（M5/M6/M7/M8）**：冻结测试 + LSP + `Code-Reviewer` 隔离 + `init.sh` / `feature_list.json` / `prevRecordHash`。
- **知识与交付（M11/M12/M13）**：Workflow/HITL + RLS RAG/LLM Wiki + 5 类混沌降级 + Failure-Replay + OIDC + `Typst` 手册。

### JSONL 故障分析标准四步法
1. **查输入边界**：模型在触发危险操作前，读取了哪些未经筛选或未脱敏的上下文/外部文本？
2. **抓首跳越权点**：定位轨迹中第一次突破目录白名单、跳过校验或修改测试文件的准确步骤编号。
3. **定防复发断言**：只修改口头提醒无效。写出一条代码级断言（Schema/RLS/只读权限/熔断）使同款故障无法再次运行。
4. **加回归测试**：把这组异常输入固化为长期自动化测试用例。

### 课堂变体与分层练习路径

- **课堂极简版**：基于 M12 骨架补充完整双层 Eval 验证清单，并跑通 1 组检索侧 + 1 组熔断侧自动化测试。
- **高阶挑战版**：构建完整可运行的行业垂直 Agent 系统（如校园会议系统 / 合规问答助手），交付零越权报告与完整五类 Harness Runbook。
- **结对/团队协作**：双人分工：一人主攻运行时 KB 索引与双层 Eval 套件，一人主攻 Agent 状态机、HITL 门禁与仓库 Coding Harness 装配，通过 PR 互审合并。
- **随机变题策略**：Capstone 选题可选：校园会议协同系统 / 哲学文献精准溯源检索 / 企业内部合规助手。
- **离线降级方案**：在本地环境运行完整 TypeScript 检索与控制流测试集，提交命令行退出码 0 证据。
- **不可外包关键卡点**：严禁删改 Eval 测试用例凑通过（Anti-Reward-Hacking）。所有外部凭证与数据库隔离必须在服务端强制执行

### 三档课后实战作业方案

#### 30 分钟快速验证 · 核对 Capstone 上线前双层 Eval 差距清单
- **目标**：对照 kb-m13-eng-dual-eval-suite 为当前工程补齐缺失的越权、过期与熔断用例列表。
- **输入与限制**：每项差距必须对应具体待写测试文件名与期望退出码。
- **交付产物**：双层 Eval 差距核查单。
- **验真方式**：同组研发一眼能确认测试覆盖无明显安全/时效盲区。
- **知识归档**：补录项目特定领域的容易漏测边界样例。
- **人工把关门禁**：研发负责人复核未放过任何 P0 级别安全探测缺口。

#### 数小时模块作业 · 完成并验证单项目版 ENG_CAPSTONE_DELIVERY.md 工程交付
- **目标**：独立完成带内存或本地存储的运行时 KB + Agent 服务、双层 Eval 套件与仓库五类 Harness 配置。
- **输入与限制**：严禁硬编码真实密钥，严禁以修改测试预期凑通过。
- **交付产物**：可运行服务 + 测试套件全绿输出 + ENG_CAPSTONE_DELIVERY.md。
- **验真方式**：执行 npx tsc --noEmit && npm test（含 0 越权/0 过期/熔断断言）全部退出码 0。
- **知识归档**：将通用双层 Eval 脚手架回写进个人或团队工程知识库。
- **人工把关门禁**：本人签署 Anti-Reward-Hacking 核查与安全边界确认。

#### 多日团队级任务 · 团队协同交付生产级 Agent 应用并接入 CI 双层回归门禁
- **目标**：通过 Worktree / PR 分工协作，实现端到端业务 Agent 应用并在 CI 自动跑通双层 Eval 与密钥扫雷。
- **输入与限制**：PR 合入必须经过独立上下文审查与自动化测试通过。
- **交付产物**：完整生产应用 PR + CI Eval 报告 + 团队维护 Runbook。
- **验真方式**：连续 3 次模拟文档/规则增量更新后，CI 全量门禁稳定 100% 拦截回退且正向回归绿灯。
- **知识归档**：正式升级团队知识库工程条目与运行时条目版本号。
- **人工把关门禁**：技术负责人与产品治理负责人（M13-Gov）联合签收上线。
::::

::::slot{type="fact" ttlDays="90"}
- `Typst` 编译引擎不依赖复杂前端网页打印，在容器内置思源黑体与 JetBrains Mono 后可毫秒级输出高对比度浅色工程交付手册。
::::

::::slot{type="extension" audience="ai-coach"}
**Case 07 · 壁球 AI 教练分支**：把整套架构迁移到任意垂直个人助理（如网球、健身动作评估、口语私教或琴房陪练），保持物理标定与确定性计算先行、大模型只负责可控表达与引用溯源。
::::
:::
