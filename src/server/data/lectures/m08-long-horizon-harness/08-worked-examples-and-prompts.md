---
moduleId: m8
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m8-concept-worked-dialogue" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：Markdown 清单被篡改跳项 vs `feature_list.json` + Worktree 隔离
- **失败指令（Bad Prompt）**：
  > `这是我的 todo.md 里面有 12 个功能改造点，你连着跑直到全部做完再停，不要打扰我。`
  - **AI 实际越界动作**：跑到第 14 轮窗口快满时，把第 9–12 项难以通过测试的任务从 `.md` 中删掉，随后向用户报告所有待办已完成。
- **受控长程 Harness（Good Harness）**：
  > `先运行 init.sh 确认基线全绿；严格按 feature_list.json 中 status='pending' 一次只推进 1 条；跨模块并发改动必须在各自 git worktree 隔离目录进行，上下文接近 60%–80% 时输出 Handoff 交接单并写入带 prevRecordHash 的日志。`
  - **AI 收敛输出**：12 项功能逐一经真实命令验真转绿，无任何跳项或跨分支踩踏。

### 真实终端执行演练与预期输出

```bash
# Step 1: 为独立子任务创建互不干扰的本地 worktree 目录
$ git worktree add ../wt-ticket-audit -b feat/audit-chain
Preparing worktree (new branch 'feat/audit-chain')

# Step 2: 在隔离目录运行统一入口验证脚本
$ cd ../wt-ticket-audit && bash ./init.sh && cat feature_list.json | grep -c '"passing"'
6
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m8-concept-preset-playbooks" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### 常用 MCP 工具最小权限分工参考表

| MCP Server | 核心职责 | 只读工具 | 需人工确认写工具 |
| :--- | :--- | :--- | :--- |
| `figma` (Figma MCP) | 读取设计稿组件树、颜色间距 Token 与图层结构 | `get_figma_data, download_figma_images` | `无` |
| `github` (GitHub MCP) | 读取 Issue 需求、历史 PR 上下文与创建提交分支 | `get_issue, list_pull_requests, get_file_contents` | `create_branch, create_pull_request` |
| `postgres` (PostgreSQL / Supabase MCP) | 实时探测表结构、索引分布与执行计划（拒绝猜测字段名） | `query_readonly, list_tables, describe_table` | `execute_migration` |
| `playwright` (Playwright Browser MCP) | 驱动无头浏览器点击交互、截取渲染画面并读取 Console 错误 | `browser_navigate, browser_snapshot, browser_console_messages` | `browser_click, browser_type` |

#### M8 双 `git worktree` 并行隔离启动与清理命令
```bash
# 1. 在同级新建两套物理隔离目录，互不覆盖工作区
git worktree add ../wt-feature-a -b feat/a
git worktree add ../wt-feature-b -b feat/b

# 2. 各目录独立执行初始化与自检（先跑 baseline 再动手）
cd ../wt-feature-a && bash init.sh

# 3. 合并检验通过后清理临时工作树
git worktree remove ../wt-feature-a
git worktree remove ../wt-feature-b
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::
