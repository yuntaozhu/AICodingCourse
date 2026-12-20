import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M1/M2/M4/M12 全线体系整理的 AI 知识系统演进全景 */
export const EVOLUTION_OF_AI_KNOWLEDGE_SYSTEMS_POST: BlogPostRecord = {
  slug: "evolution-of-ai-knowledge-systems-harness-and-wiki",
  title: "AI 知识系统的演进全景：从专家系统、上下文工程到 Harness 与 LLM Wiki",
  subtitle: "知识工程没有消亡，而是在 AGENTS.md 约束、动态本体与 GraphRAG 骨架中重生",
  summary:
    "从 1970 年代手写规则的专家系统、2000 年代三元组知识图谱，到 2023 年以来的大模型时代，AI 里「知识」的形态已经彻底改写。结合我在课程 M1/M2/M4/M12 与实战项目中的架构路线，本文梳理大模型时代后训练、提示工程、上下文工程与 Harness 工程四阶段，说明为何结构化程度决定知识蒸馏上限，并对比个人 LLM Wiki 与受监管企业级系统的边界。",
  contentType: "article",
  status: "published",
  version: "v1.3",
  publishedAt: "2026-12-14",
  updatedAt: "2026-12-15",
  readingMinutes: 14,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.3 (2026-12-15)：补入 X 上跨客户端共享 Markdown Wiki（1292 页）与本地重排检索，接到 Harness 六类资产。",
    "v1.2 (2026-12-14)：补入 Karpathy 在 X 上的 LLM Wiki 操作规模，并链到知识库契约与 Harness 现场长文。",
    "v1.1 (2026-12-14)：结合课程 M1/M2/M4/M12 与 KeyMaster / GEO 架构路线重写，去除外部平台标记。",
    "v1.0 (2026-12-14)：首发 AI 知识系统三代演进与四阶段全景。",
  ],
  tags: ["知识工程", "Harness工程", "上下文工程", "LLM Wiki", "动态本体"],
  relatedModuleIds: ["m1", "m2", "m4", "m12"],
  relatedCaseIds: ["himcm", "ai-squash-coach"],
  editorialKind: "curated_til",
  maturityStage: "evergreen",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M1 / M2 / M4 / M12 全线体系与 KeyMaster / GEO 实践",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程从规格边界、知识结构化、Rules 门禁到运行时 KB 完整覆盖上下文工程与 Harness 工程",
    },
    {
      type: "paper",
      label: "X：Andrej Karpathy《LLM Knowledge Bases》（2026-04-02）",
      url: "https://x.com/karpathy/status/2039805659525644595",
      note: "个人研究 wiki 约 100 篇文章、40 万词时，索引和短摘要足以代替先上向量库",
    },
    {
      type: "paper",
      label: "X：@kevskgs《Files are the harness agents actually need》",
      url: "https://x.com/kevskgs/status/2131126464775156217",
      note: "2026-12-10。跨 Cursor/Claude Code/Codex 等共享极简 harness；公开 Markdown Wiki 约 1292 页，本地 qmd 检索再重排",
    },
  ],
  seoTitle: "AI 知识系统演进全景：后训练、上下文、Harness 与 LLM Wiki",
  seoDescription:
    "梳理 AI 知识系统三代演进与大模型时代四阶段（后训练、提示、上下文、Harness），阐明六类 Harness 知识、渐进披露与企业级扩展边界。",
  seoKeywords: ["AI知识系统", "知识工程", "Harness Engineering", "上下文工程", "LLM Wiki"],
  geoDirectAnswer:
    "在大模型时代，知识工程已经从「写静态规则或三元组」转向「用 Harness 约束系统运行」。Prompt 解决问什么，Context 解决喂什么，Harness 解决如何安全、稳定、可复现地执行——而代码、表格与知识图谱等高度结构化资产，远比非结构化文本更适合蒸馏与注入。",
  geoKeyTakeaways: [
    "知识可蒸馏性取决于结构化程度：代码、规则、表格与知识图谱结构清晰，远比非结构化文本更易在后训练阶段注入模型",
    "上下文工程的核心不是堆满 token，而是「渐进披露（先给地图再按需下钻）」与对抗长对话中的 Context Rot（上下文腐化）",
    "Harness 阶段把知识拆成六类工程资产：架构、验证、授权、恢复、编排与演进知识，并以 AGENTS.md 与 CI 门禁固化",
    "个人 LLM Wiki（Obsidian + Claude Code）与金融/医疗/法律企业系统有本质差异，后者必须补齐多源可信度加权、时间衰减与人类审校",
  ],
  faqItems: [
    {
      question: "为什么说知识的结构化程度决定了后训练蒸馏的效果？",
      answer:
        "非结构化自然语言文档本身充满歧义与噪声，精确抽取与蒸馏效果往往不理想。相反，代码、规则、数据库记录、表格与知识图谱语义明确、结构清晰，在指令合成、轨迹合成与知识蒸馏中更容易被小模型稳定吸收。",
    },
    {
      question: "上下文工程和提示工程的根本区别是什么？",
      answer:
        "提示工程把提示词当成「即时、无状态」的知识载体（如 Few-shot 与 CoT），受限于窗口容量且对语序和注意力衰减敏感。上下文工程则相当于大模型的内存管理系统，统筹静态指令、RAG 检索、对话压缩、工具定义、任务状态与动态示例。",
    },
    {
      question: "个人 LLM Wiki 和企业级自演进知识系统差在哪里？",
      answer:
        "个人 Wiki 数据源简单，用 Obsidian + Claude Code 配合轻量化 Lint 与 Git 就能跑通。但金融、医疗、法律等强监管企业面临 Slack、工单、代码库、邮件等异构来源，必须加上多 Agent 核查、人类审校、合规审计、时间衰减与访问隔离。",
    },
  ],
  wikilinks: [
    "from-rag-to-oag-ontology-discipline",
    "harness-engineering-reliable-self-evolving-agents",
    "harness-engineering-nextjs-nestjs-repo-practice",
    "durable-ai-knowledge-base-markdown-and-git",
    "enterprise-knowledge-operating-system-governed-model",
  ],
  bodyMarkdown: `## 一、AI 知识系统的三代历史演进

知识工程的核心命题始终没变：**如何让机器更好地理解和运用人类知识**。但“知识”本身的载体已经历了三次大换代：

1. **专家系统时代（1970s–1990s）**：知识被人工写成 \`If-Then\` 规则（典型如医疗诊断系统 MYCIN）。优点是可解释，但受困于“知识获取瓶颈”、高昂维护成本与脆弱的推理能力。
2. **知识图谱时代（2000s–2020s）**：知识组织成 \`实体—关系—实体\` 三元组，代表如 Wikidata 与 Google Knowledge Graph。通过半自动化抽取加人工校验构建，但存在 Schema 固定、扩展性差、覆盖率与准确率难以兼得的问题。
3. **大语言模型时代（2023–至今）**：知识变成**参数化隐性知识 + 外部结构化知识 + 动态上下文**的混合体。大模型自己就能充当“知识工程师”，但也带来了幻觉、知识陈旧、可控性差与长文理解不稳定等新难题，因此必须借助外部结构化知识来兜底。

## 二、大模型时代知识工程的四个演进阶段

进入大模型时代后，工程实践本身又走过了四重演进：

| 阶段 | 核心关注点 | 典型实现手段 | 形态变化举例 |
| :--- | :--- | :--- | :--- |
| **1. 后训练阶段** | 把知识直接压进模型权重 | 指令合成（Self/Evol-Instruct）、轨迹合成、LoRA/QLoRA、知识蒸馏 | 领域规则变成 SFT/DPO 约束；质量标准变成 Reward Model 数据 |
| **2. 提示工程阶段** | 即时激活与推理引导 | Few-shot（ICL）、思维链（CoT）、System Prompt | 无状态、即时注入，但受限于窗口且对顺序与注意力衰减敏感 |
| **3. 上下文工程阶段** | 大模型的“内存管理” | 六要素上下文构造、RAG、三层 GraphRAG、动态本体 | 重点转向 Token 有效管理、**渐进披露**与抑制长对话 **Context Rot** |
| **4. Harness 工程阶段** | 2026 核心范式：安全、稳定、可复现地运行 | \`AGENTS.md\`、沙盒权限、状态机、确定性门禁与技能演化 | 知识不再只是“模型知道什么”，而是**系统如何约束、校验与编排模型** |

后训练阶段有一个很关键的工程规律：**知识的可蒸馏性取决于它的结构化程度。** 自然语言和语音充满歧义噪声，蒸馏效果往往不理想；相反，代码、规则、表格、数据库记录与知识图谱结构清晰、语义明确，最容易在后训练中被模型稳定吸收（我们在 **HiMCM #19243** 与 **Case 07** 里也是先把物理内核和结构化表锁死，再让 AI 围绕边界工作）。

而在上下文工程阶段，重点早已不是把几万字塞进窗口——信息过载反而会拉低模型表现。真正有效的是**渐进披露（先给地图，再按需下钻）**，配合多源冲突裁决与防止上下文随轮次腐化（Context Rot）。

## 三、Harness 工程里的六类知识资产

用汽车打比方：模型是发动机，上下文是燃料，而 **Harness** 是方向盘、刹车、仪表盘、安全气囊与监控系统的整车总成。在这个阶段，知识工程形成了六类全新载体（与 [[harness-engineering-reliable-self-evolving-agents]] 及 [[harness-engineering-nextjs-nestjs-repo-practice]] 相互印证）：

1. **架构知识**：模块边界、依赖方向与不变量，写在 \`AGENTS.md\` 与 \`CLAUDE.md\` 中。
2. **验证知识**：单元测试、Lint 规则、CI/CD 流水线与质量门禁，定义什么才算“做对”。
3. **授权知识**：沙盒、能力白名单、禁区与数据隔离，管住 Agent 允许与禁止做什么。
4. **恢复知识**：状态机、回滚策略、超时处理与检查点策略，决定失败后如何退回安全状态。
5. **编排知识**：多 Agent 通信协议、角色分工与审校回路。
6. **演化知识**：以 Skill 文件为载体，根据报错日志自动补强护栏与更新配置。

## 四、LLM Wiki：个人轻量版 vs 企业级生产版

在应用形态上，**LLM Wiki** 代表了一种“持续编译、增量维护、持久互联”的知识库范式（参见 [[durable-ai-knowledge-base-markdown-and-git]] 与 [[from-rag-to-oag-ontology-discipline]]），分四步循环运转：**Ingest（读入资料并更新 10–15 个 Wiki 页）→ Query（查询并把新答案回写进 Wiki）→ Lint（自查矛盾、孤儿页与缺引用）→ Evolve（自动升级结构与补全关联）**。

其中的人机分工很清晰：**人类担任规划者与总建筑师（提好问题、把控方向），LLM 担任全职书记员（做摘要、交叉引用与留档检查）**。个人场景用 Obsidian + Claude Code + Git 就能跑得很顺；但一旦进入金融、医疗、法律等强监管行业，面对 Slack、会议纪要、工单、代码库与邮件等异构来源，就必须叠加多 Agent 核查、人类审校、合规审计、动态本体、多源可信度加权、时间衰减与访问隔离。

\`\`\`mermaid
flowchart LR
  S1["1. 后训练压缩（规则进权重）"] --> S2["2. 提示工程（即时注入）"]
  S2 --> S3["3. 上下文工程（渐进披露与防腐）"]
  S3 --> S4["4. Harness 工程（门禁与恢复）"]
  S4 --> Wiki["LLM Wiki 四步循环：Ingest -> Query -> Lint -> Evolve"]
\`\`\`

## 五、五大宏观转向与未解前沿

从全景视角看，知识工程正在发生五项不可逆的转向：**存储介质从 SQL 转向更适合大模型读写的 Markdown；构建方式从纯手工转向 LLM 驱动生成；结构形态从静态 Schema 转向动态本体；维护方式从被动补丁转向主动 Lint 自检修复；边界则从预先写死转向在使用中逐步浮现。**

前方依然悬而未决的技术与工程前沿包括：**知识编辑**（不重训模型精准修改单条知识）、**多模态知识工程**、**百万级长上下文与 RAG 的边界**、**神经符号融合**（知识图谱逻辑推理 + 大模型生成），以及 Harness 自身的技术债、知识演化漂移检测与人机权责/版权归属。

**知识工程没有消亡，它只是在 \`AGENTS.md\` 的约束里、动态本体的演进中，以及 GraphRAG 的骨架里获得了重生。**

## 六、对照：把这张全景落到可操作规模的记录

全景需要一个能动手的尺度。[Andrej Karpathy 2026 年 4 月 2 日的帖子](https://x.com/karpathy/status/2039805659525644595)把个人 LLM Wiki 停在大约 **100 篇文章、40 万词**：原始资料进 \`raw/\`，模型维护索引和短摘要，问答结果再归档回 wiki。到这个规模，他没有先上复杂 RAG。课程库在这之上多一条契约，证据目录不交给模型改写。目录怎么分、哪一句不能照搬，写在 [[durable-ai-knowledge-base-markdown-and-git]]。

[@kevskgs 2026 年 12 月 10 日的长文](https://x.com/kevskgs/status/2131126464775156217)把同一形态拉到跨客户端：Agent 真正需要的 harness 部分，是它能读能写的那些文件；作者的公开 Markdown Wiki 约 **1292** 页，由 Agent 维护，Cursor、Claude Code、Codex、OpenClaw、Hermes 共用极简预设。自动化摄入书签与社区信息源，Agent 决定是否更新页面、反链、引用与索引；检索用本地 \`qmd\`（关键词 + 语义）再让本地模型重排。Harness 他主张只定义可调用工具，把结构化 Markdown 留给 Agent 自己读写。接到第三节六类资产：验证与授权仍要 CI/沙盒硬闸，但**架构与演化知识**可以先落在可版本化的 Wiki 页上，而不是塞进超长 \`AGENTS.md\`。

同一条线上，2026 年 8 月到 9 月的 Harness 长文把第六节的未解前沿收成可以检查的动作：修理环要有次数预算，恢复按失败类别选择，每次运行留下变更回执。展开见 [[harness-engineering-reliable-self-evolving-agents]]。

---
> 方法与溯源见 [/colophon](/colophon) · 课程知识工程全线地图见 **M1 / M2 / M4 / M12 单元**
`,
};
