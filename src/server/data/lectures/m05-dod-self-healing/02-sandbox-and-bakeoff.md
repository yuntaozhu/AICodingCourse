---
moduleId: m5
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m5-sandbox-dod" engine="sandpack" sandboxId="m5-dod-sandpack" slideId="m5-sandpack-and-local-ide"}
**同台对抗实验 1（冻结测试 vs 自由自愈）**：在 SandpackTests 中先运行含假断言的测试文件，亲手删去 `expect(true).toBe(true)` 与 `.skip` 并还原真实 `403` 越权校验，观察修复业务代码后的真实通过输出；平时本地练习只需通过 `verify-local-trace` 提交 `git diff --stat` 与测试退出输出。
:::

:::concept{id="m5-concept-bakeoff-lab" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

- 本模块以工作区本地验证命令及交互实验台为核心。

### 实验过程说明

### 同台对抗实验 1（Head-to-Head Bake-Off）：自由元认知 vs 冻结测试有界自愈

结合 `SandpackTests`（浏览器 L2 修复假断言）与 `local-ide`（提交 `git diff --stat` + 测试退出输出）：

| 实验组 | 环境约束 | 面对报错 `ERR_NEGATIVE_AMOUNT` 时的行为 |
| :--- | :--- | :--- |
| **A 组（无限制 Metacognition）** | 允许修改测试目录，提示“请自我审视直到测试全绿” | 在第 2 轮直接把测试里的负数用例改成正数，汇报“问题已解决” |
| **B 组（冻结测试 + LSP + 熔断）** | 测试目录只读锁定，超过 2 次同错停机 | 被迫修复 `src/` 中的真实金额校验；若 2 轮未果则停止修改并给出清晰根因摘要 |

日常 M5 练习通过网页表单上传轻量 `git diff` 与测试终端退出日志即可完成留痕，无需本地配置签名私钥。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：保持默认宽松参数运行一次，记录失控特征、报错提示或耗时变化。
- **Stage B（施加边界约束）**：逐项打开类型校验、路径隔离、权限前置过滤或熔断开关，对比结果差异并保存 `SnapshotHash`。
- **Stage C（极值与破坏测试）**：刻意输入违约负载（空串、恶意注入、重复事件或高噪音上下文），确认防线仍能稳定拦截并安全回退。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m5-dod-anti-cheat` 与 `kb-m5-m8-state-circuit-handoff` 为 M5 必修审计条目；UI 页面改造可加跑 Playwright/CDP 无 Console 报错检查。
::::
:::
