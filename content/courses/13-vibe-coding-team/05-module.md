---
code: "模块 5"
title: "Git Worktree 并发隔离与双层 Eval"
summary: "按目录所有权拆分多 Agent 并发写任务，以命令行自动评测完成团队验收。"
failureToCatch: "两个 Agent 同时修改同一个文件，合并时互相覆盖。"
deliverable: "并发目录分工表与命令行评测脚本"
acceptance: "并发任务合并零冲突，自动化评测全部通过。"
platformModuleIds: ["m13-eng"]
platformLabIds: []
caseIds: []
plannedComponents: []
---

### 模块 5 · Git Worktree 并发隔离与双层 Eval

按目录所有权拆分多 Agent 并发写任务，以命令行自动评测完成团队验收。

- **必抓故障**：两个 Agent 同时修改同一个文件，合并时互相覆盖。
- **核心产出**：并发目录分工表与命令行评测脚本
- **验收标准**：并发任务合并零冲突，自动化评测全部通过。
