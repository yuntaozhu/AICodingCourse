---
moduleId: m8
chapterTitle: "12 · 前沿实战：三路 Agent 并行打造 AI 实时热点雷达站"
---

:::concept{id="m8-concept-frontier-case" requiresPriorHookId="m8-hook-round15"}
::::slot{type="narrative"}
### 本课前沿开发案例：《三路 Agent 并行打造“AI 实时热点雷达与多源核真简报站”》

#### 一、探讨议题
单人如何在 1 小时内指挥 3 路隔离 Agent 并行开发而不互相踩踏？本案用 `init.sh` + `feature_list.json` + 3 个 Git Worktree 分支解决并发冲突与长程失忆。

#### 二、三步本地跟跑指令
1. 建立 `init.sh` 与 `feature_list.json` 状态锚点，拒绝纯口头记忆进度。
2. 用 `git worktree` 分别开启 `wt-collector`、`wt-verifier`、`wt-ui` 三个独立目录，锁定写入所有权。
3. 各自跑绿单测并填写 ACC 交接卡后，零冲突合并主干。

#### 三、下课带走产出与验收命令
- **产出物**：3 分支合并仓库 + ACC 交接单。
- **验收命令**：`git worktree list && npm test`
::::
:::

:::teacher{id="m8-case-script" duration="12m" only="instructor"}
### M8 课堂实操要点
- 演示两路 Agent 改同一文件时的冲突惨案，再展示 Worktree 分目录隔离合并的顺滑体验。
:::
