---
moduleId: m8
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m8-misc-explore-write" severity="critical" mcpGuardrail="长程任务必须使用 init.sh 与强约束 feature_list.json 管理进度，Explore 子代理严禁获得写盘权限，并发开发必须通过 git worktree 隔离" antiPattern="禁止用可随意改写的 Markdown 列表充当长程完成凭证，禁止多个 Agent 共享同一工作目录同时写入"}
**允许 `Explore` 写盘与共用单目录并发踩踏**：当调研代理顺手改了正在编译的配置文件，或者两个后台分支挤在同一个工作区写文件时，错误堆栈会彻底混在一起无法定位。

```ts twoslash file=misconception.ts
// @errors: 2322
type ExploreToolCapability = "read_file" | "grep_search";
const invalidCapability: ExploreToolCapability = "write_file";
void invalidCapability;
```
:::

:::concept{id="m8-concept-triage-guide" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：跨越 20 轮长会话不清理上下文也不写外部状态表，后半段反复破坏前半段已经修好的功能。
- **看似正常实则危险**：并发开了 3 个 Agent 都汇报成功，合并时后者直接抹掉前者写入共享路由的新代码。
- **上下文或工具失灵**：把 M6 云端异步 PR 流程或 M12 运行时 RAG 逻辑误塞进本地编码 Harness 规则里，职责混乱。
- **止损处置规则**：严格执行 kb-m8-long-horizon-harness 与 kb-m8-contract-worktree-convention，并结合 kb-m8-hypothesis-acc-threshold 验证交接效果。

**临床分诊三问（出现异常时依次核对）**：
1. 如果现在立刻关掉这个对话窗口重开新会话，新 Agent 只看仓库文件能接上进度而不破环旧约束吗？
2. 所有并发 Coding Agent 的写入路径白名单交集是不是严格为空？
::::

::::slot{type="fact" ttlDays="90"}
- 当单个长程循环连续 3 轮只改回旧错误而没有新测试变绿，立即强行触发交接重启，不要寄希望于多等两分钟奇迹。
::::
:::

:::parsons{id="m8-parsons-harness" title="按长程 Harness 启动与跨会话交接顺序排列以下步骤（含 2 个干扰项）"}
1. `由 Initializer 生成 init.sh 启动脚本与只增不减的 feature_list.json`
2. `分派只读 Explore 调研上下文，并在独立 git worktree 分支开启单功能实现`
3. `利用 Scratchpad 与 LSP 诊断逐项推进 feature 状态从 pending 到 passing`
4. `上下文接近阈值时执行自动压缩（ACC）并写入含未决风险的 Handoff 交接包`
#distractor `让 Explore 子代理直接写文件并由模型自由删改 TODO.md`
#distractor `两个并发 Agent 在同一默认目录直接同时写入同一组路由文件`
:::

:::parsons{id="m8-parsons-worktree-exec" title="扩展练习：本地多分支并发 Coding Agent 启动与合并顺序（含 2 项干扰）"}
1. `在主分支生成 feature_list.json 任务清单与统一 init.sh 验证入口`
2. `使用 git worktree add 为两个独立子任务各自创建隔离工作目录`
3. `分别限制子代理只修改所属目录内文件并追加写入审计日志`
4. `逐个工作区跑通 init.sh 与客观测试后按顺序合并并清理 worktree`
#distractor `让两个终端代理同时在同一个 main 工作目录里交替写入保存文件`
#distractor `任务超过 15 轮且上下文占满后继续在原窗口追加全量报错日志`
:::
