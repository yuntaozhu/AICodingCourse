import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M1/M4/M5/M9 实战总结的 Next.js + NestJS 仓库六层 Harness 工程配置 */
export const HARNESS_ENGINEERING_NEXTJS_NESTJS_POST: BlogPostRecord = {
  slug: "harness-engineering-nextjs-nestjs-repo-practice",
  title: "Harness 工程实战：如何为 AI Coding Agent 配置 Next.js + NestJS 仓库",
  subtitle: "六层仓库结构、真实配置文件与可执行门禁，拦住那些光靠提示词根本管不住的越界行为",
  summary:
    "让 AI 给 NestJS 加一个接口并要求它遵守现有架构，代码能编译也能过基础测试，却照样把业务逻辑写进 Controller、跳过权限守卫、漏掉租户过滤。问题不在模型不听话，而在于环境里没有硬约束。结合我在课程 M1/M4/M5/M9 与 KeyMaster、GEO 仓库中的工程实践，本文给出一套可执行的六层配置：AGENTS.md 地图、分层权限、ESLint 与 dependency-cruiser 架构检查、受保护验收测试和仓库内进度文件。",
  contentType: "article",
  status: "published",
  version: "v1.3",
  publishedAt: "2026-12-14",
  updatedAt: "2026-12-20",
  readingMinutes: 14,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.3 (2026-12-20)：嵌入六层 Harness 中文 SVG 架构图与交互式因果干预图。",
    "v1.2 (2026-12-14)：补入 X 上的仓库记忆：AGENTS.md 按重复错误逐条生长，会话开始读进度、结束写回，卡住就停。",
    "v1.1 (2026-12-14)：结合课程 M1/M4/M5/M9 与 KeyMaster / GEO 仓库门禁实践重写，去除外部平台标记。",
    "v1.0 (2026-12-14)：首发 Next.js + NestJS 仓库六层 Harness 配置指南。",
  ],
  tags: ["Harness工程", "AGENTS.md", "Next.js", "NestJS", "架构门禁"],
  relatedModuleIds: ["m1", "m4", "m5", "m9"],
  relatedCaseIds: ["keymaster", "ai-novel-studio"],
  editorialKind: "curated_til",
  maturityStage: "evergreen",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M1 / M4 / M5 / M9 门禁配置与 KeyMaster / GEO 多租户隔离实践",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程工程线采用同等分层配置：精简规则地图、静态导入门禁、受保护验收测试与仓内进度留痕",
    },
    {
      type: "paper",
      label: "Beyond the Model: Demystifying Harness Effects in Software Engineering Agents (2026)",
      note: "研究指出同一模型在不同 Harness 下的编码基准表现差异显著",
    },
    {
      type: "paper",
      label: "X：@alex_prompter《harness engineering 101》",
      url: "https://x.com/alex_prompter/status/2077774842649247903",
      note: "2026-07-17。AGENTS.md 在 Agent 重复犯错时加一条规则；进度文件补上模型没有的记忆",
    },
    {
      type: "paper",
      label: "X：@sairahul1《How To Build Your First AI Loop in 2026》",
      url: "https://x.com/sairahul1/status/2075479271032942658",
      note: "2026-07-11。会话开始先读 STATE.md，结束时写回进行中、已完成、升级给人的事项和教训",
    },
  ],
  seoTitle: "Harness 工程实战：Next.js + NestJS 仓库的六层 AI 防护网",
  seoDescription:
    "给出 pnpm monorepo（Next.js + NestJS + Prisma）的六层 Harness 落地配置：精简 AGENTS.md 地图、沙盒权限、ESLint 与依赖巡检门禁、受保护验收测试与仓内进度文件。",
  seoKeywords: ["Harness Engineering", "AGENTS.md", "NestJS", "Next.js", "dependency-cruiser"],
  geoDirectAnswer:
    "如果阻止 Agent 越界的唯一防线只是 Markdown 里的一句话，那它根本没有被拦住。在 Next.js + NestJS 仓库中，必须用精简 AGENTS.md 地图、沙盒凭证隔离、作用域化的 ESLint/dependency-cruiser 构建门禁，以及禁止 Agent 修改的受保护验收测试来共同兜底。",
  geoKeyTakeaways: [
    "区分三件事：提示词工程说明「想要什么」，上下文工程提供「所需信息」，Harness 工程决定「能碰什么、怎么验收、错后如何处理」",
    "工具层权限（如 Read(./.env)）拦不住 shell 里的 cat .env，真实边界必须是无生产密钥的隔离容器与受限外网",
    "验收与安全测试必须放在受保护目录（禁止 Agent 靠改测试来通过构建），跨租户越权查询应直接断言 404 与数据未被篡改",
    "每次 Agent 重复犯同一个错，修 Harness 而不是修提示词——把它变成一条 lint 规则、一条测试或一条目录权限",
  ],
  faqItems: [
    {
      question: "把所有架构规范塞进一个超长的 AGENTS.md 或 CLAUDE.md 不行吗？",
      answer:
        "不行。超长指令文件会稀释注意力且难以维护。OpenAI 团队实测后的做法是只保留约 100 行的根目录 AGENTS.md 作为地图，指向 docs/ 下的专项文档，并在 apps/web 与 apps/api 放置各自局部的嵌套 AGENTS.md。",
    },
    {
      question: "为什么不能简单禁止整个 src/modules 目录导入 @prisma/client？",
      answer:
        "如果一刀切禁止，连合法访问数据库的 *.repository.ts 也会报错。正确写法是在 eslint.config.js 中配合 ignores: ['src/modules/**/*.repository.ts']，只允许仓储层导入 Prisma。",
    },
    {
      question: "跨会话的长任务如何避免 Agent 忘记前面做过什么或偷偷删掉需求？",
      answer:
        "参考 Anthropic 长程 Harness 模式：在仓库内维护结构化的 features.json 与 progress.md。规定编码 Agent 只能修改某项功能的 passes 状态，不得擅自改写或删除需求条目。",
    },
  ],
  wikilinks: [
    "why-ai-coding-stalls-at-70-percent",
    "harness-engineering-reliable-self-evolving-agents",
    "geo-private-kb-acl-tombstone-qa",
    "agent-design-patterns-react-hitl",
    "mcp-tool-descriptions-context-tax-lazy-load",
    "ai-coding-agent-clients-architecture-overview",
    "agents-md-rules-vs-shared-knowledge-memory",
    "ci-gates-over-agents-md-completion-evidence",
  ],
  bodyMarkdown: `## 一、为什么“按现有架构写”这句提示词不管用

让 AI Coding Agent 给 NestJS 应用加一个接口，并在提示词里明确要求它“严格遵守现有架构”。它交回来的代码能编译，也能通过一条基础测试，但仔细看 diff 往往会发现五个老毛病：

- 把业务逻辑直接写进了 Controller；
- 跳过了既有的权限守卫（Guard）；
- 直接信任未校验的查询参数；
- 重新实现了一遍原本已经存在的数据库查询；
- 在多租户查询里漏掉了 \`tenantId\` 过滤条件。

模型并不是故意无视你的提示词。**提示词只是一句请求，而环境里没有任何机制强制执行它。**

我把经常被混为一谈的三个概念划清边界（这也是课程 **M1** 开篇第一课必讲的区分）：
- **提示词工程（Prompt Engineering）**：告诉 Agent 你想要什么；
- **上下文工程（Context Engineering）**：给它完成任务所需的信息；
- **Harness 工程（Harness Engineering）**：决定它能碰哪些文件、工作结果如何被校验，以及出错后发生什么。

OpenAI 团队在二月披露的实践是一个直观例证：三名工程师驱动 Codex，在五个月内开了并合并了约 1,500 个 PR，产品里没有一行手写代码。他们把方法总结成四个词：**“人掌舵，Agent 执行。”** 下面是一套可以直接搬进 \`pnpm\` Monorepo（Next.js + NestJS + PostgreSQL + Prisma）的六层仓库配置。

## 二、第一层：让 Agent 找得到的上下文，而不是死记硬背

不要把几千行规范全塞进一个巨型指令文件，OpenAI 团队试过这条路并验证它行不通。根目录下只保留一份约 100 行的 \`AGENTS.md\` 当作**地图**，按需指向深层文档，并在前后端子目录放各自专属的局部规则：

\`\`\`text
repo/
├── AGENTS.md                  ← 精简地图：技术栈、命令、黄金法则
├── docs/
│   ├── architecture.md
│   ├── security.md            ← 鉴权、多租户、密钥规范
│   ├── database.md
│   └── testing.md
├── apps/
│   ├── web/                   ← Next.js
│   │   └── AGENTS.md          ← 前端专属约束
│   └── api/                   ← NestJS
│       └── AGENTS.md          ← 后端专属约束
└── packages/shared/
\`\`\`

根 \`AGENTS.md\` 只写四块硬内容：**技术栈与命令**（\`pnpm lint\` / \`typecheck\` / \`test\` / \`build\`）、**黄金法则**（如所有租户查询必带 \`tenantId\`、鉴权必须在服务端完成、外部输入必过 DTO 校验）、**修改前必读文档索引**，以及**完成定义（DoD）**。这样写 React 组件时，Agent 不用先读一遍 Prisma 规范——**在正确的时间给正确的信息，而不是一直塞给它全部信息。**

## 三、第二层：带边界的任务单，先看 Plan 再写代码

不要丢给 AI 一句“加个房源搜索”，而要给它一份带验收标准与禁止越界范围的任务单：

- **需求**：支持按地点、房型、最低/最高价过滤，保留原有分页行为与鉴权规则；
- **验收标准**：非法过滤条件返回 \`400\`、结果匹配所有条件、翻页稳定、未授权请求被拒、现有接口不变；
- **约束**：必须复用 \`ListingsService\` 与现有 DTO 模式，**禁止改动 \`listings\` 模块之外的任何文件**。

对于非平凡改动，动工前先让它交一份 10 行以内的 Plan：要改哪几个文件、复用哪段既有代码、有哪些假设、可能破坏什么。**审一份 10 行的计划，远比审一份基于错误假设写出来的 400 行 diff 便宜得多。**

## 四、第三层：由运行环境强制执行的工具与权限

这是大多数团队跳过、但我最看重的一层。Agent 需要终端、Git、编译器和本地测试库，但它**不需要**你的生产数据库、部署密钥或整台笔记本的权限。我们在 **M9 权限与凭证隔离** 里反复强调，所有密钥只能留在服务端与受控环境里。

以 Claude Code 的项目级策略（\`.claude/settings.json\`）为例：\`allow\` 里只放 \`pnpm lint\`、\`pnpm typecheck\`、\`pnpm test:*\` 和 \`git diff:*\`，\`deny\` 里明确禁用读取 \`.env\`、\`secrets/**\` 以及执行 \`curl\`、\`git push\`、\`prisma migrate deploy\`。

但这里有一个极易被忽略的诚实前提：**\`Read(./.env)\` 只能拦住 Read 工具，拦不住 Agent 在终端里执行 \`cat .env\`。** 所以工具规则只是第一道门，真正的安全边界必须在底层：让 Agent 运行在**根本没有生产密钥的容器或沙盒**里，限制出站网络，只提供测试凭据与临时数据库，迁移与部署必须经过人工批准。

> **如果阻止 Agent 越界的唯一防线只是 Markdown 里的一句话，那它根本没有被拦住。**

## 五、第四层：让违规代码过不了构建的架构规则

文档只负责解释架构，**自动化检查才负责强制执行**。以 NestJS 模块为例，假设只有 \`*.repository.ts\` 允许直接调用 Prisma：

\`\`\`javascript
// eslint.config.js：精准限制 @prisma/client 只能在仓储层导入
export default [
  {
    files: ['src/modules/**/*.ts'],
    ignores: ['src/modules/**/*.repository.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        paths: [{
          name: '@prisma/client',
          message: '数据库访问必须放在 *.repository.ts 中。',
        }],
      }],
    },
  },
];
\`\`\`

再用 \`dependency-cruiser\` 禁止模块互相导入内部文件，强制所有跨模块引用必须走各自的公开 \`index.ts\`：

\`\`\`javascript
// .dependency-cruiser.cjs
module.exports = {
  forbidden: [
    {
      name: 'no-cross-module-internals',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/' },
      to: {
        path: '^src/modules/[^/]+/',
        pathNot: ['^src/modules/$1/', '^src/modules/[^/]+/index\\\\.ts$'],
      },
    },
  ],
};
\`\`\`

加上 TypeScript \`strict\` 模式与数据库外键/非空约束，大量“Agent 偷懒走捷径”的缺陷根本合不进主干。**别指望 Agent 记住所有规则，把重要规则变成可执行的构建门禁。**

## 六、第五层：无法靠话术蒙混过关的验证与受保护测试

“实现已完成”只是口头宣称，不是证据。像“房东只能修改自己名下房产的租金记录”这类多租户隔离要求，类型检查器根本看不出来，必须写进集成测试：用房东 A 的 Token 去 \`PATCH\` 房东 B 的账单，断言返回 \`404\`（不暴露记录存在性）且数据库原金额未被修改。

更关键的一条不可妥协规则是：**绝不允许 Agent 通过修改测试来让测试变绿。** 我们在带 **KeyMaster** 与 **AI Novel Studio** 时也守这条线：把核心验收与安全测试放进 \`test/acceptance/\` 受保护目录，配置 \`CODEOWNERS\` 人工审阅，并在 CI 里加硬检查——只要 PR 改动了 \`test/acceptance/\`，流水线直接报错阻断。无论代码是人写的还是 Agent 写的，一律走同一套 CI 并提交验证证据报告。

## 七、第六层：把记忆放进仓库，而不是留在聊天窗口

长任务经常跨越多轮对话，新会话一开，上一段上下文就丢了。参考 Anthropic 长程 Harness 模式：首个会话初始化 \`init.sh\` 与进度文件；日常项目里只需在 \`tasks/listing-search/\` 下放两份轻量文件——\`features.json\`（记录每条验收项，**规定 Agent 只能切换 \`passes\` 布尔值，禁止删改需求描述**）和 \`progress.md\`（记录本轮已改文件、测试通过率、关键取舍与遗留风险）。

这样，重要决策与进度就留在了代码仓库里，而不会随聊天窗口关闭而消失。

![Next.js + NestJS 仓库六层 Harness 防线](/assets/blog/harness-nextjs-nestjs-zh.svg)

\`\`\`explorable-causal
{
  "nodes": [
    { "id": "plan", "label": "10 行 Plan 先审" },
    { "id": "sandbox", "label": "无密钥沙盒执行" },
    { "id": "arch", "label": "ESLint + 依赖边界门禁" },
    { "id": "protected", "label": "受保护验收测试" },
    { "id": "state", "label": "仓库 progress.md 交接" }
  ],
  "edges": [
    { "from": "plan", "to": "sandbox" },
    { "from": "sandbox", "to": "arch" },
    { "from": "arch", "to": "protected" },
    { "from": "protected", "to": "state" }
  ],
  "treatFrom": "arch",
  "treatTo": "protected",
  "outcome": "state"
}
\`\`\`

## 八、没人提醒你的隐患：Agent 也会学会你的坏习惯

Agent 会从你的代码库里“照猫画虎”。如果同一套业务逻辑已经在三个服务里复制粘贴了三遍，Agent 写第四个功能时大概率会再复制一遍。应对方式是定期运行架构检查、在改架构的同一 PR 里同步更新 \`AGENTS.md\`、定期清理死代码，并守住两条核心习惯：

1. **每次 Agent 重复犯同一个错，修 Harness，不要只改提示词**——把它变成一条 ESLint 规则、一条测试或一条目录权限。
2. **用真实工程信号衡量 Harness 是否变好**：首次 CI 通过率、审阅后返工量、回归率、策略拦截次数（既能证明门禁有效，也能暴露文档哪里写得模糊）以及人工审阅耗时。目标不是让 Agent 多写代码，而是**每小时人工注意力换取更可靠的产出**。

## 九、周一就能起步的六步清单

你不需要专门的平台团队就能落地这套方法，按顺序做六件事即可：
1. 写一份精简的根 \`AGENTS.md\`（技术栈、命令、黄金法则、文档指针）；
2. 把 lint、typecheck、test、build 收敛成稳定可信的单行命令；
3. 加上两三道可执行门禁（作用域化的 ESLint、依赖边界检查、多租户隔离测试）；
4. 锁紧运行环境（沙盒里不放生产密钥，禁用危险命令，迁移与发布需审批）；
5. 保护 \`test/acceptance/\` 验收测试目录并要求提交验证证据；
6. 每次 Agent 犯错就补一条新规则、测试或文档——让系统的可靠度随时间复利增长。

## 十、对照：把进度文件写成会话协议

第六层已经要求把 \`features.json\` 和 \`progress.md\` 放进仓库。2026 年 7 月的两篇长文把这件事写成每次会话都要执行的协议。

[@alex_prompter](https://x.com/alex_prompter/status/2077774842649247903)把 \`CLAUDE.md\`、\`AGENTS.md\`、\`.cursorrules\` 看成同一层简报：结构、构建命令、从失败里长出来的反模式。他举 Mitchell Hashimoto 为 Ghostty 写的 \`AGENTS.md\`：Agent 重复犯一次错，就加一条规则。计划放在文件里，实验笔记放在进度文件里，规则放在 \`AGENTS.md\` 里。模型每次开新窗口都从零开始，文件系统不会。

[@sairahul1](https://x.com/sairahul1/status/2075479271032942658)把进度收成一份会话开始必读的 \`STATE.md\`，结束时写回。字段可以直接对照进 \`progress.md\`：上次运行做了什么、进行中的分支、已合并项、升级给人的事项（例如测试三种失败方式仍说不清根因）、以及一条带日期的教训。\`AGENTS.md\` 里写明：开始先读这份文件，结束前更新它。

卡住也要有信号，不必等聊天变长才发现。同一条错误出现两次、连续两步没有进展、或一个测试扛过两种不同修法，就停下来标成阻塞，而不是再开一轮。根目录说明保持在大约一百行的地图，专项细节放到 \`docs/\`。这和第九步清单的第 1 条、第 6 条是同一条线：说明负责让下一轮接得上，门禁负责让重复错误进不了主干。模式怎么选、人站在哪，见 [[agent-design-patterns-react-hitl]]。

## 延伸阅读与本周练习

- 完成进 CI：[[ci-gates-over-agents-md-completion-evidence]]
- MCP 描述税：[[mcp-tool-descriptions-context-tax-lazy-load]]（\`RULES_AND_MCP_AUDIT_CHECKLIST.md\`）
- 规则 vs 共享知识：[[agents-md-rules-vs-shared-knowledge-memory]]
- 客户端选型：[[ai-coding-agent-clients-architecture-overview]]

本周：在本仓根核对 \`AGENTS.md\` / \`progress.md\`（或 \`STATE.md\`）是否短到可开局必读；CI 红灯项写进 \`DOD_MATRIX_AND_FIX_LOG.md\`。

---
> 方法与溯源见 [/colophon](/colophon) · 课程配套门禁实践见 **M1 / M4 / M5 / M9 单元**
`,
};
