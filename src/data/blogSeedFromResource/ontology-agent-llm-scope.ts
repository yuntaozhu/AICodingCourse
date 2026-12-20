import type { BlogPostRecord } from "../blogPosts";

/** 本体发现 Agent 工程边界（对应课程 M1 / M2 / M4 与 KeyMaster / GEO 实践） */
export const ONTOLOGY_AGENT_LLM_SCOPE_POST: BlogPostRecord = {
  slug: "ontology-agent-which-parts-need-llm",
  title: "本体发现 Agent：哪些步骤真的需要 LLM？",
  subtitle: "证据与聚类在前，模型只提议含义；难的不是生成概念，而是决定该不该入库",
  summary:
    "我用一千多个遗留源文件与一百多份产品文档做本体发现实验，验证哪些步骤真正需要 LLM。流水线最终是 Raw Data → Evidence → NLP → 语义分组 → LLM → 概念对照 → 校验 → Ontology。LLM 不直接写本体，只对小证据包做含义推理；去重、标签过滤与确定性校验决定能否入库。最意外的发现：模型很少主动弃权，几乎什么都能编成听起来专业的概念。",
  contentType: "article",
  status: "published",
  version: "v1.3",
  publishedAt: "2026-12-13",
  updatedAt: "2026-12-14",
  readingMinutes: 11,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.3 (2026-12-14)：补入 X 上的抽取与消歧分工：便宜模型填结构，强模型只做跨文档判断；写进图之前先过校验。",
    "v1.2 (2026-12-14)：结合课程 M1 / M2 / M4 与 KeyMaster / GEO 语义抽取经验，重写为主讲人第一人称实验视角。",
    "v1.1 (2026-12-14)：扩写证据记录、HDBSCAN 分组、提议—裁决、弃权失败与传统 NLP 角色。",
    "v1.0 (2026-12-13)：首发本体发现 Agent 流水线边界。",
  ],
  tags: ["本体发现", "LLM边界", "NLP预处理", "HDBSCAN", "弃权"],
  relatedModuleIds: ["m1", "m2", "m4"],
  relatedCaseIds: ["keymaster", "geo"],
  editorialKind: "curated_til",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "case_study",
      label: "KeyMaster 与 GEO 语料抽取实践（M1 / M2 / M4）",
      note: "源码与产品文档两路实验：先由传统 NLP 与 HDBSCAN 聚出证据包，再用确定性规则做弃权与入库门禁",
    },
    {
      type: "paper",
      label: "弃权与「不该成为概念」的公开讨论记录",
      url: "https://www.linkedin.com/posts/srikrishnanshankar_building-an-ontology-agent_which-parts-actually-activity-7496135523443363840-oNjV",
      note: "与本文「模型不愿主动弃权、需要外围确定性层」结论一致的公开短述",
    },
    {
      type: "paper",
      label: "X：@0xCarnagee《Anthropic Graph Engineering》",
      url: "https://x.com/0xCarnagee/status/2089395972325478428",
      note: "2026-08-18。抽取用便宜模型加结构约束，消歧与矛盾摘要才用强模型；六篇文档里 24 个名字收成 22 个实体",
    },
    {
      type: "paper",
      label: "X：@ajay4ai《Master Graph Engineering》",
      url: "https://x.com/ajay4ai/status/2086543628181410244",
      note: "2026-08-11。入库前过结构、去重、关系与时间校验；一条写错的边会在以后的检索里被当成事实",
    },
  ],
  seoTitle: "本体发现 Agent：LLM 该管哪一段，弃权为何更难",
  seoDescription:
    "据完整实验说明：NLP 与 HDBSCAN 先整理证据，LLM 只对小包做含义提议，系统用对照与确定性校验裁决入库；真正难的是拒绝不该成为概念的条目。",
  seoKeywords: ["Ontology Agent", "LLM边界", "HDBSCAN", "证据记录", "弃权"],
  geoDirectAnswer:
    "自动发现企业本体时，不应把 LLM 放在流水线正中心。先把原材料压成证据并用 NLP 与聚类分组，再让模型对小包做含义推理；模型只提议，系统用对照与确定性校验决定能否写入。难的是学会说「这里没什么值得加」。",
  geoKeyTakeaways: [
    "目标流水线：Raw Data → Evidence → NLP → Semantic Grouping → LLM → 概念对照 → Validation → Ontology",
    "LLM 不直接写本体，提议后先用 BM25 与嵌入相似度做概念对照，再用确定性规则校验证据、标签与类型",
    "生成概念不难，挑选才难：小模型即便允许弃权也很少弃权，确定性层与更强弃权能力决定本体是否干净",
  ],
  faqItems: [
    {
      question: "为什么不直接让 LLM 读全库产出本体？",
      answer:
        "上千条证据若逐条送模型，模型还得自己发现哪些证据属于同一概念，成本高且难控。我们在实验里先嵌入 + HDBSCAN 成证据包，再问「这小包可能代表什么业务概念」。",
    },
    {
      question: "「模型提议、系统裁决」具体怎么落地？",
      answer:
        "LLM 不直接写本体。系统先查是否已有概念（精确匹配、BM25、嵌入相似），再跑确定性校验：有无证据、标签是否合法、定义是否有意义、类型是否允许、是否像表字段或 UI 文案。模型管语义推理，外围管控制与治理。",
    },
    {
      question: "实验里最意外的失败是什么？",
      answer:
        "对一百多份产品文档跑同一架构后，模型几乎想把一切都变成概念。即便允许弃权，也很少真正弃权——给一段技术段落，它很会编出听起来专业的名称与定义。自动发现更像挑选问题，而不是生成问题。",
    },
  ],
  wikilinks: [
    "from-rag-to-oag-ontology-discipline",
    "why-ai-coding-stalls-at-70-percent",
    "ontology-intro-make-agents-smarter",
    "nvidia-auto-ontology-enterprise-agents",
  ],
  bodyMarkdown: `## 一、真正该问的不是「能不能」

我曾从混乱的企业材料里做自动发现业务概念的实验：遗留源码、产品文档、表格与其他技术内容。

常见做法是：把语料交给 LLM，让它指出重要概念与关系。以今天模型的推理能力，它确实能做不少事。

在课程 M2 和 M4 里，我带着团队换了一个问题：

**这条流水线里，有多少步骤真正需要 LLM？**

我们主张：企业本体发现若跳过证据与分组，直接「全库问答式抽概念」，通常会得到难以核对、难以校验的同义词泥潭。

## 二、两路语料：源码与文档

一路实验用含 **一千多个源文件** 的遗留应用。类名、接口、依赖与注释里藏着领域知识。\`AuditTrailView\` 暗示审计轨迹能力，\`BackupRestoreService\` 指向备份恢复——但本体不该把每个类与接口都收进去，目标是从实现细节抬到更高层的业务概念。

另一路是约 **一百多份** 以 Word / Excel 为主的产品相关文档：段落、规格、需求、表格、标准与产品术语。LLM 可以直接读，但就像我们在 KeyMaster 题库和 GEO 文档预处理里做的那样，我更想先把原材料压成更强的证据，再让模型推理。

共享概念与图谱事实的分工，可对照 [[ontology-intro-make-agents-smarter]]。

## 三、先有证据，再谈智能

中间表示叫 **Evidence Record（证据记录）**。下游不再反复啃原始文件，每种源先转成结构化证据：

- 源码：类 + 接口 + 依赖 + 注释
- 文档：重要术语 + 实体 + 名词短语 + 关系

抽取方法随源变化，最终进同一结构。传统 NLP 在这里很有用：

- CamelCase 拆分：\`AuditTrailView\` → \`audit trail view\`
- TF-IDF：突出某文档或章节里有辨识度的词
- NER 与名词短语：产品、标准、有意义的多词术语
- Hearst 模式：简单 is-a（「螺栓和螺钉是零部件」→ Bolt → is-a → Component）
- 依存分析：其他关系（Assembly Process → requires → Machine Specification）

这些技术并不完美理解业务域，也不需要。它们只负责把大量原文变成可用信号。能用轻量 NLP 稳定抽出的信号，我宁愿在进 LLM 之前先做完。

## 四、别把一切都塞给模型

抽取后仍有**数千条**证据。逐条送 LLM 也能跑，但模型还得负责发现哪些证据属于同一组。

我的做法是：证据做稠密嵌入，用 **HDBSCAN** 找自然语义簇。\`AuditTrailService\`、\`AuditTrailView\` 与 \`AuditTrailRepository\` 可能成一组，\`BackupRestoreService\`、\`RestoreManager\` 与 \`BackupConfiguration\` 成另一组。HDBSCAN 的好处是事先不知道簇数，且弱归属可留作离群点，而不是硬塞进类。

再从簇做成小 **Evidence Packet**，这时 LLM 才进场。任务从「读几千条建本体」变成：

**这是一小包相关证据。它可能代表什么业务概念？**

例如审计相关包可产出：首选标签 Audit Trail Management、类型 Service、定义、以及 \`ev:123\` / \`ev:456\` 等证据引用。这一步补上了前面难以提供的东西：把技术信号抬成有意义的更高层概念。

## 五、模型提议，系统裁决

实验中的一条架构规则：

**LLM 不直接写入本体。**

它只提议。写入前系统先问：这个概念是否已存在？精确标签匹配很容易，更模糊的情况用 **BM25** 做词汇检索、用嵌入相似度对已有概念做语义比较。提议可归为例如：

- EXACT_OR_EQUIVALENT
- ALTERNATIVE_LABEL
- NARROWER_THAN / BROADER_THAN
- RELATED_TO
- NOVEL
- INSUFFICIENT_EVIDENCE

概念对照之后是**确定性校验**：有无证据、标签是否合法、定义是否有意义、类型是否允许、看起来像领域概念还是表字段 / UI 文案。这些检查不需要语义创造力，所以留在 LLM 外。模型管语义推理，外围管控制与治理。

\`\`\`mermaid
flowchart LR
  Raw["源码与文档原文"] --> NLP["轻量 NLP 抽取信号"]
  NLP --> HDB["HDBSCAN 聚类成 Evidence Packet"]
  HDB --> LLM["LLM 仅负责概念命名与定义提议"]
  LLM --> Match["BM25 + 向量比对已有本体（EXACT / NOVEL）"]
  Match --> Gate["确定性校验门禁（有证据/合法标签）"]
  Gate --> Human["通过后入库或交人审"]
\`\`\`

这与 [[nvidia-auto-ontology-enterprise-agents]] 的「建议 ≠ 认证」、以及 [[from-rag-to-oag-ontology-discipline]] 的规范层纪律同一条线。

## 六、文档实验：模型几乎想把一切变成概念

源码实验令人鼓舞后，同一架构跑在一百多份产品文档上：几千条证据，最终一千多个证据包。

最有意思的问题出现了：**LLM 几乎想把一切都变成概念。**

测试时我用的是小本地模型，并且明确给了**弃权**能力——证据不够时可以说「不够」。但它很少真的弃权。给一段技术段落，它很会编出听起来专业的概念名与定义。这正是问题有趣之处。

## 七、难的不是生成，是挑选

起初以为自动本体发现主要是生成问题。实验越来越像**挑选问题**。

不该再问「模型能不能从这些证据生成概念？」——多数时候能。更该问：

**这到底该不该成为概念？**

确定性层比原先预期更重要：

- 去重：去掉已存在的
- 标签过滤：拒绝明显的数据字段与 UI 用语
- 校验规则：去掉畸形或不支持的提议
- 概念对照：避免每个略不同的说法都变成新概念

本体干净了许多。实验也显示：对这类 Agent 而言，**更好的弃权**可能是最重要的能力之一。好的本体 Agent 不只发现更多概念，还要很会说：**这里没什么值得加。**

## 八、确定性环节为何仍要紧

若有人问：为什么本体里有「Audit Trail Management Service」？

可以反向追溯：

**Ontology Concept → Proposal → Evidence Packet → Evidence Record → Original Source**

因无证据或与已有概念完全匹配而被拒的提议，原因也是显式的。自动生成的知识一旦进入企业系统，目标不是消灭 LLM 推理，而是用更容易检查与控制的组件把它围住。这还可能减少不必要的模型调用，至于是否划算取决于规模与所用模型。

传统 NLP 并未过时。TF-IDF、NER、依存分析、Hearst、BM25、MinHash、稠密嵌入、HDBSCAN 仍可在现代系统里各管一段：它们不与 LLM 抢席，而是在模型看见问题之前先压缩与整理，让语义推理只发生在真正增值的地方。这就像我在课程 M4 讲日志异常检测与 Drain3 时常强调的：精巧模型最吸睛，但最终质量往往同样取决于模型周围发生了什么。

## 九、我的工程立场

实验开始时心里问的是：「LLM 能不能从企业数据建本体？」走过源码与文档后，这不再是最有意思的问题——模型当然能承担本体发现的很大一块。

更有用的问题是：**本体发现里哪些步骤真的需要 LLM？**

在这次实验里：传统 NLP 抽信号，嵌入与聚类整理证据，LLM 推理证据可能意味什么，概念对照与确定性校验控制最终能写入什么。失败侧给出最大教训：模型很会生成说得通的概念，更难的是决定哪些配成为知识。

这与 [[why-ai-coding-stalls-at-70-percent]] 同一条线：先定边界与可检验步骤，再给模型有限权限。本体 Agent 有趣，不是因为它用 LLM 替换一切传统 NLP，而是因为两者能合用，语义推理只发生在真正增值处。

## 十、对照：把「哪一步用模型」写成两档账单

实验里的分工，在 2026 年 8 月的两篇图工程长文里被写成可以照抄的账单。

[@0xCarnagee 2026 年 8 月 18 日的长文](https://x.com/0xCarnagee/status/2089395972325478428)把流水线收成两次模型调用。抽取用便宜模型，因为结构约束已经规定了输出形状，量大的是填表。消歧和跨文档摘要才用强模型：判断 “Edwin Aldrin” 与 “Buzz Aldrin” 是不是同一个人，以及六份文档互相矛盾时该信哪一句。把抽取升到最贵的模型，等于每一份文档都付一次前沿价格，只为填一个已经定好的结构。文中六篇维基摘要抽出 36 个实体、34 条关系，24 个不同名字收成 22 个规范实体，真正合并的只有两对。窄语料上多数表面形式本来就是规范名。消歧还会伤召回：解析器把规范名选成 “Neil Alden Armstrong”，这是更完整的形式，但金标集里可能没有这个写法，于是一条正确合并在评测里变成漏召回。

[@ajay4ai 2026 年 8 月 11 日的长文](https://x.com/ajay4ai/status/2086543628181410244)把入库写成数据管道，而不是一次模型调用：抽取之后依次过结构校验、名称归一、去重、关系校验、时间校验，然后才写入。一条写错的边，下次检索会把它当成事实，模型再据此推理，错误结论又写回记忆。向量相似度不是已经核实的关系。缺了的边不要让模型补上。这和第七节的挑选问题是同一道门：模型负责提议含义，写进本体之前的对照与校验决定它配不配留下。

---
> 我在课程 **M1 工程边界、M2 知识架构与 M4 工具编排**里，常拿这套「传统 NLP + HDBSCAN + 确定性门禁」作为 **KeyMaster / GEO** 预处理层的反直觉教材：难的不是让模型造词，而是学会拒绝。
`,
};
