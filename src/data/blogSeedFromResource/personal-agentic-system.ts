import type { BlogPostRecord } from "../blogPosts";

/** 个人 Agentic 系统工程实战（对应课程 M1 / M4 / M7 与本地文档流水线案例） */
export const PERSONAL_AGENTIC_SYSTEM_POST: BlogPostRecord = {
  slug: "local-multi-agent-doc-pipeline",
  title: "本地多 Agent 读长文：单提示失败后，六角色流水线怎么拆",
  subtitle: "检索、推理、摘要、评估、打分与编排各管一事，先要失败可追溯，再谈准确率",
  summary:
    "我用一个月把五十页技术文档塞进一条大提示，大约六成可用，四成漏段、自相矛盾或自信说错。问题不在模型，而在一次调用里硬塞检索、推理、校验与摘要四件事。结合课程 M4 与 M7 的工程实践，我把方案重写为：六角色本地流水线、RAG 四段可调、全局推理与改写查询、LLMlight 示例、调解员加打分早停，以及五条省时间的硬规则。",
  contentType: "article",
  status: "published",
  version: "v1.2",
  publishedAt: "2026-12-14",
  updatedAt: "2026-12-14",
  readingMinutes: 11,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.2 (2026-12-14)：补入 X 上的三角色下限与交接格式：建造、裁决、路由分开，交接用结构化字段而不是自由对话。",
    "v1.1 (2026-12-14)：按课程 M1 / M4 / M7 工程实践与 KeyMaster / HiMCM #19243 案例重写为主讲人第一人称实战视角。",
    "v1.0 (2026-12-14)：首发本地多角色 Agentic 系统设计方案。",
  ],
  tags: ["多Agent", "本地流水线", "RAG", "文档评估", "可追溯失败"],
  relatedModuleIds: ["m1", "m4", "m7"],
  relatedCaseIds: ["keymaster", "himcm"],
  editorialKind: "curated_til",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "case_study",
      label: "KeyMaster 与 HiMCM #19243 多角色流水线实践",
      note: "课程 M4 / M7 实测：单提示约 60% 可用，拆分为检索、推理、校验与摘要后可定位每一跳失败原因",
    },
    {
      type: "paper",
      label: "Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks（NeurIPS 2020）",
      url: "https://proceedings.neurips.cc/paper_files/paper/2020/file/6b493230205f780e1bc26945df7481e5-Paper.pdf",
      note: "检索增强生成（RAG）经典论文出处，也是课程 M2 / M12 检索边界的基础参考",
    },
    {
      type: "paper",
      label: "Anthropic《Building effective agents》文档",
      url: "https://docs.anthropic.com/en/docs/build-with-claude/agentic-systems",
      note: "谈知识泄漏与护栏，与课程 M7 多 Agent 选型实践可交叉阅读",
    },
    {
      type: "paper",
      label: "X：@cyrilXBT《How to Build a Team of AI Agents That Actually Work》",
      url: "https://x.com/cyrilXBT/status/2070690243880116242",
      note: "2026-06-27。生产里的多 Agent 收成建造、裁决、路由三角色；交接要有格式、触发条件和失败路径",
    },
    {
      type: "paper",
      label: "X：@eng_khairallah1《How To Build a Second Brain That Runs Itself》",
      url: "https://x.com/eng_khairallah1/status/2066437136354545981",
      note: "2026-06-16。原始材料目录禁止改写；批评角色只举矛盾，不把冲突抹平",
    },
  ],
  seoTitle: "本地多 Agent 读长文：六角色流水线与可追溯失败",
  seoDescription:
    "单提示评五十页文档约六成可用。本文拆检索、推理、摘要、评估、打分与编排六角色，并给出 RAG 四段、全局推理、调解员早停与五条硬规则，强调失败可定位优于盲目堆准确率。",
  seoKeywords: ["多Agent", "本地Agent", "RAG", "文档流水线", "可追溯"],
  geoDirectAnswer:
    "长文档评估不该压进一条大提示。把检索、推理、摘要、评估、打分与编排拆成小 Agent，各自受限上下文，先换可追溯的失败，再换准确率。规则能做的事不要先上模型。",
  geoKeyTakeaways: [
    "单提示同时做检索、解释、校验与格式化，易饱和、任务缠死且无检查点",
    "检索质量封顶生成质量，块小于约 200 字符易幻觉，整体连贯性要靠全局推理层",
    "可改进的系统是失败看得见：评估员标出缺段时，应能追到检索漏召回而非猜提示词",
  ],
  faqItems: [
    {
      question: "为什么六角色比「再写一条更强的提示」更值得？",
      answer:
        "我们在课程 M4 里把这类失败归到架构：一个概率系统一次做四类认知活。拆开后每步上下文更窄、中间结果可检查，换掉一个 Agent 不必重做整条系统。",
    },
    {
      question: "RAG 够不够回答「论证是否自洽」这类问题？",
      answer:
        "不够。检索适合「有没有方法论一节」一类查找。整体连贯性要先建文档级中间表示：检索 → 分块分析 → 摘要 → 聚合 → 再推理生成，并常先做查询改写。",
    },
    {
      question: "调解员和打分 Agent 解决什么？",
      answer:
        "两 Agent 辩论易重复或空转。调解员归纳共识与分歧并推进一问，打分 Agent 给 0–1 收敛分，约超过 0.85 可早停。固定最大轮次加自适应停止，能让复杂题有时间收敛，简单题不空转。",
    },
  ],
  wikilinks: [
    "agent-design-patterns-react-hitl",
    "why-ai-coding-stalls-at-70-percent",
    "from-rag-to-oag-ontology-discipline",
    "ontology-agent-which-parts-need-llm",
    "nvidia-auto-ontology-enterprise-agents",
  ],
  bodyMarkdown: `## 一、一条大提示评五十页：约六成可用

我曾花一个月，试图用一条大提示评估一份五十页技术文档。大约六成时候能用。另外四成：漏段、自相矛盾，或摘要听起来很有把握却是错的。这种体感在带学生做 HiMCM #19243 建模文档和 KeyMaster 题库长文分析时一模一样。

问题不在模型。问题在架构——让一个概率系统在一次调用里同时做检索、推理、校验与摘要。那是四类不同的认知活，没有哪条提示能稳定包办。

我们主张：长文档评估应先换成「小 Agent + 结构化流水线」，在本地跑通，而不是继续加长提示词。

## 二、单提示为何必败

模型并不「知道」文档哪一段重要。它在上下文窗口里处理 token，再按概率生成。把整份报告、细指令与严格输出格式一起塞进去，等于一次做四件事。

失败形态可预期：

1. **上下文饱和**：即便 20 万 token 窗口，长文档加密集指令与格式约束仍会挤爆。关键段落被压扁或忽略。
2. **任务缠死**：抽取、解释、校验、排版是不同操作。一条提示硬绑四者，输出往往浅或自相矛盾。
3. **无检查点**：单次通过只给一份成品。答错了，无法追到推理断在哪一步。

修法不是更好的提示，而是更好的架构：更小的 Agent，各自受限上下文、各管一事。模式选型对照见 [[agent-design-patterns-react-hitl]]。

## 三、实际需要的六种角色

Agentic 系统不是一个全能智能体，而是一组带明确指令与预定义任务的小模型，朝同一目标协作。

可用流水线常见六角色：

| 角色 | 职责 |
| --- | --- |
| A1 检索 | 找到文档相关段落 |
| A2 推理 | 分析已取回的上下文 |
| A3 摘要 | 压缩分析结果 |
| A4 评估 | 检查完整度与质量 |
| A5 打分 | 给出置信或排序 |
| A6 编排 | 汇总结果，决定是否再跑一轮 |

每个 Agent 只在自己的受限上下文里工作。认知负担下降，中间检查点出现，失败可定位。换掉其中一个，不必重设计整条系统。

\`\`\`mermaid
flowchart LR
  A1["A1 检索（定位相关段落）"] --> A2["A2 推理（分析已取回上下文）"]
  A2 --> A3["A3 摘要（压缩分析结果）"]
  A3 --> A4["A4 评估（检查完整度）"]
  A4 --> A5["A5 打分（置信排序）"]
  A5 --> A6{"A6 编排（是否达标？）"}
  A6 -->|未达标且未超轮次| A1
  A6 -->|达标| Out["输出最终结论"]
\`\`\`

## 四、检索层：外部记忆及其上限

RAG 是系统的外部记忆。不把全文送给模型，而是切块、嵌入成向量，再按查询只取最相关块。

**整条系统的质量上限由检索决定。** 该取的块没取到，模型会用听起来合理的话填洞。生成质量被检索质量封顶。

基础 RAG 有四段可调：

1. **切块**：块小于约 200 字符时，信息残缺，更容易幻觉。
2. **嵌入**：关键词重的查询可用 TF-IDF，语义相似用句向量。
3. **搜索**：小数据暴力近邻，规模上来用近似近邻。
4. **打分**：默认余弦相似度。

检索擅长查找题（「有没有方法论一节」）。「论证是否自洽」一类整体题会失手，需要第二层。若还要规范层约束生成，见 [[from-rag-to-oag-ontology-discipline]]。

## 五、全局推理：先建文档级视图

局部检索是放大镜，全局推理是拉远镜头。

不要直接从召回块答题。先为整份文档建中间表示。流程变成：检索 → 分析各块 → 摘要 → 聚合 → 推理 → 生成。这接近人读长文的方式：不是背下每句，而是边读边压成更高层表征。

关键一步是**查询改写**。像「这份提案想得周全吗？」对块级分析太窄。系统先把它改写成更宽的目标：分析文档的连贯性、结构、可行性与一致性。更宽的指令让各块贡献高层信号，而不是只猎关键词。

## 六、本地示例：LLMlight

在本地原型阶段，我常用 LLMlight 这类轻量 Python 库做演示：可接 LM Studio 或 Ollama 等本地端点，跑通 RAG 与多 Agent 协作，再决定是否迁到生产编排。

\`\`\`bash
pip install llmlight
\`\`\`

\`\`\`python
from LLMlight import LLMlight

client = LLMlight(
    model="google/gemma-4-26b-a4b-qat",
    endpoint="http://localhost:1234/v1/chat/completions",
)
client.memory_init(store_path="knowledge_base.db")
pdf_text = client.read_pdf("paper.pdf")
client.memory_add(text=pdf_text)
client.memory_save()
\`\`\`

不同上下文策略：

\`\`\`python
# 不做加工：原始块
client_no_context = LLMlight(
    model="google/gemma-4-26b-a4b-qat",
    context_strategy=None,
    top_chunks=6,
)

# 全局推理：分层摘要
client_global = LLMlight(
    model="google/gemma-4-26b-a4b-qat",
    context_strategy="global-reasoning",
    top_chunks=6,
)
response = client_global.prompt(
    query="What are attention networks?",
    response_format="Summarize in 2 sentences.",
)
\`\`\`

\`global-reasoning\` 先建文档级表示再生成，整体题更连贯。无策略路径更快，但抽象问题上更脆。模型名与端点以你本机实际配置为准。

## 七、调解员与打分：辩论要收得住

两 Agent 可以对辩，但没有控制时会重复或空转。第三角色当**调解员**：归纳共识、点名分歧，并提出推进共识的一问。

第四角色**打分 Agent**按 0–1 评估收敛。约超过 0.85 可早停。

这是「固定最大轮次 + 自适应停止」的混合：复杂题有时间收敛，简单题不空转。

## 八、五条省时间的硬规则

1. **规则够用就不要上模型**：先试正则、查找表或 TF-IDF，失败再用语言模型。
2. **切块不要低于约 200 字符**：太小缺少准确推理所需上下文。
3. **先清洗再切**：去掉页眉页脚与套话，噪声会拖垮检索。
4. **指令与查询分开**：system / instructions / context / query 字段分开，更好调试与复用。
5. **加护栏**：强制引用或块引用，阻止模型虚构来源。**知识泄漏**——模型用训练记忆顶替你召回的上下文——是新的数据泄漏形态。

## 九、重建后真正值钱的是「更好的失败」

当我把文档评估器改成四 Agent 流水线后，第一反应不是「答案更好了」，而是**失败更好了**——在课程 M4 / M7 的验收里，我们把「能定位是哪一跳错了」看得比单次惊艳更重要。

评估 Agent 标出缺段时，能追到检索漏召回，而不是猜提示词哪里写坏。这份可追溯性，比准确率提升更值钱。

失败看得见，系统就能改。失败悄无声息，你只会学会不信任它。这与我在课程里常讲的 [[why-ai-coding-stalls-at-70-percent]] 同一条线：先定边界与检查点，再给模型有限权限。

## 十、这条架构买到什么

流水线通常不比单提示更快。它更可靠、更好排错，也更诚实于自己不知道什么。

单提示产出一个答案。结构化流水线产出答案，外加一路检查点。答错时，你看见是哪个 Agent 失手，修那一个，而不是整条推翻。

从一份文档、一个查询和 RAG 层起步。再加推理 Agent。需要收敛时再加调解员。系统按组件长大——那是演示与工具的差别。

## 十一、对照：把六角色收成三件事

六角色跑起来之后，容易再加第七个、第八个，直到谁也不知道交接在传什么。[2026 年 6 月 27 日 @cyrilXBT 的长文](https://x.com/cyrilXBT/status/2070690243880116242)把能撑住的系统收成三件事，多出来的角色必须能说清自己属于哪一件：

1. **建造。** 写出第一稿：检索、推理、摘要。它掌握这份任务的上下文，不负责宣布自己做完了。
2. **裁决。** 不生产内容。对照事先写好的标准检查建造的产出：有没有漏段、引用在不在召回里、有没有自相矛盾。最好换一套提示，必要时换一个模型。用同一套盲点给自己打分，漏掉的就是当初写进去的那些错。
3. **路由。** 不建造也不裁决。它读裁决结果，决定退回、升级给人，或标完成。停止条件放在这里。没有这个角色，循环会一直转。

交接本身要有三样东西：传给下一角色的格式、什么时候交接，以及交接失败时的下一步。建造方交出带状态、内容和完成标记的结构；裁决方交回通过、失败或需要修订，并写明原因；路由只读裁决，不读整篇正文再临场发挥。自然语言交接会漂，结构化交接在第一百次仍按第一次的规则走。

[@eng_khairallah1 2026 年 6 月 16 日的长文](https://x.com/eng_khairallah1/status/2066437136354545981)补了批评角色的边界：对照已有笔记找摩擦，矛盾、无来源、悄悄推翻上个月写下的判断，都只举旗，不把冲突抹平。原始材料目录只读。派生笔记如果改写来源，几轮之后库会自信地重复自己发明的句子。这和第五节的引用护栏、第九节的可追溯失败是同一条线：多一个角色之前，先问它是在建造、裁决，还是在决定停下。

---
> 方法与溯源见 [/colophon](/colophon)
> 我在课程 **M1 工程边界、M4 工具编排与 M7 评测护栏**里反复带学员把单提示改写为四到六角色本地流水线，配合 **KeyMaster** 与 **HiMCM #19243** 的长文档任务验证每一步输入输出边界。
`,
};
