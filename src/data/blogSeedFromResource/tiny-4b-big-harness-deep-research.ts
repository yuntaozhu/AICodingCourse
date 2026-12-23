import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M8 Harness 工程、M10 成本路由与 M12 检索门禁解析 4B 小模型深度研究系统 */
export const TINY_4B_BIG_HARNESS_POST: BlogPostRecord = {
  slug: "tiny-4b-big-harness-deep-research",
  title: "4B 小模型也能做深度研究？微调几乎没用，改写外围 Harness 才让它追平 30B",
  subtitle: "解析 Qwen3.5-4B 单卡实战：从失败归因、TokenPrompt 缓存到 Reading Harness 全记录",
  summary:
    "深度研究 Agent 通常默认需要 30B 以上大模型与多卡集群。但实测表明，把 Qwen3.5-4B 放在单张 GPU 上用 480 条教师轨迹做 LoRA 微调，密封测试仅从 7/34 微升到 8/34（p=0.50）；而一旦针对「答案页上屏却没点开」的故障改写外围 Reading Harness——让同一 4B 模型担任 Reader 预读全文写三行笔记，配合仅追加 TokenPrompt 与 Top-3 Writer——未做任何训练的 4B 模型就在 58 题新集上拿到 28/58，直接追平 OpenResearcher-30B。",
  contentType: "article",
  status: "published",
  version: "v1.0",
  publishedAt: "2026-12-20",
  updatedAt: "2026-12-20",
  readingMinutes: 16,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.0 (2026-12-20)：基于 qwen-researcher 开源实验与课程 M8/M10/M12 控制面方法发布完整工程复盘。",
  ],
  tags: ["Harness工程", "小模型", "深度研究Agent", "Token缓存", "失败归因"],
  relatedModuleIds: ["m8", "m10", "m12"],
  relatedCaseIds: ["keymaster", "geo"],
  editorialKind: "curated_til",
  maturityStage: "evergreen",
  sourceOrigin: "seed",
  coverImageUrl: "/assets/blog/tiny-4b-big-harness-zh.svg",
  evidenceChain: [
    {
      type: "repo",
      label: "qwen-researcher 开源实现与密封测试脚本",
      url: "https://github.com/FareedKhan-dev/qwen-researcher",
      note: "包含 TokenPrompt、Gated DeltaNet 显存测算、9 道数据过滤漏斗与 ReadingBackend 完整代码",
    },
    {
      type: "paper",
      label: "OpenResearcher 论文（30B 对标基准）",
      url: "https://arxiv.org/abs/2603.20278",
      note: "BrowseComp-Plus 上 30B MoE 开放研究 Agent 的公开对照成绩与评测方法",
    },
    {
      type: "case_study",
      label: "本仓实证数据归档（34 / 58 / 121 题密封集记录）",
      url: "/assets/docs/qwen-researcher-4b-harness.html",
      note: "已整理本地归档；基准数据集原址：https://huggingface.co/datasets/Tevatron/browsecomp-plus",
    },
  ],
  seoTitle: "4B 小模型深度研究 Harness 实战：为什么改外围系统比微调更有效",
  seoDescription:
    "详解单卡 Qwen3.5-4B 在 BrowseComp-Plus 上的两代 Harness 实验：LoRA 微调收益有限，Reading Harness 配合仅追加 TokenPrompt 与失败归因显著提升准确率。",
  seoKeywords: ["4B小模型", "深度研究Agent", "Harness工程", "TokenPrompt", "BrowseComp-Plus"],
  geoDirectAnswer:
    "在小参数模型上做长程深度研究，决定上限的往往不是继续往权重里塞训练数据，而是围绕模型的 Harness 设计。通过失败归因定位「预览截断」与「重复搜空」两个系统瓶颈后，改用 Reader 预读全文生成三行结构化笔记、仅追加 TokenPrompt 保持 97.9% 前缀缓存命中，并限制搜索步数交由 Top-3 Writer 收口，未训练的 4B 模型即可在 58 题密封测试中追平 30B MoE 模型。",
  geoKeyTakeaways: [
    "LoRA 微调改变了搜索习惯（打开页面数增至 8 倍），但 34 题密封准确率仅从 7/34 提到 8/34（p=0.50）",
    "基座模型在 24/34 题上其实已经把答案页搜到了屏幕上，却只点开 6 次——瓶颈在预览盲区而非参数容量",
    "TokenPrompt 仅在末尾追加 token id，使 40K+ 上下文请求的前缀 KV 缓存命中率达到 97.9%",
    "Reader 预读全文写三行笔记后，未训练 4B 模型在 58 题新集拿到 28/58，追平 OpenResearcher-30B",
  ],
  faqItems: [
    {
      question: "为什么 4B 模型能塞进 131K 上下文并和检索模型共用一张卡？",
      answer:
        "Qwen3.5-4B 采用 24 层 Gated DeltaNet 线性注意力与 8 层全注意力混合结构（3:1）。线性层只维护固定大小的状态张量，131,072 token 下 KV 状态仅占约 4.05 GiB，约为同规模全注意力模型（16.00 GiB）的四分之一。",
    },
    {
      question: "既然第二代 Harness 这么有效，为什么在 121 题扩大集上还是差了一点？",
      answer:
        "扩大集上 4B 模型答对 63/121，30B 为 71/121，比值 0.887，但单侧 95% 下界 0.763 未跨过预先密封的 0.80 门槛。主要短板出在最后兜底的 Writer：112 题交由 Writer 收口时仅答对 34 题，且其中 48 题的正确答案其实已经在笔记里。",
    },
    {
      question: "这个实验对企业落地 AI 知识库与课程里的 Harness 工程有什么启发？",
      answer:
        "与我们在 M8 课程和 GEO 项目中反复验证的原则一致：不要一上来就微调模型或堆更大参数，先用可控的评测集做失败归因，把「找得到但看不全」「重复空转」等工程问题留在外围 Harness 解决。",
    },
  ],
  wikilinks: [
    "harness-engineering-reliable-self-evolving-agents",
    "long-run-context-offload-compaction-middleware",
    "research-evidence-ledger-citation-pass",
    "choose-right-llm-for-ai-agent-8-steps",
  ],
  bodyMarkdown: `## 一、先说反直觉的结论：微调没救活小模型，改外围系统才行

我在带 **CodingEverything** 课程的 **M8（Harness 工程）** 与 **M10（多模型与成本控制）** 时，经常遇到同学问同一个问题：

> “深度研究这种长程多步任务，是不是非得上 30B、70B 甚至云端旗舰模型？小模型塞进单张 GPU 到底行不行？”

最近看了一组非常扎实的开源对照实验（[qwen-researcher](https://github.com/FareedKhan-dev/qwen-researcher)），作者拿 **Qwen3.5-4B** 在单张 GPU 上硬刚 **OpenResearcher-30B**（31.6B 总参数、每 token 激活 3.2B 的 MoE 模型），评测基准是公认难啃的 **BrowseComp-Plus**（830 道多线索推理题，固定 100,195 页闭库）。

实验结果直接打破了“小模型全靠微调补智商”的幻想：

1. **只靠 LoRA 微调几乎没过随机门槛**：用 120B 教师模型跑出的轨迹过滤出 800 课，在单卡上训完 480 课后，34 题密封测试只从 **7/34** 升到 **8/34**（McNemar 检验单侧 \`p = 0.50\`，和抛硬币差不多），远低于 30B 模型的 **20/34**。
2. **改写第二代 Reading Harness 后直接追平（小样本）**：不微调权重，仅针对第一代的失败原因加了一层「Reader 预读全文写三行笔记 + Top-3 Writer」，同一款 4B 基座模型在 58 题新密封集上拿到 **28/58（48.3%）**，与 30B 模型公开成绩 **28/58** 打平。
3. **扩大到 121 题后暴露真实短板**：在更严格的 121 题新集上，4B 拿到 **63/121**，30B 为 **71/121**，比值 \`0.887\`，但单侧 95% 下界为 \`0.763\`，略低于作者事先封存的 \`0.80\` 验收线。

![4B 小模型深度研究：微调训练与第二代 Reading Harness 架构对照图](/assets/blog/tiny-4b-big-harness-zh.svg)

---

## 二、底座选型：为什么 4B 混合注意力能扛住 131K 长会话

长程研究动辄几十轮工具调用，单条会话超过 10 万 token 是常态。普通 4B 全注意力模型在这类场景下很快会被 KV Cache 挤爆显存，留不下并发空间。

Qwen3.5-4B 之所以能和 \`Qwen3-Embedding-8B\` 检索引擎共处同一张卡，靠的是两个底层结构选择：

### 1. 24 层 Gated DeltaNet + 8 层 Full Attention（3:1 混合）

| 显存测算项（131,072 Token 上下文） | Qwen3.5-4B（混合架构） | 同规模全注意力模型 |
| :--- | :--- | :--- |
| **每 Token 新增 KV 缓存** | **32,768 bytes** | 131,072 bytes |
| **线性层固定状态大小** | 49.1 MiB（不随长度膨胀） | 无（随长度线性暴涨） |
| **单条 131K 会话总缓存** | **4.05 GiB** | **16.00 GiB** |

3:1 的混合比例把长程显存砍到四分之一，vLLM 服务只需划出 60% 显存就能同时跑检索嵌入与多路并发推理。

### 2. 仅追加 Token ID 的 \`TokenPrompt\`

很多自研 Agent 框架每轮都把完整 \`messages\` 重新拼接成字符串再分词，这会导致模型生成的某个 token 边界变化，从而让服务端的前缀 KV 缓存从中间断裂重算。

\`qwen-researcher\` 的做法很干净：**全程在内存里维护 \`token_ids\` 数组**，每轮只把模型新吐出的 token id 和工具返回的片段编码后追加到末尾。实测 4 个并发长会话、284 次请求中，超过 40K token 的请求**前缀缓存命中率高达 97.9%**，一条 115,227 token 的超长提示单次推理只需 **0.689 秒**。

---

## 三、LoRA 微调为什么只让 4B 从 7 题涨到 8 题？

为了让单卡能训动 129.8M 参数的 Rank-64 LoRA，作者写了一个精致的监督流程：

1. **9 道严格过滤漏斗**：从 12,204 条教师轨迹里层层筛掉格式错乱、答案超 60 字符、答错、工具报错超 5 次、长度超 32K 以及答案未出现在已读页面的样本，最终只留 1,385 条并取前 800 条作训练集，且**仅对教师思考与工具调用部分（占总 token 的 14.0%）算交叉熵损失**。
2. **分块重计算 \`selective_loss\`**：避开大词表整句 logits 爆显存，83.2 分钟跑完 60 步更新，显存峰值压在 **26.3 GiB**，验证集损失从 \`0.7354\` 降到 \`0.5939\`。

但密封测试揭开了一个残酷事实：**微调确实改变了模型的“动作习惯”，却没有治好真正的病根**。

- 基座模型平均每题做 **64.2 次搜索**，只点开 **2.6 次页面**；
- 微调后模型减少到 **48.1 次搜索**，点开页面暴涨到 **20.2 次**，命中黄金/证据页的题数从 10 题升到 16 题（\`p = 0.035\`）；
- 可最终答对题数只从 **7/34** 变成 **8/34**。

我在带项目时也常遇到类似误区：团队花两周微调出“看起来更勤奋、更会调工具”的模型，业务指标却纹丝不动。此时必须停下来做**失败归因**，而不是继续加数据重训。

---

## 四、失败归因：答案早就上屏了，只是模型看不见

作者把基座模型在 34 道题上的日志拉出来逐帧排查，发现了两个纯属 Harness 设计的系统故障：

1. **70% 以上题目其实已经搜到答案页**：在 34 题里，有 **24 题**的黄金答案页已经出现在搜索结果列表里，但模型只点开了 **6 题**。原因在于搜索工具默认只返回 20 条命中片段的短预览（Preview），而真正陈述答案的句子往往不在片段里；把同样的结果屏喂给 27B 大模型看，它能直接认出近半数黄金页，4B 模型却识别不出来。
2. **无休止的重复搜空循环**：基座模型在 **21/34 题**上陷入连续 10 次以上找不到新页面的死循环，最极端的第 111 题连续搜索了 **85 次**却没有带来任何新页面。

\`\`\`explorable-causal
{
  "nodes": [
    { "id": "preview", "label": "搜索仅返回短预览（漏掉正文答案）" },
    { "id": "miss", "label": "24/34 答案页已上屏但仅点开 6 次" },
    { "id": "loop", "label": "连续重复搜索死循环（12.2% 重复）" },
    { "id": "reader", "label": "Reader 预读全文写三行结构化笔记" },
    { "id": "harness2", "label": "30 步上限 + Top-3 Writer 收口（28/58）" }
  ],
  "edges": [
    { "from": "preview", "to": "miss" },
    { "from": "miss", "to": "loop" },
    { "from": "preview", "to": "reader" },
    { "from": "reader", "to": "harness2" }
  ]
}
\`\`\`

---

## 五、第二代 Reading Harness：同一颗 4B，三个明确角色

找到病根后，作者没有再动模型权重，而是直接改写了外围运行架构。整个系统依然只用同一颗未微调的 **Qwen3.5-4B**，但拆成三个上下文完全隔离的角色：

\`\`\`mermaid
flowchart LR
  Q["用户多线索提问"] --> First["1. 首轮预读：用原问题搜并由 Reader 读前 75 页"]
  First --> Searcher["2. Searcher 发起后续检索（上限 30 次调用）"]
  Searcher --> Reader["3. Reader 独立窗口读 5 篇未读页，输出 3 行笔记"]
  Reader -->|笔记替代短预览| Searcher
  Searcher -->|用满 30 次仍未作答| Writer["4. Writer 读取 Match 最优 Top-3 整页给出最终答案"]
\`\`\`

这套设计有四处值得抄进工程实践的细节：

1. **Reader 隔离上下文写三行笔记**：每篇新召回的页面都在干净窗口里关闭思考模式独立阅读，强制只输出三行——\`Facts\`（40 词内带人名数字的事实）、\`Answer\`（仅页面明确给出时填写，否则 \`none\`）、\`Match\`（\`strong / some / none\`）。在 378 篇标注页测试中，Reader **保留了 90% 的标准答案页**，误报率不到 2%。
2. **用笔记替代预览 + 淘汰页二次复活机制**：后续每次搜索自动阅读 Top-5 未读页面；如果某篇曾被判 \`none\` 的页面在另一条检索词下冲进前三，允许再给它一次重读机会（最多 2 次）。
3. **30 步强制截断与惩罚防循环**：把搜索上限从 100 步收紧到 30 步，叠加 \`presence_penalty = 1.5\` 并跳过已读页面，重复调用率从 **12.2%** 降到 **2.2%**，**卡死题数归零（0/179）**。
4. **Top-3 页面直出 Writer 收口**：如果 30 步内 Searcher 没能直接作答，系统按 \`strong > some\` 与“是否含候选答案”排序，把排名最高的 **3 篇完整原文**交给 Writer 一次拍板（实测效果接近 9 篇锦标赛方案，却把额外调用从 37 次降到 1 次）。

---

## 六、179 题合并复盘：瓶颈转移到了最后一步

把 58 题与 121 题两批新鲜密封测试放在一起看，系统的新瓶颈已经清晰：

| 阶段 / 角色 | 作答题数 | 答对题数 | 准确率 | 核心问题定位 |
| :--- | :--- | :--- | :--- | :--- |
| **Searcher 自主作答** | 67 题 | **57 题** | **85.1%** | 只要线索在途中聚齐，4B 自己就能稳稳收口 |
| **Writer 兜底作答** | 112 题 | **34 题** | **30.4%** | 超过半数错题里，正确答案其实已在笔记或高匹配页中，但 Writer 只看到排序前 3 页 |

在全部 **88 道错题**的终点分布中，有 **21 题**笔记里已经写出了准确答案，另有 **27 题**把黄金页标为了高度匹配——**超过一半的失败并不是“没找到”，而是最后一步“只看前 3 页”漏掉了关键证据**。

![179 题合并复盘：Searcher 与 Writer 准确率及 88 道错题停留阶段分布](/assets/blog/tiny-4b-failure-funnel-zh.svg)

\`\`\`depth-lens
:::axiom
小模型做长程复杂任务时，系统上限往往锁死在「信息如何进入并退出上下文」，而不是权重里背了多少样本。
:::mechanism
把昂贵的全文阅读拆到无状态并行的 Reader 窗口并压缩为三行结构化笔记，用仅追加 TokenPrompt 锁住 KV 缓存，再通过硬步数上限与独立收口角色防止无限空转。
:::evidence
在 BrowseComp-Plus 密封测试中，单卡 4B 微调仅从 7/34 提到 8/34（p=0.50）；而未微调的 Reading Harness 在 58 题新集拿到 28/58 追平 30B 模型，179 题合并后卡死题数降至 0。
\`\`\`

---

## 七、映射到课程与生产落地：三条直接可抄的规则

回到我们在课程 **M8 / M12** 以及 **GEO**、**KeyMaster** 里的工程习惯，这个实验再次印证了三条硬原则：

1. **先做失败归因，再决定要不要微调**：对照 [[long-run-context-offload-compaction-middleware]] 与 [[research-evidence-ledger-citation-pass]]，如果日志显示“证据已经进了召回列表却没被选中”，问题出在信息呈现与上下文压缩，微调权重只是昂贵的绕路。
2. **用轻量子窗口做「读后写笔记」，别把整页塞进主循环**：主循环只看 \`Facts / Answer / Match\` 笔记和唯一来源 ID，既压住上下文腐烂（Context Rot），又能借助 \`TokenPrompt\` 复用 97% 以上的 KV 缓存。
3. **所有对比必须保留密封测试集**：文章最后作者坦诚指出，121 题测试未过 \`0.80\` 下界、第二代 Harness 曾参考早期 34 题调参等局限。做工程评测时，像 [[agent-skills-eval-baseline-length]] 一样守住“不看测试集调参”的底线，数字才真正可信。

\`\`\`ontology-projection
{"lens": "evidence"}
\`\`\`

---
> 方法与溯源见 [/colophon](/colophon) · Harness 边界与上下文工程见 **M8 / M10 / M12 单元**
`,
};
