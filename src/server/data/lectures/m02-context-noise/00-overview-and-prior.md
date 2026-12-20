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
title: "上下文工程与知识库治理：用 4 格蓝图、wiki/INDEX.md 与 kb-lint 管住大资料库"
estimatedReadingMinutes: 60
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

# M2 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **①意图与权限**。高信噪上下文=权限与意图输入，非塞越多越好。
> - 人必须拍板：Token/费用预算上限；index.md 与 ignore 切片边界；handoff 摘要是否可写回外脑
> - 可跑验真：`统计 @ 文件总 Token 估算` · `核对 .cursorignore 生效`
> - 外脑写回：`CONTEXT_HANDOFF_SUMMARY.md`、`_source-kb/m2/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m2/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m2/papers/paper-opendev-terminal-agents.pdf` · `m2/papers/paper-graph-rag-survey.pdf` · `m2/official/res-openai-prompt-guide.md` · `m2/repos/anthropics_claude-cookbooks.md`


> **模块核心问题**：如何确保 AI 看见的是高信噪比真代码，而非构建垃圾与腐败记忆？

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

:::concept{id="m2-concept-attention" slideId="m2-attention-dilution" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
上下文窗口不是免费硬盘，而是稀缺的**注意力预算**。在修改跨模块代码前，如果放任检索把编译产物、覆盖率报告和几百行无关报错灌进窗口，关键约束就会被淹没。

本课建立三个工程动作：第一，用 `.cursorignore` 物理屏蔽编译产物与真实密钥文件。第二，用全库一份的 `index.md` 充当第一跳导航索引，避免每次全仓搜索。第三，一旦调试超过 3 轮仍未收敛，把当前状态写进外置 **Scratchpad 草稿本**并新开干净会话。
::::

::::slot{type="fact" ttlDays="180" bookIds="paper-opendev-terminal-agents,paper-graph-rag-survey,hands-on-llms"}
- **Anthropic 上下文工程原则**：核心是在有限注意力预算中持续策展高信号 Token 集合，而不是一次性堆砌资料。工具返回占终端 Agent 上下文的 70%–80%。
- **Self-Attention 代价**：上下文长度达到 $n$ 时，注意力权重表呈 $O(n^2)$ 增长，无效内容越多，首 Token 延迟（TTFT）与注意分散越明显。
- **原典溯源**：`[paper-opendev-terminal-agents P.5–8]` 的自适应压缩与衰减实验。`[paper-graph-rag-survey P.2–5]` 对调用依赖图优于无结构文本切片的论证。`[hands-on-llms P.44–51]` 的注意力图解。
::::

::::slot{type="primer" audience="all"}
**Brownfield 存量老仓改造第一斧**：接手别人留下的复杂老仓库时，不要一上来让 AI 改代码。先只读开启 `Explore` 扫描核心目录，生成一份 40 行以内的 `index.md` 边界图，标注每个目录负责什么、哪些文件禁止直改，后续所有任务先看索引再精确 `@` 3 个以内文件。
::::

::::slot{type="extension" audience="ai-coach"}
**平行案例分支（`Case 07` 壁球 AI 教练）**：视频抽帧缓存和 `<BLOB>` 临时目录必须写入 `.cursorignore`，否则编辑器索引会被无意义字节流占满，导致物理算子文件的检索排名下跌。
::::
:::

:::concept{id="m2-concept-human-ai-boundary" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：承接 `M1` 划定切片的思路，`M2` 解决多文件工程中最隐蔽的上下文噪音问题。掌握 `.cursorignore`、3 文件最小调用链与外置 `Scratchpad` 后，才能为 `M4` 规则分层及 `M8` 长程交接备好干净输入。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 适用于当前仓库的 .cursorignore 过滤规则清单
- 任务-文件-上下文-约束检查表与验证记录（CONTEXT_CHECKLIST_AND_LOG.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **阅读大型陌生仓库** | 人靠 IDE 全局搜索、跳定义和文档逐步拼出调用链。 | 借助代码库索引与精确 `@` 引用在分钟级梳理主干调用与依赖边界。 |
| **信息过载的影响** | 人翻目录遇到 `dist/` 会自动跳过。 | 若不屏蔽产物目录和失效日志，AI 会按编译混淆代码或旧日志编造建议。 |
| **多轮调试记忆** | 人的大脑容易疲劳但不会把 10 轮前报错当成真需求。 | 对话越长信噪比越差，旧错误样本持续诱发幻觉，必须主动摘要切换新会话。 |

- **瓶颈转移结论**：从“自己翻代码找入口太慢”转向“控制上下文纯度与及时清理腐败会话状态”。

### 人机裁决分工边界

- **人类裁决**：哪些目录和密钥必须被 `.cursorignore` 严格屏蔽
- **人类裁决**：何时对话已出现 Context Rot 必须截断重开
- **人类裁决**：跨模块改造影响面清单是否已完整覆盖动态调用与外部消费者
- **AI 起草**：扫描目标入口的上下游调用图与类型引用点
- **AI 起草**：生成结构化会话交接摘要（目标、已定契约、未完待办）
- **人机协同节奏**：人划定索引边界 -> AI 梳理影响面 -> 人核查漏网动态依赖 -> 分小批次修改 -> 状态摘要切换新会话。

**禁止外包给 AI 自主拍板的事项**：
- 敏感凭证文件（.env、私钥）与合规数据的访问隔离决策
- 跨核心模块改写时，由人确认调用链清单中是否有反射/动态路由漏网之鱼
::::

::::slot{type="fact" ttlDays="120"}
- **Anthropic《Effective Context Engineering》**：上下文工程关注在有限注意力预算内策展最小高信号 Token 集合。
- **Attention $O(n^2)$ 成本**：当输入长度翻倍，自注意力相关性计算成本呈平方级增长，同时带来首 Token 延迟与信息迷失。
::::
:::
