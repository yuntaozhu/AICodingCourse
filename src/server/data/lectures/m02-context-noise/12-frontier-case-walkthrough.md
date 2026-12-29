---
moduleId: m2
chapterTitle: "12 · 前沿实战：50 篇 AI 论文外脑库治理"
---

:::concept{id="m2-concept-frontier-case" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 本课前沿开发案例：《50 篇前沿 AI 论文与行业情报本地外脑库治理》

#### 一、探讨议题
为什么大模型号称支持百万上下文，把 50 份文件全塞进去反而“越塞越蠢”？本案通过 `.cursorignore` 噪音过滤与 `wiki/INDEX.md` 分层索引，把信噪比从 18% 拉升到 91%。

#### 二、三步本地跟跑指令
1. 创建 `.cursorignore` 屏蔽 `dist/`、`node_modules/`、`*.log`。
2. 编译生成 `wiki/INDEX.md` 目录索引，单次任务仅挂载 3–9 份关联切片。
3. 运行 `scripts/kb-lint.mjs` 自动检测断链与孤岛笔记。

#### 三、下课带走产出与验收命令
- **产出物**：`.cursorignore` + `wiki/INDEX.md` + `scripts/kb-lint.mjs`
- **验收命令**：`node scripts/kb-lint.mjs`（输出 `0 broken links`）
::::
:::

:::teacher{id="m2-case-script" duration="12m" only="instructor"}
### M2 课堂实操要点
- 演示未过滤前 AI 把构建产物当源码修改的现场，再对比开启 `.cursorignore` 与 `INDEX.md` 后的精准定位速度。
:::
