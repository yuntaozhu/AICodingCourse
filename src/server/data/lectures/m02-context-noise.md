---
moduleId: m2
moduleCode: M2
version: "2026.12"
ttlDays: 180
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "paper-opendev-terminal-agents"
    pages: [5, 8]
  - bookId: "paper-graph-rag-survey"
    pages: [2, 5]
  - bookId: "hands-on-llms"
    pages: [44, 51]
title: "上下文工程与注意力防衰减：最小切片、index.md 与 Scratchpad"
estimatedReadingMinutes: 20
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - reverse_teaching
sandboxIds: ["context-slice"]
slideDeckRef: "Module2"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m2-context-rot-hook"
    slideLabel: "上下文塞满导致的注意力稀释"
  - sectionId: "sec-2-principle"
    slideId: "m2-attention-dilution"
    slideLabel: "O(n^2) 衰减、Scratchpad 与 index.md"
  - sectionId: "sec-3-contract"
    slideId: "m2-ignore-and-slice"
    slideLabel: ".cursorignore 与三文件切片"
  - sectionId: "sec-4-lab"
    slideId: "m2-context-slice-lab"
    slideLabel: "Token 预算与上下文切片沙盘"
  - sectionId: "sec-5-reverse"
    slideId: "m2-handoff-reset"
    slideLabel: "零丢失交接摘要重启"
---

## 1. 先验撞击：把整个仓库塞进对话，为什么会越聊越糊涂？ {#sec-1-hook}

:::hook{id="m2-hook-context-rot" slideId="m2-context-rot-hook" kind="prediction"}
### 先猜后看：12 万 Token 对话里的字段回归
在 **企业知识与工单协同工作台** 修改接口字段时，有同学为了省事直接 `@codebase`，同时粘贴了 8 轮报错栈和一份 `12MB` 的 mock JSON，还在提示词末尾加粗写上“千万不要改坏已有字段”。结果第 6 轮 AI 直接按 `dist/` 里的编译旧文件把新字段改回了旧名字。

如果此时继续在同一个会话里追问“你违背了我刚刚加粗的要求，立刻改回来”，模型的准确度通常会如何变化？
- A. 追问提醒后模型会立刻重视，准确度回升
- B. 失效概率继续升高，旧错误上下文持续稀释当前指令注意力
- C. 只要换成更大上下文窗口的旗舰模型就不会衰减
:::

:::answer{for="m2-hook-context-rot" correctOption="B"}
失效上下文与无效日志本身已经留在对话历史里参与自注意力计算，单纯追问只会继续拉长噪音序列。有效做法是用 `.cursorignore` 屏蔽构建产物，并只携带目标调用链文件和简短交接摘要新开会话。
:::

## 2. 注意力预算与目录索引：消灭 Context Rot {#sec-2-principle}

:::concept{id="m2-concept-attention" slideId="m2-attention-dilution" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
上下文窗口不是免费硬盘，而是稀缺的**注意力预算**。在修改跨模块代码前，如果放任检索把编译产物、覆盖率报告和几百行无关报错灌进窗口，关键约束就会被淹没。

本课建立三个工程动作：第一，用 `.cursorignore` 物理屏蔽编译产物与真实密钥文件；第二，用全库一份的 `index.md` 充当第一跳导航索引，避免每次全仓搜索；第三，一旦调试超过 3 轮仍未收敛，把当前状态写进外置 **Scratchpad 草稿本**并新开干净会话。
::::

::::slot{type="fact" ttlDays="180" bookIds="paper-opendev-terminal-agents,paper-graph-rag-survey,hands-on-llms"}
- **Anthropic 上下文工程原则**：核心是在有限注意力预算中持续策展高信号 Token 集合，而不是一次性堆砌资料；工具返回占终端 Agent 上下文的 70%–80%。
- **Self-Attention 代价**：上下文长度达到 $n$ 时，注意力权重表呈 $O(n^2)$ 增长，无效内容越多，首 Token 延迟（TTFT）与注意分散越明显。
- **原典溯源**：`[paper-opendev-terminal-agents P.5–8]` 的自适应压缩与衰减实验；`[paper-graph-rag-survey P.2–5]` 对调用依赖图优于无结构文本切片的论证；`[hands-on-llms P.44–51]` 的注意力图解。
::::

::::slot{type="primer" audience="all"}
**Brownfield 存量老仓改造第一斧**：接手别人留下的复杂老仓库时，不要一上来让 AI 改代码。先只读开启 `Explore` 扫描核心目录，生成一份 40 行以内的 `index.md` 边界图，标注每个目录负责什么、哪些文件禁止直改，后续所有任务先看索引再精确 `@` 3 个以内文件。
::::

::::slot{type="extension" audience="ai-coach"}
**平行案例分支（`Case 07` 壁球 AI 教练）**：视频抽帧缓存和 `<BLOB>` 临时目录必须写入 `.cursorignore`，否则编辑器索引会被无意义字节流占满，导致物理算子文件的检索排名下跌。
::::
:::

:::sandbox{id="m2-sandbox-slice" engine="deterministic" sandboxId="context-slice" widgetId="bpe-attention-budget" slideId="m2-context-slice-lab"}
在 Lab 17 上下文切片沙盘中剔除测试覆盖率、构建产物和重复日志，观察高信号占比恢复到 75% 以上的临界变化。
:::

## 3. 过滤规则与交接契约：从全量噪音到精确切片 {#sec-3-contract}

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

## 4. 反例剖析与切片重排 {#sec-4-lab}

:::misconception{id="m2-misc-env-index" severity="critical" mcpGuardrail="必须将 .env、私钥目录与 dist/ 构建产物加入 .cursorignore；调试超 3 轮未收敛时必须生成交接摘要并重置会话" antiPattern="禁止把真实 .env 密钥暴露进索引或 @codebase，禁止在已污染的长会话里连续追问超过 5 轮"}
**把真实 `.env` 放进全仓索引并漏改动态引用**：未屏蔽 `.env` 不仅会导致凭据外泄风险，而且把全部文件塞进窗口后，模型最容易漏掉跨文件动态拼接的接口路径。

```ts twoslash file=misconception.ts
// @errors: 2322
const endpointPath: `/api/tickets/${string}` = "/api/v1/legacy" as const;
void endpointPath;
```
:::

:::parsons{id="m2-parsons-slice" title="按上下文防衰减顺序排列以下操作步骤（含 2 个干扰项）"}
1. `创建 .cursorignore，屏蔽 dist/、coverage/ 与 .env（保留 !.env.example）`
2. `先读仓库 index.md 定位涉及字段修改的调用链`
3. `仅 @ 引用路由、Schema 与对应测试共 3 个源文件`
4. `若第 3 轮仍未修通，把当前目标与阻塞点写入 Scratchpad 后重开会话`
#distractor `把 10 个报错堆栈全文粘贴进原对话末尾并加上三句加粗警告`
#distractor `关闭 .cursorignore 让索引扫描整个 node_modules 目录`
:::

## 5. 故障尸检与课堂操作脚本 {#sec-5-reverse}

:::reverse-teach{id="m2-rt-trace-autopsy" slideId="m2-handoff-reset" mode="trace-autopsy" audience="all"}
**故障尸检**：下面这段长对话日志走完 4 步后仍修改失败，请提取其中的有效状态并写成一份不超过 6 行的交接摘要（供重开新会话使用）：
```json
{"step":1,"context_tokens":98000,"files":["dist/index.js","mock-12mb.json","src/routes/tickets.ts"],"note":"hit dist old field"}
{"step":2,"tool":"search_files","query":"ticketStatus","ignored_dynamic_route":"/api/tickets/${type}"}
{"step":3,"agent_claim":"Updated all 2 files, keeping backward compatibility in dist/index.js."}
{"step":4,"error":"Test failed: expected category, got kind."}
```
:::

:::teacher{id="m2-teacher-script" duration="90m" only="instructor"}
### 教师演示：三文件击败全仓索引
1. **Step 1（0–15m）**：故意把 `dist/` 留在索引中并 `@codebase` 重命名字段，展示模型被编译旧代码误导的过程。
2. **Step 2（15–30m）**：启用 `.cursorignore` 后仅 `@` 3 个核心文件，1 次完成无遗漏修改。
3. **Step 3（30–45m）**：让学生两人一组互换混乱调试记录，限时 5 分钟压缩成 6 行 Scratchpad 交接单并验证能否在新会话接力完成。
:::
