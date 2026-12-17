---
moduleId: m13-eng
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m13-eng-concept-worked-dialogue" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：仅测快乐路径 Demo vs 混沌降级 + Failure-Replay + Actions OIDC 背书
- **失败指令（Bad Prompt）**：
  > `我本地写好了一个 Node 脚本自签名出全绿通过报告，线上异常先靠 try/catch 吞掉返回 200，准备结业交付。`
  - **AI 实际越界动作**：掩盖了 429 模型超时导致的服务雪崩，在 MCP 响应中保留了 `error: null` 引起监控 Span 误报，并且自签回执缺少独立运行环境背书。
- **受控生产交付（Good Capstone）**：
  > `补齐 5 类混沌降级验证（429 切换备用模型、Tombstone 空召回拒答、80% 压缩、maxSteps 熔断），将至少 1 条真实失败 JSONL 轨迹冻结为 Replay 回归测试，MCP 成功响应保持省略 error 字段，由 GitHub Actions OIDC Runner 实跑全部检查并回调验签接口，最后导出 Typst 运维手册。`
  - **AI 收敛输出**：通过全部客观门禁与第三方运行证明，形成可投产的完整资产。

### 真实终端执行演练与预期输出

```bash
# Step 1: 本地跑全量静态类型、安全断言与失败轨迹回放回归
$ npx tsc --noEmit && npm test
PASS tests/lectureMdCourseware.test.ts
PASS tests/replayRegression.test.ts

# Step 2: 推送分支至 GitHub 触发 .github/workflows/dod-check.yml 获取 OIDC 独立执行背书
$ git push origin feat/capstone-release
# Actions Runner 将携带 OIDC Token 回调 /api/curriculum/modules/m13-eng/github-attestation
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m13-eng-concept-preset-playbooks" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### 常用 MCP 工具最小权限分工参考表

| MCP Server | 核心职责 | 只读工具 | 需人工确认写工具 |
| :--- | :--- | :--- | :--- |
| `figma` (Figma MCP) | 读取设计稿组件树、颜色间距 Token 与图层结构 | `get_figma_data, download_figma_images` | `无` |
| `github` (GitHub MCP) | 读取 Issue 需求、历史 PR 上下文与创建提交分支 | `get_issue, list_pull_requests, get_file_contents` | `create_branch, create_pull_request` |
| `postgres` (PostgreSQL / Supabase MCP) | 实时探测表结构、索引分布与执行计划（拒绝猜测字段名） | `query_readonly, list_tables, describe_table` | `execute_migration` |
| `playwright` (Playwright Browser MCP) | 驱动无头浏览器点击交互、截取渲染画面并读取 Console 错误 | `browser_navigate, browser_snapshot, browser_console_messages` | `browser_click, browser_type` |

#### M13-Eng 双层 Eval 基线核查与 OIDC 证据链 YAML 片段
```yaml
# .github/workflows/ai-capstone-gate.yml
permissions:
  id-token: write
  contents: read
steps:
  - run: npx tsc --noEmit
  - run: npm run eval:retrieval -- --min-recall 0.90
  - run: npm run eval:trajectory -- --runs 3 --require-pass-all
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::

:::concept{id="m13eng-concept-ce-replay" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### Coding Everything · Failure-to-Replay 与测功机结业（CE_THICKEN）

命令退出码验收 OIDC/混沌/Replay；手册写回 `capstone-eng-handoff.md`。冷却脱 AI 口述降级路径。

外脑：`_source-kb/m13-eng/links.md`
::::
:::
