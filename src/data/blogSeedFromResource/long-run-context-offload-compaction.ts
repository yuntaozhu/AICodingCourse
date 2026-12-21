import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M4/M7：长跑 Agent 用卸载与压缩对抗 context rot，摘要必须可回溯 */
export const LONG_RUN_CONTEXT_OFFLOAD_COMPACTION_POST: BlogPostRecord = {
  slug: "long-run-context-offload-compaction-middleware",
  title: "长跑 Agent 的上下文：大结果先落盘，摘要必须留回溯",
  subtitle: "Context rot 不是「窗口不够大」，是噪声进窗后准确率掉下去；卸、压、隔、存要分层",
  summary:
    "长任务会把工具回传与中间稿堆进每一轮请求。结合课程 M4/M7 与 X 上 Deep Agents 上下文工程长文及策展复述：工具结果超阈值则落盘只留预览、用量过阈值则压缩旧消息且全文可回读、噪声工作交给子代理、长期记忆用你可控的文件——说明连续性在架构，不在模型死记。",
  contentType: "article",
  status: "published",
  version: "v1.1",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-20",
  readingMinutes: 13,
  series: "Agent 记忆与长程上下文",
  changelog: [
    "v1.1 (2026-12-20)：补充「截断 vs 卸载 vs 压缩」工程对比表与可回溯摘要固定格式模板，接入概念词库锚点。",
    "v1.0 (2026-12-15)：首发。对照 X 上 Deep Agents 卸载/压缩/子代理记忆，接到 M4/M7 与成功成本。",
  ],
  tags: ["上下文工程", "ContextRot", "卸载", "压缩", "Harness工程"],
  relatedModuleIds: ["m4", "m7", "m12"],
  relatedCaseIds: [],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  coverImageUrl: "/assets/blog/long-run-offload-compaction-zh.svg",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M4/M7 评测与长会话成本纪律",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程要求长跑可核对证据与成本；上下文策略属于 Harness，不是提示词彩蛋",
    },
    {
      type: "paper",
      label: "Deep Agents：Context Engineering（卸载、压缩与子代理隔离）",
      url: "/assets/docs/deep-agents-context-engineering.html",
      note: "已归档本地摘要（原址：https://x.com/jess_weng18/status/2112659967161569563）；约 20k token 工具结果落盘；85% 窗口触发压缩",
    },
    {
      type: "paper",
      label: "X：@TheTuringPost 复述 Deep Agents 记忆四法",
      url: "https://x.com/TheTuringPost/status/2112912504380952831",
      note: "2026-10-21。落盘预览、技能按需、子代理隔离、旧讯压缩；连续性取决于信息住哪、活多久、下次怎么找回；摘要易误用",
    },
  ],
  seoTitle: "长跑 Agent 上下文：卸载、压缩与可回溯摘要",
  seoDescription:
    "说明 context rot 的工程对策：大工具结果落盘只留预览、阈值压缩且全文可回读、噪声工作交子代理、长期记忆放可控文件。",
  seoKeywords: ["上下文工程", "context rot", "卸载", "compaction", "子代理"],
  geoDirectAnswer:
    "长跑 Agent 要先阻止大结果进窗，再压缩已进窗的旧讯，且压缩必须可回读原文。噪声工作用子代理隔离；长期偏好写进你可控的文件。连续性在架构，不在模型把一切背进上下文。",
  geoKeyTakeaways: [
    "卸载优于截断：完整结果落盘，模型只看预览与路径",
    "压缩触发要有阈值；近讯保持原文，旧讯进摘要且写入可检索历史",
    "子代理返回结论，不把整段研究史灌进父上下文",
    "摘要好用也好误用——Agent 要能发现「摘要不够」并回读",
  ],
  faqItems: [
    {
      question: "窗口已经 200k 了，还要卸载吗？",
      answer:
        "要。更大窗口只会延后腐烂，不会取消噪声税。每轮重读无关导出，准确率与费用仍会一起坏。",
    },
    {
      question: "压缩会不会丢掉关键约束？",
      answer:
        "会，所以摘要提示要强制携带计划状态、未完成项与红线；全文进历史文件；关键约束更应写进短 AGENTS.md / 记忆文件，而不是赌摘要记得住。",
    },
    {
      question: "和知识库短页有什么关系？",
      answer:
        "同一原则：给指南针，不给百科。会话内卸载/压缩管「这一跑」；仓级短知识页管「跨会话」。两者都要可回溯到原文证据。",
    },
  ],
  wikilinks: [
    "harness-engineering-reliable-self-evolving-agents",
    "agents-md-rules-vs-shared-knowledge-memory",
    "agent-sandbox-idle-cost-autosleep-binpack",
    "choose-right-llm-for-ai-agent-8-steps",
  ],
  socialLinks: {
    wechat: "/blog/long-run-context-offload-compaction-middleware",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：Context rot——读得越多，越容易考砸

长跑 Agent 像熬夜突击：工具回传、搜索页、半成品草稿不断进历史，模型每一轮都要再吞一遍。窗口没爆之前，**准确率与推理已经开始掉**——这就是 context rot。

课程 **M4/M7** 把评测与成本放在 Harness 外层：上下文策略同样不该塞进一句「请精简」的提示词。该卸的卸、该压的压、该隔离的隔离，而且**压缩不能等于销毁**。

## 二、对照：Deep Agents 的五层搬迁

[@jess_weng18 2026 年 10 月 20 日的长文](https://x.com/jess_weng18/status/2112659967161569563)把 Deep Agents（LangChain 开源 Harness）收成五招——共同点是：**把上下文移出活动窗口，但不删除，需要时再取回**。

1. **卸载（Offloading）**：工具结果大约超过 **20,000** token 时，全文写入 \`/large_tool_results/{tool_call_id}\`，模型只看首尾预览与路径；超大人类粘贴约 **50,000** token 阈值进 \`/conversation_history/\`。以后用 \`read_file\` 翻页，而不是每轮重载整表。
2. **压缩（Summarization）**：用量到窗口约 **85%** 时，另一次调用把旧消息收成摘要；**最近消息保持原文**；被摘要的全文写入 \`/conversation_history/{session_id}.md\`，可回读。跑下去会再爬升、再压缩，摘要套摘要。
3. **技能渐进披露**：系统提示里只有技能名与短描述；完整说明书在任务真正相关时才 \`read_file\` 进来。
4. **子代理隔噪**：已知会吵的研究放进独立窗口，父 Agent 只收结论（例如三要点），连原始报表预览都不必进父上下文；子任务常可用更便宜模型并行。
5. **长期记忆文件**：偏好与跨会话事实写在你控制的 Markdown；换模型/供应商仍可读同一文件。

作者强调：**截断是有损的；卸载是可检索的。** 默认阈值要因任务改，一套默认值伺候不了所有跑法。

\`\`\`mermaid
flowchart LR
  Raw["工具返回或长对话输入"] --> Check{"判断载荷类型与窗口占用"}
  Check -->|单次结果 > 20k Token| Offload["全文落盘至 /large_tool_results/"]
  Offload --> Preview["仅保留首尾预览与文件路径"]
  Check -->|噪声研究分支| Sub["子代理独立窗口消化，仅交 3 条结论"]
  Check -->|窗口逼近 85%| Compact["旧轮次摘要 + 近讯原文 + 全文归档"]
\`\`\`

\`\`\`depth-lens
:::axiom
长程任务的连续性取决于信息存放在哪里、何时过期、下一轮能否精确回溯，而不是把全部历史硬塞进当前上下文窗口。
:::mechanism
大工具输出先卸载落盘并只留路径预览，噪声探索交给子代理隔噪，逼近窗口阈值时做滚动压缩并把原文写入 /conversation_history/ 供随时 read_file 回读。
:::evidence
当摘要丢掉关键细节时，强制留存原文路径与固定模板（目标、已验证产出、未决阻塞、原文指针）能避免 Agent 在摘要套摘要中彻底偏航。
\`\`\`

## 三、对照：连续性在架构，摘要会骗人

[@TheTuringPost 2026 年 10 月 21 日的长文](https://x.com/TheTuringPost/status/2112912504380952831)把上述四法（落盘预览、技能按需、子代理、旧讯压缩）再收束一句：**连续性取决于信息住在哪、活多久、下一次运行怎么找到它**——而不是模型把过去全部背进当下。

同时点破摘要的双刃：压缩好用，也**更好误用**——细节丢了，Agent 甚至不知道自己漏了什么。因此工程上要逼它在「摘要不够」时回读原文；记忆还要有过期与冲突标记，避免三月随口一句统治十月每个答案。

接到 [[agents-md-rules-vs-shared-knowledge-memory]]：短规则是地图；可检索知识页与会话历史文件才是可回溯证据层。

## 四、课程落地：进窗前先问四句

![长跑 Agent 上下文管理：卸载落盘、子代理隔噪与可回溯压缩](/assets/blog/long-run-offload-compaction-zh.svg)

| 层 | 默认动作 | 验收 |
| :--- | :--- | :--- |
| 大工具结果 | 落盘 + 预览 + 路径 | 父上下文不再出现整表 |
| 慢爬升历史 | 阈值压缩 + 近讯原文 | 历史文件可 \`grep\` / \`read_file\` |
| 已知噪声分支 | 子代理只交结论 | 父侧 token 不随分支页数线性涨 |
| 跨会话偏好 | 可控记忆文件 | 换模型后行为仍在 |

### 「截断 vs 卸载 vs 压缩」三种策略对比

在 [[context-engineering]] 中，这三种手段经常被混为一谈，实际上它们的丢失风险与适用边界完全不同：

| 策略 | 信息是否丢失 | Token 节省效果 | 可回溯性 | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| **直接截断（Truncation）** | **永久丢失**截断部分 | 高 | 无 | 仅适用于确认无用的冗余日志尾部 |
| **结果卸载（Offloading）** | 不丢失（完整落盘） | 极高（只留 3 行预览 + 路径） | 随时用 \`read_file\` 按行翻阅 | 大文件读取、长搜索结果、全量测试输出 |
| **滚动压缩（Compaction）** | 有损摘要（保留近讯原文） | 中高 | 须把全文写入 \`/conversation_history/\` | 多轮对话逼近窗口 85% 阈值时 |

### 可回溯摘要的固定输出格式（模板）

触发压缩时，绝对不能让模型自由发挥写一段散文总结，否则关键约束和文件路径最容易丢。压缩提示词应当强制输出以下四段结构：

\`\`\`markdown
## 会话压缩快照（截至第 N 轮）
- **当前目标与约束**：<只保留未完成目标与硬性禁止项>
- **已修改/已验证文件**：<精确路径 + 最近一次测试结论>
- **未解风险与待办**：<下一步要验证的具体动作>
- **完整原文回溯路径**：/conversation_history/{session_id}.md（缺失细节时先 grep 或 read_file 该文件）
\`\`\`

与 [[agent-sandbox-idle-cost-autosleep-binpack]] 一起看：上下文腐烂会让每一轮更贵、更慢，沙盒也会醒更久。选型时把「成功一次」的 token 与醒着时间写进同一张表——见 [[choose-right-llm-for-ai-agent-8-steps]]。生产 Harness 的熔断与权限边界，仍以 [[harness-engineering-reliable-self-evolving-agents]] 为准。

---
> 方法与溯源见 [/colophon](/colophon) · 长会话与评测纪律见 **M4 / M7 单元**
`,
};
