import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M2/M4/M12 与本地知识库实战整理的 OKF + GBrain 双路检索方案 */
export const OKF_TO_LOCAL_KNOWLEDGE_BRAIN_POST: BlogPostRecord = {
  slug: "from-okf-knowledge-base-to-local-knowledge-brain",
  title: "从 OKF 知识库到本地知识大脑：用 GBrain + Ollama + Qwen Code 搭双路检索",
  subtitle: "OKF 负责可读、可版本化的事实存储，GBrain 负责跨目录语义召回，外加 4 个本地排障深坑实录",
  summary:
    "把企业文档编译成 OKF Markdown 仓库后，知道位置的文件一查一个准，但遇到「我们在哪讨论过 LLM-d 安装」这类跨项目问题就会卡壳。结合我在课程 M2/M12 与个人知识库中的双层检索思路，本文记录如何在保留 OKF 仓库作唯一事实源的前提下，叠加基于 PGLite 与 nomic-embed-text 的 GBrain MCP 检索层，并逐一梳理 6000ms 嵌入超时与 13.5GB 内存争抢的排障路径。",
  contentType: "article",
  status: "published",
  version: "v1.2",
  publishedAt: "2026-12-14",
  updatedAt: "2026-12-14",
  readingMinutes: 12,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.2 (2026-12-14)：补入 X 上的三层记忆分工与本地只据上下文作答：内置记忆宜短，GBrain 管按需召回，Markdown 事实源人可读。",
    "v1.1 (2026-12-14)：结合课程 M2/M12 双层知识库实践重写，去除外部平台标记。",
    "v1.0 (2026-12-14)：首发 OKF + GBrain 本地知识大脑搭建与排障实录。",
  ],
  tags: ["OKF", "GBrain", "本地知识库", "MCP", "Qwen Code"],
  relatedModuleIds: ["m2", "m4", "m12"],
  relatedCaseIds: ["geo"],
  editorialKind: "curated_til",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M2 / M12 双层知识库与 GEO 检索架构",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程个人知识库（Personal Vault）同样坚持 Markdown 源资产与可替换检索索引分离",
    },
    {
      type: "repo",
      label: "garrytan/gbrain",
      url: "https://github.com/garrytan/gbrain",
      note: "本地知识大脑工具，支持 PGLite、Ollama 嵌入与 MCP 服务",
    },
    {
      type: "paper",
      label: "X：@hooeem《how to build the best memory setup for Hermes》",
      url: "https://x.com/hooeem/status/2092643598785265897",
      note: "2026-08-27。内置记忆、检索记忆与人可读仓库三层；共享 Agent 知识时把 GBrain 当主知识层，同一事实不要塞进多套记忆",
    },
    {
      type: "paper",
      label: "X：@0xMovez《How to set up your first Local LLM in 10 Steps》",
      url: "https://x.com/0xMovez/status/2106761689123139973",
      note: "2026-10-05。本机用 nomic-embed-text 建索引，回答只据上下文，并引用所依据的句子；上下文没有就答不在这些文档里",
    },
  ],
  seoTitle: "OKF + GBrain + Qwen Code：双路本地知识大脑架构与排障",
  seoDescription:
    "展示如何不摧毁原有 OKF Markdown 仓库，在其上叠加 GBrain（PGLite + nomic-embed-text）实现双路检索，并总结 MCP 卡顿、6000ms 超时与内存争抢排障经验。",
  seoKeywords: ["OKF", "GBrain", "本地知识大脑", "Qwen Code", "nomic-embed-text"],
  geoDirectAnswer:
    "不要把可读、可 Git 版本化的知识库直接替换成黑盒向量库。最好的本地知识大脑架构是「OKF 管事实存储，GBrain 管语义检索」——已知路径走 index.md 确定性导航，未知位置走 GBrain 搜索并回到原始 OKF Markdown 取证。",
  geoKeyTakeaways: [
    "双路分流：已知目录直接让 Agent 沿 OKF index.md 导航，跨项目概念题才走 GBrain 语义检索",
    "面向文档库应使用 gbrain serve --surface full，按 search → query → get_page 读取原文证据",
    "千万别一次性联调 Qwen + MCP + GBrain + PGLite + Ollama，必须按嵌入、CLI、MCP、工具调用、推理逐层测延迟",
    "Provider 连通测试快不代表真实检索快：本地推理大模型（约 13.5GB 内存）会与嵌入模型争抢内存并触发 swap",
  ],
  faqItems: [
    {
      question: "为什么不直接把所有文档塞进向量库，而要保留 OKF Markdown 目录？",
      answer:
        "向量库一旦独立成黑盒，文档就难以人工打开、阅读和用 Git 做版本控制。把 OKF 当成唯一事实源、把 GBrain 叠在上面当检索索引，即便以后换掉检索引擎、嵌入模型或 Agent，知识资产依然完好。",
    },
    {
      question: "GBrain 的 --surface verbs 和 --surface full 该选哪一个？",
      answer:
        "verbs 面向记忆片段（如 recall），适合「记住用户偏好的事实」。如果是几百上千份企业技术文档，需要的是按 search → query → get_page 找回原始章节，应选 full 并配合 includeTools/excludeTools 收窄工具面。",
    },
    {
      question: "为什么 gbrain providers test 很快，实际用 Qwen Code 查 MCP 却卡住几分钟？",
      answer:
        "原因通常有三层：真实查询嵌入可能触发 query embed deadline 6000ms exceeded、CLI 路径与 MCP 常驻服务耗时不同，以及本地大推理模型占用约 13.5GB 内存引发严重 swap 拖垮全栈。",
    },
  ],
  wikilinks: [
    "google-okf-open-knowledge-format-v03",
    "local-multi-agent-doc-pipeline",
    "from-rag-to-oag-ontology-discipline",
    "geo-private-kb-acl-tombstone-qa",
  ],
  bodyMarkdown: `## 一、目录式 OKF 知识库的边界：知道“是什么”，不知道“在哪里”

在之前的实践里，很多团队会把大量 PDF、PPT、Word 和架构文档编译成结构清晰的 **OKF（Open Knowledge Format）** Markdown 仓库，并让 Qwen Code CLI 直接按目录和 \`index.md\` 导航（OKF 格式规范见 [[google-okf-open-knowledge-format-v03]]）。

当你大致知道资料在哪时，这套方案很顺手——比如“找 2019 年平台委员会的演示文稿”或“按 \`index.md\` 查 CDC 逻辑复制那一节”。但一旦问题变成下面三种，目录导航就会撞墙：

- “我们在哪篇文档里提过 \`LLM-d\` 的安装步骤？”
- “哪些系统的可靠性要求和当前方案类似？”
- “不同架构项目里对高可用的思路是怎么演变的？”

这类问题的共同点是：**你知道自己在找什么，但不知道它落在哪个目录。**

## 二、核心架构：OKF 管存储，GBrain 管找出来

引入开源项目 **GBrain**（\`github:garrytan/gbrain\`）时，我同样建议立下一条硬前提：**绝不用黑盒向量库替换掉原本可读、可用 Git 版本控制的 OKF 仓库。**

两者的分工明确：
- **OKF 仓库（\`knowledge/\`）**：保留原始目录、YAML Frontmatter 元数据、标签和完整 Markdown 正文，不依赖任何数据库即可打开。
- **GBrain 索引层**：只负责在 OKF 之上建混合检索索引，提供第二条入口。

最终形成**双路分流架构**：

\`\`\`mermaid
flowchart LR
  Q["本地知识提问"] --> Route{"是否已知位置或文档路径？"}
  Route -->|是| Index["index.md -> 目录 -> 精确读取章节"]
  Route -->|否| GBrain["GBrain 混合检索（search -> query -> get_page）"]
  GBrain --> Raw["回读 OKF Markdown 原文"]
  Index --> LLM["Qwen Code + 本地 Ollama 推理作答"]
  Raw --> LLM
\`\`\`

| 问题类型 | 检索路径 | 特点 |
| :--- | :--- | :--- |
| **已知位置 / 明确文档** | 问题 → \`index.md\` → 目录 → 目标文档 → 章节 | 确定性、透明，不需要语义搜索 |
| **未知位置 / 跨项目概念** | 问题 → GBrain（\`search → query → get_page\`）→ 原始 OKF 正文 → Qwen Code + 本地 LLM | 先召回证据再读取原文推理 |

## 三、本地全栈搭建八步走（全部不出本机）

整个检索与推理路径完全留在本地运行，工作区保留 \`raw_docs/\`（原始文件）与 \`knowledge/\`（编译后的 OKF 仓库）：

1. **拉取独立的本地嵌入模型**：使用 Ollama 运行 \`nomic-embed-text\`（\`ollama pull nomic-embed-text\`），**把检索用的嵌入模型与 Qwen 推理模型分开**。
2. **从 GitHub 安装 GBrain**：先装 Bun，再执行 \`bun install -g github:garrytan/gbrain\`（官方明确建议从 GitHub 安装，避免与同名包冲突）。
3. **初始化 PGLite 本地大脑**：无需 Docker 或独立 Postgres，直接显式指定模型与 768 维度：
   \`gbrain init --pglite --embedding-model ollama:nomic-embed-text --embedding-dimensions 768\`，随后立刻跑 \`gbrain doctor\` 自检。
4. **先测嵌入连通性**：\`gbrain providers test --model ollama:nomic-embed-text:latest\`，确认返回 768 维向量。
5. **导入 OKF 仓库**：执行 \`gbrain import /path/to/workspace/knowledge\`。原目录文件保持可读、可编辑、可 Git 提交，GBrain 只是叠加索引。
6. **先在 CLI 单独验真，再接 Agent**：先用 \`gbrain stats\`、\`gbrain search "LLM-d installation"\` 和 \`gbrain query\` 验证检索本身没问题。**千万不要同时联调 GBrain 和 Qwen MCP。**
7. **把 GBrain 注册为 Qwen Code 的 MCP 服务**：
   \`qwen mcp add --scope user gbrain gbrain serve --surface full\`
   这里有一个关键选型结论：GBrain 提供 \`verbs\`（偏向 \`recall\` 记忆事实）与 \`full\` 两种 MCP 接口面。面向文档知识库时，应当选 \`full\` 让 Qwen 依次走 \`search\`（找候选页）→ \`query\`（语义/混合检索）→ \`get_page\`（读原文档），并用 \`includeTools\` / \`excludeTools\` 屏蔽不需要的工具。
8. **用证据优先的提示词测试**：要求 Agent 先返回最相关的源文档和章节，只把召回内容当作证据，除非初步结果不足，否则禁止扫描全库。

## 四、最值钱的实录：联调卡顿与 4 个排障深坑

很多人以为接上 MCP 就能直接用，结果第一次让 Qwen Code 查本地库时，工具选对了，请求却僵在那里几分钟毫无响应。我在实战营带学员排查本地栈时，几乎都会遇到这四个陷阱：

1. **不要一次性联调全栈**：\`Qwen + MCP + GBrain + PGLite + Ollama + 本地大模型\` 变量太多。必须拆成五层单独测：Ollama 嵌入 → GBrain CLI → GBrain MCP 服务 → Qwen 工具调用 → Qwen 推理。
2. **Provider 测试通过不等于真实检索顺畅**：哪怕 \`providers test\` 很快返回，真实跑 \`gbrain search\` 时日志仍可能爆出 \`query embed deadline 6000ms exceeded\`。上线前必须用库里真实存在的词汇跑 \`time gbrain search "你的真实问题" -n 5\`。
3. **CLI 速度不代表 MCP 速度**：同一条查询在 CLI 直接跑很快，经过 \`Qwen Code → MCP → gbrain serve\` 却可能耗时数分钟。必须分别计时对比。
4. **本地模型会互相争抢内存**：本机用 Ollama 跑一个大型 Qwen 推理模型时，常驻内存就可能占到约 **13.5 GB**，系统被迫大量使用 swap。CPU 占用率看起来很低，全栈却因为内存换页和磁盘 I/O 卡死。

基于此，我在课程 **M12** 里推荐五条本地调优动作：用 \`includeTools\` 收窄工具面、拿真实文档标题和术语测延迟、逐层对比 CLI 与 MCP 耗时、盯紧内存与 swap 而非只看 CPU，以及坚持**“先检索取证、再读原文、最后推理”**。

## 五、结合课程的架构结论

折腾完 OKF 与 GBrain，你会更确信一件事：**不要把所有问题无脑丢给向量检索，也不要死守单一的目录树。** 根据问题类型分流，让稳定的文件格式承担事实存储，检索引擎只作为可替换的索引层叠在上方——哪怕未来模型、Agent 或嵌入方案全部换代，你的知识库依然可读、可迁移、受版本控制。

## 六、对照：把双路收成三层记忆

第二节的分流，在 2026 年 8 月的 Hermes 记忆长文里被写成三层，正好对照本机栈。

[@hooeem 2026 年 8 月 27 日的长文](https://x.com/hooeem/status/2092643598785265897)把记忆拆开，避免把所有东西塞进同一份常驻文件：

1. **内置记忆。** 只放 Agent 每一轮都该知道的长期事实和个人偏好。文中写的是 \`MEMORY.md\` 与 \`USER.md\`。不要把整库倒进去。
2. **检索记忆。** 只在任务相关时召回。在 Hindsight、GBrain、Honcho 里选一个。同一份信息不要同时写进多套检索系统。
3. **人可读的永久仓库。** 项目笔记、决策和研究放在可打开的 Markdown 里，按项目或主题整理，人能直接审。

共享 Agent 知识时，文中的推荐是：内置记忆只留偏好，**把 GBrain 当主知识层**，让多台机器、多个 Agent 共用同一套知识，并按来源整理项目事实。这和第二节「OKF 管存储、GBrain 管找出来」是同一分工：OKF / \`knowledge/\` 是人可读事实源，GBrain 是可替换的按需召回层，常驻提示词保持短。

[@0xMovez 2026 年 10 月 5 日的长文](https://x.com/0xMovez/status/2106761689123139973)补了本机验收口径。私人文档用 Ollama 的 \`nomic-embed-text\` 嵌一次，提问时取最相关的 **五** 段进提示。系统提示要求：只根据上下文作答，答完引用所依据的那句；上下文没有答案就回「不在这些文档里」，不许用外面的知识填。作者写明，日常跑下来的感觉是检索没有看起来那么神奇，多数工夫花在切块大小和给模型看什么上。先用大约 **1200** 字符一块，再用十道你知道答案的题测。这和第三节「嵌入与推理模型分开」、第四节「先检索取证再推理」是同一条线。

---
> 方法与溯源见 [/colophon](/colophon) · 课程双层检索实操见 **M2 / M12 单元**
`,
};
