---
moduleId: m2
chapterTitle: "01 · 主线仓库演化与代码对照"
---

:::scrollycode{id="m2-scrolly-ignore" slideId="m2-ignore-and-slice" exportableRuleSlug="m2-cursorignore-baseline"}
### `.cursorignore` 与跨文件重命名切片对照

::::step{id="step-noisy" file="before.ts" lines="1-5"}
未配置忽略清单且一次传入 40 个文件时，模型很容易漏掉字符串拼接路径或动态路由引用。
::::

::::step{id="step-sliced" file="after.ts" lines="1-9"}
先过滤构建产物、保留 `.env.example`，再以 `index.md` 锁定调用链上的 3 个真实源文件与 1 个测试文件，避免遗漏动态路由。
::::

```ts twoslash file=before.ts
export const legacyContextConfig = {
  includePaths: ["dist/", "coverage/", ".env", "src/"],
  maxFilesInPrompt: 45,
};
```

```ts twoslash file=after.ts
export interface ContextSlicePlan {
  ignoredGlobs: string[];
  focusedFiles: string[];
  scratchpadSummary: string;
}

export const cleanContextPlan: ContextSlicePlan = {
  ignoredGlobs: ["dist/", "coverage/", "*.log", ".env", "!.env.example"],
  focusedFiles: ["src/server/routes/tickets.ts", "src/db/schema.ts", "tests/tickets.test.ts"],
  scratchpadSummary: "Rename payload.kind -> category across route, schema, and test.",
};
```
:::

:::concept{id="m2-concept-arch-mechanics" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 三文件切片法、项目 `index.md` 与 `Agent Scratchpad`

面对多文件仓库接口修改（例如给 `workspace-ticket-kb` 重命名字段），不要丢给 AI `@codebase`，而是配合以下三件轻工具保持高信噪比：

1. **`.cursorignore` 物理降噪**：把 `dist/`、`coverage/`、大型静态数据集与构建缓存挡在索引之外；
2. **项目级 `wiki/index.md` 地图（源自 Decoding AI LLM Wiki）**：用 1 行摘要描述每个模块职责与主入口文件，替代每次全仓扫描；
3. **外置 `Scratchpad` 状态本（源自 MS AI Agents Lesson 12）**：连续 3 轮未定位原因时，把已排除假设、已修改文件和当前唯一未解报错写入外置草稿，重开纯净对话。
::::

::::slot{type="fact" ttlDays="90"}
- **Anthropic《Contextual Retrieval》**：单纯切块检索常丢失文档归属语境，结合 Contextual Embeddings 与 BM25 可把检索失败率降低 49%，再加 Rerank 可降 67%。
- `OPENDEV (arXiv:2603.05344)` 指出高噪音上下文会诱导终端代理重复读取失效文件。
::::
:::

:::scrollycode{id="m2-scrolly-index-handoff" title="扩展对照：混乱的长对话追问 vs 结构化 index.md 与交接摘要"}
::::step{id="step-messy-chat" file="handoff-before.md" lines="1-5"}
带着 10 轮报错与混淆代码继续追问，模型会被旧日志中的过时字段名称误导。
::::
::::step{id="step-clean-handoff" file="handoff-after.md" lines="1-13"}
把当前进度浓缩为 4 个固定栏目重启新会话，上下文立刻恢复 95% 以上信号纯度。
::::
```md file=handoff-before.md
还是报那个类型错啊！你看我刚才发给你的 dist/server.js 第 840 行，
之前那个 user_id 字段到底改没改？你再把整个 src 目录查一遍别漏了。
```
```md file=handoff-after.md
# Session Handoff · Scratchpad
- **当前目标**：将 TicketInput.userId 统一迁移为 authorId
- **已锁定文件**：@src/db/schema.ts @src/server/routes/tickets.ts
- **已排除分支**：鉴权中间件无需改动（已通过 tsc）
- **唯一未解错误**：TS2339 on src/web/TicketForm.tsx line 42
- **下步禁止动作**：禁止检索 dist/ 与 legacy-backup/
```
:::
