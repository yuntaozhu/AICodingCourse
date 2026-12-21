import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M1/M2/M4：AGENTS.md 只管规则，共享知识给多客户端同一份记忆 */
export const AGENTS_MD_RULES_VS_SHARED_KNOWLEDGE_POST: BlogPostRecord = {
  slug: "agents-md-rules-vs-shared-knowledge-memory",
  title: "AGENTS.md 只管规则：Cursor、Claude Code 与 Codex 如何读到同一份知识",
  subtitle: "指令文件不是第二大脑；可 grep 的 Markdown、按文档集 ACL 与 inbox 晋升，才是跨客户端共享记忆",
  summary:
    "每个 Agent 会话都会丢上下文。把部署手册塞进 AGENTS.md 只会让改变量名也付上下文税。结合课程 M1/M2/M4 与 X 上工程长文，对照规则与知识分流失败案例，以及两仓两 Agent 必须 cite 同一路径的验收。",
  contentType: "article",
  status: "published",
  version: "v1.1",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-20",
  readingMinutes: 13,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.1 (2026-12-20)：补充 30 行精简 AGENTS.md 骨架模板与知识页 Frontmatter 过期巡检契约。",
    "v1.0 (2026-12-15)：首发。对照 X 上五层共享记忆：短 AGENTS.md、grep 友好目录、跨仓同一终点、按 docset ACL、owner/last_reviewed。",
  ],
  tags: ["AGENTS.md", "共享知识库", "Harness工程", "MCP", "个人知识库"],
  relatedModuleIds: ["m1", "m2", "m4"],
  relatedCaseIds: [],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M1 边界 Spec、Personal Vault 双层与课程知识目录契约",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程要求短规则地图 + 可检索知识页；证据目录只读，综合页可写回但须陈述分级",
    },
    {
      type: "paper",
      label: "X：@Arindam_1729《How I give every coding agent the same memory》",
      url: "https://x.com/Arindam_1729/status/2112892916159111359",
      note: "2026-10-21。AGENTS.md<200 行只放规则；知识在共享 Markdown；两仓两 Agent 同问必须 cite 同一路径；guest 默认 ro",
    },
    {
      type: "paper",
      label: "X：Google Cloud Tech《3 markdown architecture patterns》",
      url: "https://x.com/GoogleCloudTech/status/2113443701938884710",
      note: "2026-10-23。AGENTS.md / DESIGN.md / SKILL.md 分工；顶层宜短，任务说明进技能文件",
    },
  ],
  seoTitle: "AGENTS.md 与共享知识库：跨客户端同一份 Agent 记忆",
  seoDescription:
    "说明如何把规则留在短 AGENTS.md，把 runbook/ADR 放进可 grep 目录，用跨仓同一检索终点与按文档集只读 ACL 让多客户端共享记忆。",
  seoKeywords: ["AGENTS.md", "共享记忆", "知识库", "MCP", "Agent Harness"],
  geoDirectAnswer:
    "AGENTS.md 放每会话都为真的规则与知识指针；runbook 与决策放在可搜索的 Markdown。两个 Agent、两个仓库问同一句，必须引用同一文件路径，才叫共享记忆。",
  geoKeyTakeaways: [
    "不是每会话都为真的内容不要进 AGENTS.md；超长指令会抬上下文、降低遵守率",
    "按主题拆文件、关键词进文件名与首段；Agent 搜索，不浏览",
    "默认只读；Agent 写入走 inbox，人审后再晋升；每页带 owner 与 last_reviewed",
  ],
  faqItems: [
    {
      question: "只有一个仓库、一个 Agent，还要不要拆共享知识层？",
      answer:
        "可以先把 docs/ 放在本仓，AGENTS.md 指向它。跨仓、跨人或跨客户端时，再考虑 MCP/SSH 同一终点；单仓单 Agent 不必先上服务器。",
    },
    {
      question: "和「完成进 CI」什么关系？",
      answer:
        "CI 管能不能合入；本文管下一次会话能不能读到同一事实。规则可红灯的进 CI，口径与 runbook 进知识目录，两边都不要堆进超长 AGENTS.md。",
    },
    {
      question: "Claude Code 有 CLAUDE.md 时怎么办？",
      answer:
        "若目录里已有 CLAUDE.md，部分客户端会优先读它而跳过 AGENTS.md。需要时在 CLAUDE.md 顶部写 @AGENTS.md，保证规则文件仍被加载。",
    },
  ],
  wikilinks: [
    "durable-ai-knowledge-base-markdown-and-git",
    "ci-gates-over-agents-md-completion-evidence",
    "16-ai-coding-tools-workflows-2027",
    "harness-engineering-nextjs-nestjs-repo-practice",
    "evolution-of-ai-knowledge-systems-harness-and-wiki",
  ],
  socialLinks: {
    wechat: "/blog/agents-md-rules-vs-shared-knowledge-memory",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：会话一换，口径就丢

课程 **M1** 里，边界 Spec 解决的是「这一轮能改什么」。真正耗人的往往是下一轮：重试策略昨天讲过，队友上周定的决策在另一个仓库里，Claude Code 的自动记忆又停在本机——换 Codex 或 Cursor，上下文重新清空。

我们主张：**规则文件装的是规则，不是知识。** 把部署手册、API 怪癖、迁移备注塞进 \`AGENTS.md\` 之后，四个客户端确实都读到了同一份文件——但连「只改个变量名」的会话也要付上下文税，答案仍会互相打架。

## 二、对照：五层里最该先做的两层

[@Arindam_1729 2026 年 10 月 21 日的长文](https://x.com/Arindam_1729/status/2112892916159111359)用一个验收钉死「算不算共享记忆」：

> 两个仓库、两个 Agent，同问「支付 API 的重试策略是什么？」——之前一个找到仓内碰巧有的文档，另一个自信胡说；之后两边对同一服务器 \`grep\`，引用**同一路径**。

过不了这关，你只是共享了命名习惯，不是共享记忆。

作者把系统收成五层，课程落地优先前两层：

1. **规则与知识分开**  
   不是每会话都为真的，就不进 \`AGENTS.md\`。文件形状：Build and test、Conventions、Never，外加「Team knowledge 在哪、怎么搜、没找到就说没有」的指针。厂商口径：单文件宜 **200** 行以内；\`@path\` 导入仍会在启动时加载，省不了税。

2. **为 grep 而写，不为浏览而写**  
   Agent 不逛 Wiki。目录示例：\`runbooks/\`（怎么做）、\`decisions/\`（为什么）、\`api/\`（返回什么）、\`incidents/\`（以前坏过什么）、\`glossary.md\`。一题一文件；关键词进文件名与首段；函数名与代码同名。

其余三层在跨仓或团队共享时再上：同一 MCP/SSH 终点、按 docset 默认 \`ro\`（guest 只见公开集；Agent \`publish\` 进 inbox、\`rw\` 为零）、每页 \`owner\` / \`last_reviewed\` / \`applies_to\` 用查询找出过期页。

\`\`\`mermaid
flowchart LR
  Rule["AGENTS.md（200 行内规则地图）"] -->|未命中时指针跳转| Search["MCP / SSH 只读 grep"]
  Search --> Docs["共享知识库（runbooks / decisions / incidents）"]
  Agent["Agent 新发现"] -->|只写不覆盖| Inbox["inbox/ 待审区"]
  Inbox -->|人工复核并标 owner| Docs
\`\`\`

\`\`\`depth-lens
:::axiom
共享记忆不是把更长的提示词塞进每轮上下文，而是让不同工具与 Agent 对同一份可检索、默认只读的文件目录做精确 grep。
:::mechanism
把每会话必真规则留在 200 行以内的 AGENTS.md，把领域知识按一题一文件拆进 runbooks/ 与 decisions/，并强制 Agent 写入只进 inbox/ 等待复核晋升。
:::evidence
两个独立仓库的 Agent 被问及同一支付 API 重试策略时，接入共享知识服务器后均通过 grep 命中同一相对路径，消除了各自编造的幻觉。
\`\`\`

## 三、再拆一层：全局、设计与技能

[Google Cloud Tech 2026 年 10 月 23 日的长文](https://x.com/GoogleCloudTech/status/2113443701938884710)在仓库侧再切三刀：\`AGENTS.md\` 管全局约定，\`DESIGN.md\` 管 UI 约束，\`SKILL.md\` 管任务/领域说明。顶层宜短；松散任务上带短 \`AGENTS.md\` 的对照口径是 diff / 墙钟 / token 大约各少四分之一——主要砍掉跑错命令的最坏环。接到工具选型文 [[16-ai-coding-tools-workflows-2027]]：先拆说明书，再堆产品。

## 四、课程对照：个人库与 CI 各管一摊

| 工件 | 放什么 | 变更权 |
| :--- | :--- | :--- |
| 短 \`AGENTS.md\` | 命令、禁区、知识指针 | 人改；宜短 |
| \`20-sources\` / 证据 | 原始出处 | 不可静默改写 |
| \`30-knowledge\` / runbooks | 综合与操作说明 | 可写回，须审与陈述分级 |
| CI / 受保护测试 | 完成是否红灯 | Agent 不能改测试换绿 |

目录契约展开见 [[durable-ai-knowledge-base-markdown-and-git]]；「完成」进 CI 见 [[ci-gates-over-agents-md-completion-evidence]]；仓级 Harness 六层见 [[harness-engineering-nextjs-nestjs-repo-practice]]。

可复制检查单：

\`\`\`markdown
- [ ] wc -l AGENTS.md  < 200，且不含部署长手册
- [ ] 两仓两 Agent 同问，cite 同一相对路径
- [ ] docs/ 按主题拆文件，关键词在首段
- [ ] Agent 默认 ro；写入只进 inbox/，人审后晋升
- [ ] 每页有 owner 与 last_reviewed；过期可被查询列出
\`\`\`

**共享记忆不是更长的提示词，是同一份可搜索、可审计、默认可拒绝写入的文件。**

### 一份 25 行的标准 \`AGENTS.md\` 骨架

结合 [[context-engineering]] 的预算纪律，把仓库顶层说明书压缩到只留命令、禁区与知识指针：

\`\`\`markdown
# AGENTS.md（保持 200 行以内）
## Build & Verify
- \`npm run typecheck && npm run lint && npm test\`

## Hard Boundaries (Never)
- 严禁修改 \`tests/protected/\` 与已发布迁移文件
- 严禁把 API Key 或客户数据写入源码或日志

## Shared Knowledge
- 架构与排障手册位于 \`docs/runbooks/\` 与 \`docs/decisions/\`
- 回答前先 \`rg\` 检索对应文件；未找到明确回复「未记录」，禁止凭印象补充
\`\`\`

### 知识页 Frontmatter 与过期巡检

每篇写进共享知识目录的 Markdown 头部带三行元数据，方便定期扫描：

\`\`\`yaml
---
owner: platform-team
last_reviewed: 2026-12-01
applies_to: [billing-api, auth-gateway]
---
\`\`\`

---
> 方法与溯源见 [/colophon](/colophon) · 课程规则地图与知识库见 **M1 / M2 / M4 单元**
`,
};
