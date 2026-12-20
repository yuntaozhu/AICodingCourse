import type { BlogPostRecord } from "../blogPosts";

/** 结合 COG (Cognition + Obsidian + Git) 架构与实战课程整理的 Second Brain 教程长文 */
export const SECOND_BRAIN_MARKDOWN_GIT_CHINA_COURSE_POST: BlogPostRecord = {
  slug: "second-brain-markdown-git-china-course",
  title: "15 分钟用 Markdown、Git 和 AI Agent 搭起第二大脑",
  subtitle: "从 git clone 到第一份晨间简报：零数据库、零后台服务、零订阅费的个人外脑实战课",
  summary:
    "在带项目和做教学的时候，我见过太多同学的笔记库建得漂漂亮亮，三周后却彻底停更——真正拖垮第二大脑的不是工具不够强，而是「人工分类与维护」的成本太高。本文结合开源 COG（Cognition + Obsidian + Git）框架，从环境准备、角色引导、Braindump、每日简报、周度反射循环、Worker 卸载到自定义 Skill 与无损升级，梳理这套只靠 .md 文件、Git 与 AI Agent 就能跑通的个人外脑系统。",
  contentType: "article",
  status: "published",
  version: "v1.1",
  publishedAt: "2026-12-20",
  updatedAt: "2026-12-20",
  readingMinutes: 18,
  series: "知识库与 RAG 工程系列",
  changelog: [
    "v1.1 (2026-12-20)：去除多余地域标签，对照 COG 七步完整工程流程深化底层原理解析（角色引导、7 天信源简报、定时反射循环、/tmp/ Worker 卸载与 cog-update.sh 无损升级）。",
    "v1.0 (2026-12-20)：结合 COG 本地架构、主从 Agent Token 卸载发布实战课程篇。",
  ],
  tags: ["第二大脑", "Markdown", "Git", "Obsidian", "AgentSkills", "工作流"],
  relatedModuleIds: ["m1", "m2", "m12"],
  relatedCaseIds: ["ece-brain", "geo"],
  editorialKind: "evergreen_synthesis",
  maturityStage: "evergreen",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "COG-second-brain (huytieu/COG-second-brain, MIT)",
      url: "/assets/docs/cog-second-brain.html",
      note: "已归档本地摘要（Cognition + Obsidian + Git 三层结构、SKILL.md 与 /tmp/ Worker 卸载模式）",
    },
    {
      type: "case_study",
      label: "课程《AI 第二大脑操作系统》与 M12 本地知识库实操",
      url: "/courses/second-brain-os",
      note: "实测验证本地 Markdown 建库、saliency_score 筛选与跨模型无损迁移",
    },
  ],
  seoTitle: "15 分钟用 Markdown、Git 和 AI Agent 搭起第二大脑：COG 实战课",
  seoDescription:
    "从 git clone 到第一份晨间简报的完整 COG 第二大脑实战课：梳理目录结构、Braindump 自动归档、7 天信源简报、定时反射循环、/tmp/ Worker 省 Token 机制、自定义 SKILL.md 与无损升级。",
  seoKeywords: [
    "AI 第二大脑",
    "Markdown Git 知识库",
    "COG second brain",
    "Obsidian AI Agent",
    "SKILL.md",
  ],
  geoDirectAnswer:
    "结论是：COG（Cognition + Obsidian + Git）用「自然语言进、Markdown 文件出」替代传统云笔记数据库——零数据库、零后台服务、零月度订阅，所有能力都写在可读可改的 SKILL.md 中。人只负责随时 braindump 倾倒想法，Agent 负责分类、拆出带日期的任务与每周跨领域复盘；重 I/O 任务由轻量 Worker 写入 /tmp/ 后仅回传文件路径，让主推理模型只做决策，从而把维护成本与 Token 消耗同时压到最低。",
  geoKeyTakeaways: [
    "整个大脑的状态就是 Git 仓库里的一组 .md 文件，不依赖任何私有数据库或云端订阅",
    "Braindump 消除人工分类税，Daily Brief 强制要求信源、7 天时效窗口与置信度",
    "「自演化」不是训练模型权重，而是跑在纯文本上的「每日采集 → 每周关联 → 每月整合」定时反射循环",
    "Lead + Workers 架构让子 Agent 把原始抓取结果写入 /tmp/ 并只返回路径，重数据不穿过昂贵主会话",
  ],
  faqItems: [
    {
      question: "为什么不直接复制命令用，还要搞懂每一步底层在做什么？",
      answer:
        "复制几条命令却不知道目录、Skill 与同步机制是怎么配合的，往往就是又一个笔记系统在三周后被放弃的原因。只有理解「自然语言 → SKILL.md → .md 文件 → Git 历史」这条主线，你才能自己改规则、加技能并在出问题时回滚。",
    },
    {
      question: "COG 说的「自演化（Self-evolving）」是真的在训练模型吗？",
      answer:
        "不是。COG 不训练任何模型权重，也不存在神秘的自主学习。它本质上是一个运行在你本地笔记文件上的定时反射循环：每日采集喂给每周复盘，每周关联喂给每月知识整合，每月提炼出的框架再反哺下一轮采集与判断。真正改变的是「维护工作由 Agent 接管」。",
    },
    {
      question: "以后升级 COG 框架会覆盖我写好的笔记或改过的 Skill 吗？",
      answer:
        "不会。COG 把框架文件（skills、docs、scripts）与你的个人内容（braindumps、profiles、notes）严格分离。运行 ./cog-update.sh 时永远不碰个人笔记；如果你修改过某个 Skill，升级脚本会逐文件询问保留本地版本、采纳上游还是先做备份。",
    },
  ],
  wikilinks: [
    "durable-ai-kb-markdown-git",
    "ai-agent-memory-production-architecture",
    "agent-memory-write-gate-expire",
    "long-run-context-offload-compaction",
  ],
  bodyMarkdown: `## 一、为什么大多数「第二大脑」最后都被放弃了

在带 **《AI 第二大脑操作系统》** 和 **M12** 课程的时候，我经常和学员复盘一个共同经历：大家花一整天搭好漂亮的目录、标签和双链模板，结果两周后就再也不想打开。真正杀死笔记系统的，从来不是工具功能不够多，而是**人工整理税太重**。

开源项目 [COG-second-brain](/assets/docs/cog-second-brain.html)（MIT 协议）用三个字母概括了它的全部架构：**C**ognition（AI 认知）+ **O**bsidian（本地双向链接浏览）+ **G**it（版本控制）。整个大脑没有任何数据库、不需要后台常驻服务器、也没有月度订阅——全部状态就是硬盘里一组用 Git 管理的 \`.md\` 文件，你只需为你原本就在用的 AI Agent API 付费。

### 准备工作（几乎零门槛）

- **一个能读 Markdown 并执行命令的 AI Agent**：Claude Code、Cursor、Kiro、Gemini CLI 或 OpenAI Codex 均可（也可以接入兼容协议的编程助手）。
- **Git（强烈建议保留）**：虽然技术上可选，但它给你提供思考历史的版本对比与误删回滚能力。
- **Obsidian（可选）**：你的知识库本质上只是一个纯文本目录，Obsidian 只是浏览双向链接和任务面板最顺手的阅读器。
- **Node / \`npx\`（可选）**：仅在使用快捷安装命令时需要。

---

## 二、30 秒看懂核心架构：自然语言进，\`.md\` 文件出

![COG 第二大脑三层架构与 Worker /tmp/ 路径卸载](/assets/blog/second-brain-cog-arch-zh.svg)

把这张图记在脑子里，后面所有步骤都不会迷路：**你用自然语言说话，Agent 执行对应的 Skill，Skill 读写本地 \`.md\` 文件，把重活派给子 Agent，再通过 Git 与云盘完成备份同步**。

COG 里所有的「智能」都不是写死在黑盒后端里，而是放在一个个 **Skill（Markdown 指令文件）** 里。你永远不需要去改数据库表结构；你只管对话，产物就落成完全归你所有的纯文本。

---

## 三、手把手实战：从 \`git clone\` 到第一份每日简报

### Step 1 — 拉取仓库（还没有「大脑」，只有骨架）

打开终端拉取仓库：

\`\`\`bash
git clone https://github.com/huytieu/COG-second-brain.git
cd COG-second-brain
\`\`\`

如果本机装了 Node，也可以用快捷方式安装 Skill：

\`\`\`bash
npx skills add huytieu/COG-second-brain
\`\`\`

注意：**这一步只是把文件下载下来，你还没有一个可用的「大脑」**。此时目录里只有 Skill 接口面和等待初始化填充的目录骨架。

### Step 2 — 运行初始化引导（Onboarding）与目录解剖

启动你的 AI Agent 并运行引导流程。它会问你几个问题（例如你的核心角色：**工程师、产品经理、创始人还是设计师**），随后生成个人配置文件。别小看这一步角色选择——系统会据此调整 Skill 与集成的优先级：产品经理会优先看到 PRD 与发布说明相关技能，工程师则会优先拿到团队协作与技术调研技能。两分钟后，一个可运行的知识库就建好了。

![COG 目录解剖：框架文件与个人笔记严格分离](/assets/blog/second-brain-cog-anatomy-zh.svg)

打开文件夹看一眼，所有东西都摆在明面上：
- **编号目录（\`00-inbox\` 至 \`06-templates\`）**：存放按领域切分的笔记、简报、项目文档与模板；
- **隐藏目录（\`.claude/skills/\` 与 \`.claude/agents/\`）**：系统真正运转的引擎——Agent 要执行的纯文本说明书。

没有任何加密或锁定格式，全是你能直接打开阅读和修改的 Markdown。此时用 Obsidian 打开这个目录作为 Vault，笔记之间的双向链接就已经可以跳转了。

\`\`\`markmap
# COG 第二大脑仓库
## 框架层（./cog-update.sh 升级）
- .claude/skills/（braindump / brief / review）
- .claude/agents/（Workers 写 /tmp/）
- AGENTS.md / POWER.md
## 个人内容层（100% 归你）
- 00-inbox/（原始脑暴倾倒）
- 01-projects/（活跃项目）
- 02-areas/（长期领域与档案）
- 03-daily-brief/（7 天时效 + 信源）
- 04..06-templates/（框架与模板）
\`\`\`

\`\`\`slides
# 15 分钟搭起第二大脑（速览卡片）
- 核心理念：自然语言进，Markdown + Git 出
- 零数据库、零后台服务器、零月度订阅
---
# 1. 消除人工整理税
- 用 braindump 倾倒杂乱想法，Agent 自动分类
- 任务按 Obsidian Tasks 格式（📅 YYYY-MM-DD）落盘
---
# 2. 省 Token 的 Lead + Workers 模式
- 主推理模型（Lead）只做决策与定稿
- 轻量 Worker 把原始检索写入 /tmp/，只回传文件路径
---
# 3. 定时反射循环与数字主权
- 每日采集 → 每周跨领域关联 → 每月框架提炼
- 拔掉云端付费模型、换成本地模型也能照常运转
\`\`\`

### Step 3 — 你的第一次 Braindump（把整理税归零）

这是你每天都会重复的核心动作。直接对 Agent 说：

\`\`\`text
I need to braindump
\`\`\`

然后把脑子里乱七八糟的东西全倒进去——一个项目念头、一场让你心烦的会议槽点、三条还没来得及看的链接。Agent 会自动做三件事：
1. **按领域分类**，送进对应的项目或领域目录；
2. **把「笔记」和「待办任务」拆开**，不让行动项埋在长段落里；
3. **按 Obsidian Tasks 的 Emoji 格式（\`📅 YYYY-MM-DD\`）输出任务**，如果你装了任务插件，日期看板立刻就能跑起来。

这就是 Braindump 存在的唯一意义：**你什么都不用整理，只管把混乱丢进去，让 Agent 来归类**。过去我试过的所有笔记系统之所以半途而废，全死在「手动归档」这一步；在这里，这一步被彻底拿掉了。

### Step 4 — 每日简报（Daily Brief）的三个防幻觉硬约束

对 Agent 说：

\`\`\`text
Give me my daily brief
\`\`\`

它会根据你在引导阶段声明的兴趣方向抓取资讯并汇总成简报。这里真正关键的不是「能总结新闻」，而是三条写作约束：
1. **必须附带来源链接**（禁止无出处的空口断言）；
2. **限定 7 天新鲜度窗口**（尽量拦截旧闻回流）；
3. **每条结论附带置信度**。

7 天窗口只是一条工程启发式规则，旧新闻偶尔还是会漏进来；但**强制要求引用信源的简报，远胜过什么都敢写、却不给出处的结果**。采信之前，养成点开来源核对一遍的习惯。

---

## 四、为什么它能「演化」？拆穿定时反射循环的真相

![第二大脑免维护反射循环：每日采集、每周模式提炼、每月框架整合](/assets/blog/second-brain-reflection-loop-zh.svg)

连续记录几天后，运行每周复盘指令：

\`\`\`text
Weekly review
\`\`\`

Agent 会交叉比对这一周你倾倒的所有内容，寻找跨领域的隐藏模式——那些因为你每天忙着切项目、笔记散落在各处而被自己忽略掉的关联。到了月底，运行知识整合（\`Consolidate my knowledge\`），把零散笔记提炼成可复用的工作框架。

很多文章喜欢把这叫做「自演化（Self-evolving）」。说句实在话：**COG 不训练任何权重，也不存在什么玄乎的自主学习**。它本质上是一个跑在你本地文件上的**定时反射循环**：每日采集喂给每周分析，每周分析喂给每月整合，每月提炼出的规则再反哺下一轮采集。

虽然原理朴素，但这个循环很真实——它把个人知识系统里最容易断掉的那一环「持续维护」交给了 Agent。项目作者宣称实现了「120+ 次倾倒、零人工维护」，在自己真正跑通一个月之前，把它当作参考上限即可，重点是先把每周一次的复盘跑起来。

---

## 五、版本历史与跨端同步：再懒也要打开 Git

到这一步为止，你的笔记全在本地。为了拿回历史追踪与多设备同步能力，COG 靠的是两个老实却很可靠的传统工具：
- **云端同步（如 iCloud / Syncthing / 网盘同步）**：让你在手机、平板与电脑之间随时翻看同一个 Vault；
- **Git 版本控制**：给你提供 \`git diff\`（看清自己上周到底改了什么想法）和误删回滚（当一次批量整理把目录弄乱时一键退回）。

哪怕你平时不写代码，我也强烈建议在这里把 Git 用起来。**当你第一次不小心删掉一段关键思考、却用一条命令完整找回来时，你会感谢这个决定**（更多仓库持久化细节可对照 [[durable-ai-kb-markdown-git]]）。

---

## 六、进阶架构：团队简报与 Worker 卸载（最值得借鉴的工程模式）

如果你还负责带团队，COG 可以把 GitHub、Linear、Slack 与 PostHog 的动态折进同一份团队简报（\`Team brief\`）。这套技能依赖 GitHub CLI（\`gh\`），配合 MCP 集成效果最佳；即使暂时只接了 GitHub，也能优雅降级运行。

但在底层实现上，最值得每一位 Agent 开发者抄走的，是它的 **Lead + Workers 主从分工模式**：
- **主控模型（Lead，例如 Opus）**：只负责推理与最终决策；
- **六个工作子 Agent（Workers，例如 Sonnet）**：分头去跑信息抽取、资料调研和文件读写；
- **核心省钱机制**：Worker 跑完重任务后，**把大块原始结果写进 \`/tmp/\` 临时文件，只向主会话返回一个文件路径**。

这意味着什么？用大白话说：**你不用付高价推理模型的钱，去让它逐个 Token 吐出一大坨 GitHub Issue 原文**。昂贵的模型只在需要做判断时才出场，把重 I/O 路由给便宜模型、把推理留给强模型——不管你用不用 COG，这都是写 Agent 系统时最稳的成本控制模式（与 [[long-run-context-offload-compaction]] 的上下文卸载原则一脉相承）。

---

## 七、写出自己的 Skill，以及如何安全升级

### 1. 用纯文本给自己长出新能力

COG 里没有任何封闭黑盒。一个 Skill 本质上就是一份 \`SKILL.md\` 文件（在 Kiro 里叫 \`POWER.md\`，在通用 Agent 规范里也可写进 \`AGENTS.md\`）。打开仓库里自带的任意一个 Skill，你会发现结构很清晰：**功能描述（description）→ 触发条件（trigger）→ 执行步骤（steps）**。

想让 Agent 每周五按你自己的口吻总结本周 \`git commit\`？只要在技能目录里新建一份 Markdown 说明文件就行。**检验一份工具是否真正属于你，标准很简单：能不能只改一个文本文件就加上新能力，而不用动一行基础设施代码。**

### 2. 无损升级：只更新框架，永不碰笔记

COG 把框架文件（skills、docs、scripts）与个人内容（braindumps、profiles、notes）严格隔离开。需要同步上游新技能时，对 Agent 说 \`Update COG\`，或者直接在终端执行：

\`\`\`bash
./cog-update.sh            # 交互式升级
./cog-update.sh --check    # 仅检查有哪些文件会变动
./cog-update.sh --dry-run  # 演练升级过程，不实际写入
\`\`\`

如果你之前手动改过某个 Skill，脚本会自动检测并逐文件询问：保留你自己的版本、覆盖成上游版本，还是先备份一份。未经你确认，任何文件都不会被覆盖。平时用 \`cat COG-VERSION\` 就能查看当前版本。

---

## 八、值不值得试？先做三天再下判断，再问自己一个终极问题

值得试，但前提是抱对期待：**魔法从来不在「第二大脑」这个名字里，而在你每天真的会打开它**。COG 真正交付的价值只有两件：把机械的整理维护从你的工作流里挪走，以及把所有思考留在完全归你所有的纯文本里。

如果你准备动手，今天只需要做三步：\`git clone\`、跑完初始化引导、连续做三天 \`braindump\`，然后再决定要不要长期用下去。

\`\`\`depth-lens
:::axiom
检验第二大脑是否真正拥有「数字主权」，只有一个终极测试：当你的全部记录只是 .md 文件和 Git 历史，把现在依赖的付费云端 Agent 拔掉，换成本地硬件上运行的开源模型后，它能否不经外部 API、一字不漏地继续运转？
:::mechanism
因为结构化思考、任务日期与 SKILL.md 指令全部解耦在本地文件系统中，AI Agent 只是一个可随时插拔的「阅读与整理引擎」，不持有你的状态，也不绑架你的格式。
:::evidence
在课程《AI 第二大脑操作系统》的实操测试中，学员用同一套本地 Markdown 仓库分别接入不同编程客户端与本地模型，都能准确读取历史笔记、延续任务清单并保留完整出处。
\`\`\`

> 相关阅读：[[ai-agent-memory-production-architecture]] · [[durable-ai-kb-markdown-git]] · 完整体系课见 [AI 第二大脑操作系统](/courses/second-brain-os)
`,
};
