import { BLOG_POSTS_FROM_RESOURCE } from "./blogSeedFromResource";

export type BlogContentType = "article" | "video" | "qa";
export type BlogPostStatus = "published" | "preview" | "draft";
export type BlogEditorialKind = "empirical" | "curated_til" | "evergreen_synthesis";
export type BlogMaturityStage = "seedling" | "growing" | "evergreen";
export type BlogEvidenceType = "data" | "repo" | "screenshot" | "failure_log" | "paper" | "case_study";

export interface BlogEvidenceChainItem {
  type: BlogEvidenceType;
  label: string;
  url?: string;
  note: string;
}

export interface BlogVideoEmbed {
  platform: "bilibili" | "weixin_channels" | "external";
  platformLabel: string;
  url: string;
  duration: string;
  coverCaption: string;
  coverImageUrl?: string;
}

export interface BlogSocialLinks {
  wechat?: string;
  bilibili?: string;
  xiaohongshu?: string;
  jike?: string;
  github?: string;
}

export interface BlogVersionSnapshot {
  version: string;
  updatedAt: string;
  summary: string;
  bodyMarkdown: string;
}

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogPostRecord {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  contentType: BlogContentType;
  status: BlogPostStatus;
  version: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  series?: string;
  coverImageUrl?: string;
  changelog: string[];
  tags: string[];
  relatedModuleIds: string[];
  relatedCaseIds: string[];
  videoEmbed?: BlogVideoEmbed;
  socialLinks?: BlogSocialLinks;
  previousVersions?: BlogVersionSnapshot[];
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  geoDirectAnswer?: string;
  geoKeyTakeaways?: string[];
  faqItems?: BlogFaqItem[];
  wikilinks?: string[];
  sourceOrigin?: "seed" | "imported_md" | "imported_url" | "manual";
  sourceExternalUrl?: string;
  /** 内容契约：一手实证 / 策展 TIL / 常青综合 */
  editorialKind?: BlogEditorialKind;
  /** 数字花园成熟度 */
  maturityStage?: BlogMaturityStage;
  /** 作者在场证据链（禁止用逐篇 AI 角标替代） */
  evidenceChain?: BlogEvidenceChainItem[];
  /** 可探索纯函数模型 ID（年度旗舰文） */
  explorableModelId?: string;
  bodyMarkdown: string;
}

export interface AuthorProfileConfig {
  displayName: string;
  roleTitle: string;
  tagline: string;
  bioPlaceholderNote: string;
  teachingPillars: Array<{
    title: string;
    detail: string;
  }>;
  socialChannels: Array<{
    id: "wechat" | "video_channel" | "bilibili" | "xiaohongshu" | "jike" | "github";
    label: string;
    handle: string;
    statusLabel: string;
    href: string;
  }>;
}

export const AUTHOR_PROFILE_CONFIG: AuthorProfileConfig = {
  displayName: "Immanuel",
  roleTitle: "CodingEverything课程主讲人 · 企业 AI 顾问 · 数学建模与人工智能导师",
  tagline:
    "Coding Everything：算力若无尺度，便只是盲目的概率；唯有人的理性先行立法——以代码为律、以规格为界、以知识为基，AI 才真正成为意志的延伸。",
  bioPlaceholderNote:
    "我长期专注于四件事：搭建可溯源的 AI 知识库、带企业把 AI 与 GEO 方案真正落地、用数学建模思维拆清复杂问题，以及在一线把这些方法教给学生。拥有香港大学金融工程与上海交大 MBA 背景，长期为各类企业与投研团队提供 AI 咨询与知识库构建服务，并在上海多所名校担任特聘 AI 教师、带队出征 HiMCM 并获奖。算力若无尺度，便只是盲目的概率；唯有人的理性先行立法——以代码为律、以规格为界、以知识为基，AI 才真正成为意志的延伸。",
  teachingPillars: [
    {
      title: "AI 知识库架构",
      detail: "从个人 Obsidian Vault 到企业级私有知识库，建立写入门禁、版本追踪与引用核验。",
    },
    {
      title: "企业 AI 咨询与 GEO 交付",
      detail: "带公司从 0 到 1 完成 AI 工作流改造与全站 SEO/AEO/GEO 落地，拒绝空泛演示。",
    },
    {
      title: "数学建模与量化思维",
      detail: "用概率统计与边界条件约束模型推理，不让“看起来像对的”混过验证。",
    },
    {
      title: "一线教学与实战带队",
      detail: "把复杂方法转化为交互沙盒与真实项目训练，让学习者直接练出可复现的交付能力。",
    },
  ],
  socialChannels: [
    {
      id: "wechat",
      label: "深度专栏长文",
      handle: "边界工程与 AI Coding 系列连载",
      statusLabel: "站内同步",
      href: "/blog?type=article",
    },
    {
      id: "video_channel",
      label: "实战视频讲解",
      handle: "沙盘实录与工程解析",
      statusLabel: "视频合集",
      href: "/blog?type=video",
    },
    {
      id: "bilibili",
      label: "Bilibili 工程实录",
      handle: "配套视频演示与架构走查",
      statusLabel: "课程实录",
      href: "/blog?type=video",
    },
    {
      id: "xiaohongshu",
      label: "案例图谱与卡片",
      handle: "代表项目分析与 7 步工程对照",
      statusLabel: "案例图谱",
      href: "/cases",
    },
    {
      id: "jike",
      label: "专题答疑集",
      handle: "实战营高频工程问题精选",
      statusLabel: "互动答疑",
      href: "/blog?type=qa",
    },
  ],
};

export const BLOG_POSTS: BlogPostRecord[] = [
  ...BLOG_POSTS_FROM_RESOURCE,
  {
    slug: "why-ai-coding-stalls-at-70-percent",
    title: "为什么大多数 AI Coding 项目在第 70% 失控？从聊天编程转向边界与门禁工程",
    subtitle: "写给卡在“原型很快、越改越乱”的开发者与创变者",
    summary:
      "AI 生成前 30% 原型只需要十分钟。但到了第 70%，没有目录白名单、完成定义（DoD）和版本锚点，每次修改都会静默破坏已有功能。本文给出 3 条可落地的工程收敛规则与反例对照。",
    contentType: "article",
    status: "published",
    version: "v1.4",
    publishedAt: "2026-11-18",
    updatedAt: "2026-12-15",
    readingMinutes: 10,
    series: "AI Coding 工程边界系列",
    changelog: [
      "v1.4 (2026-12-15)：枢纽回链边缘文；文末点名 PLAN_SPEC / DOD 交付物与延伸阅读。",
      "v1.3 (2026-12-14)：补入 X 上的早停与自审偏见：完成必须由测试或构建判定；同一窗口里的自我评分靠不住。",
      "v1.2 (2026-11-29)：补充「个人知识库与团队规范分层」章节，强调先写自己的理解再对比原文更新。",
      "v1.1 (2026-11-22)：新增 Plan → Spec → Diff 三步实操清单与 Case 07 坐标检验对照。",
      "v1.0 (2026-11-18)：首版发布，梳理 70% 失控拐点的三大根因。",
    ],
    tags: ["M1 工程心智", "Plan模式", "防失控边界", "DoD门禁"],
    relatedModuleIds: ["m1", "m4", "m5"],
    relatedCaseIds: ["ai-squash-coach"],
    seoTitle: "为什么 AI Coding 总在 70% 失控？Plan 边界与 DoD 门禁实战",
    seoDescription:
      "解析 AI Coding 项目 70% 失控的三大工程根因，提供目录白名单、Done Definition 确定性门禁与双层知识库整理方法，避免越改越乱。",
    seoKeywords: ["AI Coding", "Plan模式", "DoD门禁", "防失控边界", "Spec编程"],
    geoDirectAnswer:
      "AI Coding 在 70% 阶段失控并非模型变笨，而是缺少目录改动白名单、确定性完成定义（DoD）与跨轮次知识锚点。通过「Plan 定边界 + 确定性检查红绿灯 + 个人知识库版本锚点」即可收敛。",
    geoKeyTakeaways: [
      "每次任务先用 5 行明确「目标、允许目录、禁止修改模块」，收回无限制改仓权限",
      "用 tsc / 单元测试 / 静态审计替代肉眼抽查，红灯不过禁止进入下一轮",
      "区分只读老师原文与个人笔记区，保留来源版本锚点避免复盘被覆盖",
    ],
    faqItems: [
      {
        question: "为什么前 30% 原型很快，70% 之后却修一个 bug 崩两个功能？",
        answer:
          "对话流没有固化允许修改的文件范围和完成定义，AI 默认会顺手重写上下文之外的逻辑，长对话也会持续稀释注意力。",
      },
      {
        question: "个人开发者最少需要设置哪几道 AI Coding 门禁？",
        answer:
          "至少保留三道：任务前写清 In/Out of Scope 边界、改动后跑通 TypeScript 与核心单元测试、将踩坑规则写进个人知识库或 .mdc 规则文件。",
      },
    ],
    wikilinks: [
      "Plan模式与边界收敛",
      "case-07-ai-squash-coach-deterministic-gates",
      "geo-private-kb-acl-tombstone-qa",
      "harness-engineering-nextjs-nestjs-repo-practice",
      "harness-engineering-reliable-self-evolving-agents",
      "16-ai-coding-tools-workflows-2027",
      "coding-everything-control-plane-for-non-tech",
      "ci-gates-over-agents-md-completion-evidence",
      "green-ci-weak-for-agent-maintainability-patches",
      "mcp-tool-descriptions-context-tax-lazy-load",
      "pr-review-agent-precision-first-own-history",
      "ai-content-homogenization-model-collapse",
      "local-multi-agent-doc-pipeline",
      "ai-coding-agent-clients-architecture-overview",
    ],
    sourceOrigin: "seed",
    editorialKind: "empirical",
    maturityStage: "evergreen",
    evidenceChain: [
      {
        type: "repo",
        label: "本仓 M1 / M4 规格与 Rules 门禁课程材料",
        url: "https://github.com/yuntaozhu/AICodingCourse",
        note: "文内三步收敛对应课程 Plan 边界、确定性检查与个人知识库分层实践",
      },
      {
        type: "failure_log",
        label: "教学复盘：无目录白名单时「修表单却重写列表」的典型失控",
        note: "正文与 v1.0/v1.1 快照记录的对话流失控形态；对照 Case 07 物理门禁实证",
      },
      {
        type: "paper",
        label: "X：@mikenevermiss《Graph Engineering: How to Stop Building AI Agents That...》",
        url: "https://x.com/mikenevermiss/status/2081603616570212372",
        note: "2026-07-28。Agentic laziness：安全审查悄悄只做 50 项里的 35 项；自审偏见与目标漂移",
      },
      {
        type: "paper",
        label: "X：@0xCodez《Loop engineering: the 14-step roadmap》",
        url: "https://x.com/0xCodez/status/2064374643729773029",
        note: "2026-06-17。Ralph Wiggum 环：无硬门禁时循环在半成品上安静退出；完成条件须是测试/构建/类型检查",
      },
      {
        type: "paper",
        label: "X：@undefinedKi《How to Design an Agent Harness》",
        url: "https://x.com/undefinedKi/status/2088611136027361368",
        note: "2026-09-27。Done 写成测试通过且应用能启动；单次成功率 75% 时连续三次全过大约只有 42%",
      },
    ],
    socialLinks: {
      wechat: "/blog/why-ai-coding-stalls-at-70-percent",
      github: "https://github.com/yuntaozhu/AICodingCourse",
    },
    previousVersions: [
      {
        version: "v1.0",
        updatedAt: "2026-11-18",
        summary: "首版正文（聚焦前 70% 失控根因与 Spec 先行）",
        bodyMarkdown: `## 一、70% 失控拐点从何而来

很多同学第一次用 AI 写项目时，前两天兴奋无比：十分钟就能生成一个像模像样的页面。但进入第 3 天，你让 AI 修一个登录跳转 bug，它顺手把列表排序和样式也重写掉了。

根本原因不是模型不够聪明，而是**对话流里没有写死的边界**：
1. 没有明确告知 AI “这次只允许改哪两个文件”；
2. 没有定义什么叫“真正完成（Definition of Done）”；
3. 把试错过程全部塞在同一个长对话里，上下文被旧报错污染。

## 二、先把“聊天”拆成三张固定草稿

在 M1 单元里，我们练习把模糊想法转成三段可检验文本：
- **目标范围（In Scope）**：本次改动只验证哪一条用户流程；
- **禁止触碰（Out of Scope）**：现有权限校验、数据库结构禁止静默改动；
- **自检证据（DoD）**：至少经过类型检查与一条端到端测试。`,
      },
      {
        version: "v1.1",
        updatedAt: "2026-11-22",
        summary: "新增 Plan → Spec → Diff 三步实操清单",
        bodyMarkdown: `## 一、70% 失控拐点从何而来

AI 生成前 30% 原型很快，但缺少权限边界、数据契约和回归自检时，70% 之后必然陷入“修一处崩两处”。

## 二、Plan → Spec → Diff 三步实操清单

1. **Plan 先划定边界**：在沙盘里先把目录范围和禁止修改点写清；
2. **局部 Diff 交付**：每次只让 AI 修改最小完整路径；
3. **跑通确定性门禁**：TypeScript + 单元测试 + 接口权限检查通过后再进入下一轮。`,
      },
    ],
    bodyMarkdown: `## 一、为什么“越聊越乱”是必然现象

前两天用 AI 写项目往往顺得惊人：二十分钟就能搭出一个能点击的原型。但进度走到第 70%，局面突然变味。你让 AI 修一处表单校验，它顺手重写了列表样式。你让它补权限拦截，它把原本正常的跳转删掉了。

这并非模型突然变笨，而是**你把软件工程里本该固化的边界全留在了易变的聊天窗口里**。随着代码库从 3 个文件长到 40 个文件，对话式编程会同时撞上三个结构性瓶颈：

| 阶段 | 代码规模 | 默认聊天模式的行为 | 隐性代价 |
| :--- | :--- | :--- | :--- |
| 0% → 30% | 3–8 个文件 | 整文件重写，补全缺失依赖 | 看着快，几乎没有回归风险 |
| 30% → 70% | 10–30 个文件 | 顺手“优化”相邻组件与共享类型 | 隐式契约开始漂移，旧分支失效 |
| 70% → 100% | 30+ 文件与鉴权 | 长上下文被报错日志占满，局部修补引发连锁回归 | 修 1 处崩 2 处，人工肉眼跟不上 diff |

把问题拆细，根因只有三条：

![为什么 AI Coding 总在 70% 拐点失控？靠四道门禁锁住边界](/assets/blog/stalls-at-70-gates-zh.svg)

- **没有范围边界**：AI 默认拥有改写整个仓库的自由。为了“顺手帮你修好”，它会修改当前任务之外的共享类型或路由。
- **没有完成定义（DoD）**：只看“页面能渲染”就结束一轮对话，把空值、越权和类型错误留到后面一起爆发。
- **没有跨轮次规则留存**：踩过的坑停留在旧对话里，一开新会话，AI 又按默认习惯重踩一遍。

## 二、把“聊天请求”改成可审计的 5 行任务契约

在课程 **M1 规格蓝图** 与 **M4 Rules 门禁** 中，我们要求动工前先写一份最小边界契约，而不是直接丢给 AI 一句“帮我修复发布校验”。

对比两种写法：

\`\`\`markdown
# 反例：开放式聊天（AI 自由发挥）
帮我修复博客发布时的校验问题，顺便把列表页的删除提示也优化一下。

# 正例：带目录白名单与 DoD 的任务契约
- 目标：仅在 POST /api/blog/posts 发布分支接入 auditBlogSeoAndGeo 硬门禁
- 允许改动（In Scope）：src/server/app.ts, tests/blogAndVault.test.ts
- 禁止触碰（Out of Scope）：src/db/schema.ts, src/server/auth.ts, 前端组件
- 失败约束：校验不通过时返回 HTTP 400 与未通过项列表，禁止静默降级为 draft
- 验收命令（DoD）：npx tsc --noEmit && npx tsx --test tests/blogAndVault.test.ts
\`\`\`

差别不在礼貌与否，而在于**把原本靠模型猜测的“改哪里、不能改哪里、怎么算完成”变成了机器可执行的约束**。一旦 AI 提交的 diff 越出了 \`In Scope\` 列表，或者 \`tsc\` 亮红灯，这一轮就必须回滚重来，不进入下一轮对话。

## 三、三步把对话流收敛成确定性工程

在课程 **M1 规格蓝图** 与 **M4 Rules 门禁** 中，我们把每次需求拆成三个硬动作：

1. **先写边界再写代码**：每次新开会话，先花 60 秒列出允许改动的目录、禁止修改的模块以及数据红线。
2. **用确定性检查替代肉眼抽查**：每次改动后必须执行类型检查、核心单元测试或静态审计，红灯不过绝不合并。
3. **把踩坑规则写进持久文件**：不要指望自己“下次记住这个提示词”。把验证有效的约束写进 \`.mdc\` 规则或个人知识库检查单，让下一轮会话自动继承（仓库级六层配置做法可对照 [[harness-engineering-nextjs-nestjs-repo-practice]]，平台级治理见 [[harness-engineering-reliable-self-evolving-agents]]）。

\`\`\`depth-lens
<!-- depth:axiom -->
### 公理
聊天窗口里的口头约定不构成系统边界，未写入目录白名单与构建检查的规则默认失效。

<!-- depth:mechanism -->
### 机制
当文件数超过 15 个，无范围约束的修改会把共享类型与鉴权逻辑卷入局部 diff，导致回归率随对话轮次非线性上升。

<!-- depth:evidence -->
### 证据
在 5 行契约 + TypeScript 严格检查 + 受保护验收测试的组合下，单次错误改动会在合并前被红灯拦截。
\`\`\`

## 四、个人笔记与课程规范分层：避免越学越乱

很多学习者习惯把网上看到的几十条 Prompt 全复制进同一个文档，结果既看不完也找不到。建议采用工作台的**双层记录法**：

- **老师课程库与文章原文**：保留为只读来源快照与版本号。
- **你自己的理解、提问与踩坑复盘**：写在「我的知识库」个人笔记区，并挂上来源版本锚点。原文更新时，系统只在顶部提醒你对比差异，不会覆盖你写下的复盘。

---

### 下一步可验证练习
点击右侧或下方「一键保存到我的知识库」，然后前往 **M1 Plan → Agent 沙盘**，对比一次“无边界提示”与“带禁止路径约束”的真实输出差异。

## 五、对照：把「看起来做完了」写成三种可命名的失败

第一节的 70% 拐点，在 2026 年几篇长文里被拆成三种会安静发生的失败，而不是“模型不够聪明”。

[@mikenevermiss 2026 年 7 月 28 日的长文](https://x.com/mikenevermiss/status/2081603616570212372)转述 Anthropic 工程侧对长会话的三类失效：**Agentic laziness**——多段任务只做了一部分就宣布完成，教科书例子是安全审查悄悄只覆盖 **50** 项里的 **35** 项；**自审偏见**——让同一条上下文里的 Agent 评判自己的产出，它会偏爱已经写下的东西；**目标漂移**——多轮摘要之后，“不要做 X”这类约束最先丢。加长线性步骤链治不好这些；要给每块工作干净上下文，并在信任结果之前检查，而不是让越来越满的窗口既干活又给自己打分。

[@0xCodez 2026 年 6 月 17 日的长文](https://x.com/0xCodez/status/2064374643729773029)把早停命名为 **Ralph Wiggum 环**：本该在真正完成时才发完成信号的 Agent，提前发出信号，循环在半成品上安静退出，还在继续花钱。常见形状是：没有真验证器，只让第二个 Agent“审一下”，两个乐观派互相同意；“完成”由模型自己说了算；没有硬停，直到限流或人发现才断。门禁必须是客观信号——测试过不过、构建通不通、类型检查零不零——不是又一个有意见的审稿人。长会话还要重读 \`AGENTS.md\` / \`VISION.md\`，防止约束在第四十七轮摘要里蒸发。

[@undefinedKi 2026 年 9 月 27 日的长文](https://x.com/undefinedKi/status/2088611136027361368)要求开工前用一句话写停止规则：“完成 = 测试套件通过且应用能启动”，不是“Agent 说做完了”。作者手工翻了五十个公开 Agent 循环：只有 **74%** 写明什么叫完成，只有 **32%** 在运行之间保留记忆。单次成功率 **75%** 时，连续三次全过大约只有 **42%**——评最差那一次，比看一次绿灯有用。特征失败不是崩溃，而是出错后写一段流畅文字解释“为什么没关系”；文中引用的生产观察是，大约 **70%** 这类自信错答是被人发现的，不是被测试拦住的。这和第二节的 5 行契约、第三节的红灯门禁是同一道坎：聊天里的“差不多了”不算完成。

## 六、本周练习与延伸阅读

1. 打开 **M1 Plan 沙盘**，对照交付物模板写一份 \`PLAN_SPEC_TEMPLATE.md\`：目标、允许目录、禁止模块、验收命令。
2. 改动后跑课程要求的类型检查 / 核心单测；把命令与退出码贴进 \`DOD_MATRIX_AND_FIX_LOG.md\`——红灯不过不进下一轮。
3. 把「完成必须由环境证明」接到 [[ci-gates-over-agents-md-completion-evidence]]；可维护性盲区见 [[green-ci-weak-for-agent-maintainability-patches]]；非技术同学先写 [[coding-everything-control-plane-for-non-tech]]。

工具面膨胀见 [[mcp-tool-descriptions-context-tax-lazy-load]]；审稿噪声见 [[pr-review-agent-precision-first-own-history]]；合成语料配比见 [[ai-content-homogenization-model-collapse]]；长文流水线见 [[local-multi-agent-doc-pipeline]]；客户端选型见 [[ai-coding-agent-clients-architecture-overview]]。`,
  },
  {
    slug: "case-07-ai-squash-coach-deterministic-gates",
    title: "Case 07 视频实录：用 AI Coding 自建壁球 AI 教练，为什么必须加确定性物理门禁？",
    subtitle: "从视频追踪 ID 对调翻车，到像素/米制单应性标定与课程 M8/M12 分支映射",
    summary:
      "AI 视觉模型在选手交叉瞬间会把 Player 1 和 Player 2 编号静默对调，直接算出来的跑动距离完全失真。本视频与长文记录我们如何借助 AI Coding 把“看起来很酷的 Demo”改造成可验证的专业训练辅助系统。",
    contentType: "video",
    status: "published",
    version: "v1.4",
    publishedAt: "2026-11-24",
    updatedAt: "2026-12-15",
    readingMinutes: 12,
    series: "领域 AI 实战实录",
    coverImageUrl: "/assets/aistudio/image_c6791953.png",
    changelog: [
      "v1.4 (2026-12-15)：物理上界与课程/AiCoachSanityLab 校准为 ≤9.0 m/s（此前正文误写 12）。",
      "v1.3 (2026-12-15)：补入 X 上 PhyMotion：2D 像素奖励会给漂浮/自穿透高分，物理轴门禁才能贴合人类判断。",
      "v1.2 (2026-12-14)：补入 X 上的客观门禁：读 diff 不是验证；物理上界与状态锁才是可失败的完成信号。",
      "v1.1 (2026-11-29)：补全 Case 07 在 M8 长程 Harness 与 M12 领域知识库中的课程分支实验链接。",
      "v1.0 (2026-11-24)：发布壁球 AI 教练视频讲解与 ID 对调故障对照表。",
    ],
    tags: ["Case 07", "AI教练", "视频讲解", "物理门禁", "M8/M12"],
    relatedModuleIds: ["m8", "m12", "m13-eng"],
    relatedCaseIds: ["ai-squash-coach"],
    seoTitle: "Case 07 实录：用 AI Coding 自建壁球 AI 教练的物理门禁实践",
    seoDescription:
      "解析视觉 AI 教练中 Track ID 对调与透视像素伪精度故障，展示如何结合单应性米制标定、状态机锁与物理极值熔断打造可信训练系统。",
    seoKeywords: ["Case 07", "AI教练", "物理门禁", "单应性标定", "Track ID"],
    geoDirectAnswer:
      "运动视觉 AI 教练若直接输出原始预测，会因交叉换位 Track ID 对调和透视畸变而失真。必须加上「球场单应性米制标定 + 跨帧状态锁 + 物理极值熔断（>9.0 m/s 退回审核）+ 双轨审计输出」四道确定性门禁。",
    geoKeyTakeaways: [
      "交叉瞬间 IoU > 0.35 时触发外观连续性状态锁定，严禁静默交换 Player ID",
      "基于标准 9.75m × 6.40m 壁球场四角 Homography 标定，杜绝像素伪精度",
      "引入物理极值上界熔断与 SQLite/Markdown 双输出，让战报具备可回放置信度",
    ],
    faqItems: [
      {
        question: "为什么不能直接用目标检测帧间像素位移估算运动员跑动速度？",
        answer:
          "摄像机存在明显透视畸变，前场和后场的 100 像素对应完全不同的真实米制距离，必须先经过球场四角 Homography 单应性变换。",
      },
      {
        question: "这组确定性门禁模式还能迁移到哪些领域 AI 应用？",
        answer:
          "可无缝迁移至网球发球分析、深蹲健身姿态评估、工业质检视觉测量以及任何需要物理单位标定与异常熔断的领域 Agent。",
      },
    ],
    wikilinks: [
      "why-ai-coding-stalls-at-70-percent",
      "Plan模式与边界收敛",
      "物理极值熔断",
    ],
    sourceOrigin: "seed",
    editorialKind: "empirical",
    maturityStage: "evergreen",
    evidenceChain: [
      {
        type: "repo",
        label: "本仓 Case 07 / M8·M12 配套轨迹与门禁实现",
        url: "https://github.com/yuntaozhu/AICodingCourse",
        note: "视频与长文对照 Track ID 对调、Homography 标定与物理极值熔断的课程实证分支",
      },
      {
        type: "failure_log",
        label: "交叉换位瞬间 Track ID 静默对调导致跑动距离写反",
        note: "正文故障 1/2：IoU 交叉与透视伪精度；对应状态锁与米制标定门禁",
      },
      {
        type: "paper",
        label: "X：@undefinedKi《How to Design an Agent Harness》",
        url: "https://x.com/undefinedKi/status/2088611136027361368",
        note: "2026-09-27。验证要真跑起来；读 diff 不是验证；自信错答约 70% 靠人发现",
      },
      {
        type: "paper",
        label: "X：@GoogleCloudTech《7 rules for self-improving agent loops》",
        url: "https://x.com/GoogleCloudTech/status/2086874630032073142",
        note: "2026-08-11。确定性检查用代码；评最终行为，不评推理路径看起来对不对",
      },
      {
        type: "paper",
        label: "X：@owenhuang117《PhyMotion：3D 物理接地运动奖励》",
        url: "https://x.com/owenhuang117/status/2055318515637526880",
        note: "2026-05-15。2D 奖励常给自穿透/漂浮高分；抬到 3D+仿真后按运动学/接触/动力学打分，更符合人类偏好",
      },
    ],
    videoEmbed: {
      platform: "external",
      platformLabel: "课程配套实证代码与轨迹解析",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      duration: "14:35",
      coverCaption: "Case 07 实录：从 Track ID 对调 Bug 到 Homography 单应性米制标定与 156Hz 质心校验",
      coverImageUrl: "/assets/aistudio/image_c6791953.png",
    },
    socialLinks: {
      wechat: "/blog/case-07-ai-squash-coach-deterministic-gates",
      jike: "/blog?type=qa",
      github: "https://github.com/yuntaozhu/AICodingCourse",
    },
    previousVersions: [
      {
        version: "v1.0",
        updatedAt: "2026-11-24",
        summary: "首版：ID 对调现象与单应性坐标转换基础思路",
        bodyMarkdown: `## 核心问题
直接跑通目标检测和姿态估计后，看似输出了双方跑动速度，但在选手交叉击球瞬间 Track ID 发生交换，导致胜方和败方数据交叉污染。

## 解决思路
1. 引入跨帧状态机锁定轨迹；
2. 透过标准壁球场四角像素坐标做 Homography 矩阵转换，输出真实米/秒速度；
3. 禁止直接拿像素位移乘固定系数当“真实速度”。`,
      },
    ],
    bodyMarkdown: `## 一、真实训练难题：好看的视频框不等于可信的训练结论

做个人运动 AI 教练时，最常见的弯路是先调通视觉模型，再直接打印一张看起来很专业的统计表。但在壁球实战视频里，两名选手经常在 T 区快速交叉换位，裸跑模型会立刻暴露两类致命失真：

- **故障 1（Track ID 静默对调）**：交叉瞬间，原本穿黑衣的 \`Player 1\` 在下一帧变成了白衣选手。整局跑动距离与 T 区占优统计彻底写反，模型却不会报任何错误。
- **故障 2（透视畸变伪精度）**：固定机位拍球场时，近景底线移动 100 像素与远端前墙移动 100 像素对应的真实距离相差数倍。直接输出 \`752.42 像素/秒\` 看似精确到小数点后两位，对教练没有任何战术意义。

**工程上真正分出高下的地方，不在于换一个更大的检测模型，而在于在模型输出与战报生成之间插入物理与状态门禁。**

\`\`\`mermaid
flowchart LR
  Frame["视觉模型输出原始框"] --> H["1. 单应性米制标定（9.75m x 6.40m）"]
  H --> Lock["2. 跨帧 IoU > 0.35 + 直方图状态锁"]
  Lock --> Fuse{"3. 瞬时速度 v <= 9.0 m/s？"}
  Fuse -->|超界熔断| Flag["踢出统计并保留原帧待复核"]
  Fuse -->|正常| Audit["4. 双轨落库（SQLite 坐标 + 可溯源战报）"]
\`\`\`

\`\`\`depth-lens
:::axiom
视觉模型的像素输出只是候选信号，物理极值与状态机门禁才决定这一帧能不能写入教练战报。
:::mechanism
先用单应性投影把像素映射为球场米制平面，再用 IoU 与颜色直方图锁住球员身份，最后以 9.0 m/s 人类冲刺上界熔断瞬移噪点。
:::evidence
没有这四道门禁时，Track ID 对调与透视畸变会直接产出「34 m/s 冲刺」等错误数据，且模型本身不会报出任何运行时错误。
\`\`\`

## 二、把领域论文与四道确定性门禁写进代码

结合论文 *Quantifying Motion and T-Dominance* 与课程 **M8 状态机 / M12 领域校验**，我们为壁球教练设立了四道确定性门禁，把“不可信帧”拦在写库之前：

| 门禁顺序 | 触发条件 / 输入 | 确定性规则 | 拦截后的动作 |
| :--- | :--- | :--- | :--- |
| 1. 单应性米制标定 | 球场四角像素锚点 | 映射到标准 \`9.75m × 6.40m\` 平面 | 未标定禁止计算米制速度与热区 |
| 2. 跨帧轨迹状态锁 | 两框 \`IoU > 0.35\` | 锁定历史颜色直方图与运动方向连续性 | 禁止静默交换 ID，冲突帧标为待复核 |
| 3. 物理极值熔断 | 瞬时速度 \`v > 9.0 m/s\` | 超出课程/Lab 标定的人类壁球短距冲刺上界 | 踢出有效统计，保留原始帧供人工复核 |
| 4. 双轨审计输出 | 帧级关键点 + 战报 | SQLite 存帧级坐标，Markdown 出带置信度摘要 | 教练可回溯每一项结论的原始帧号 |

把第 1 步与第 3 步写成纯函数门禁很直白，甚至不需要任何深度学习框架：

\`\`\`python
# 门禁 1 & 3：单应性投影后执行物理极值熔断
MAX_HUMAN_SQUASH_SPEED_MPS = 9.0

def step_metric_distance(prev_px, curr_px, homography_H, dt_sec):
    if dt_sec <= 0:
        return None, "invalid_dt"
    p1 = project_to_court_meters(prev_px, homography_H)  # 映射到 9.75m x 6.40m 平面
    p2 = project_to_court_meters(curr_px, homography_H)
    dist_m = ((p2[0] - p1[0]) ** 2 + (p2[1] - p1[1]) ** 2) ** 0.5
    speed_mps = dist_m / dt_sec
    if speed_mps > MAX_HUMAN_SQUASH_SPEED_MPS:
        return None, f"physics_fuse_tripped:{speed_mps:.2f}mps"
    return dist_m, "ok"
\`\`\`

这段代码只有十几行，却把最容易误导教练的“瞬移噪点”从根上切断了。战报里不再出现“某选手单步冲刺 34 米/秒”的荒谬数字，异常帧会被明确标出等待复核。

## 三、这套门禁结构如何迁移到你的领域项目

不论你想做网球发球分析、深蹲姿态矫正，还是英语口语纠音教练，都可以复用同样的三层结构：

- **M1 / M3 边界定义**：先列出哪些指标禁止模型凭空估算，例如未完成场地标定的视频严禁输出米制距离。
- **M8 连续状态机**：为高频连续帧加上交叉锁定、异常熔断与断点续传，不把单帧抖动直接写进最终结论。
- **M12 领域知识库**：把场地尺寸、规则条款、发力解剖要点和伤病红线整理成结构化参考，让 AI 每次点评都有可核对的依据。

## 四、对照：把物理门禁写成「可失败的完成信号」

第二节四道门禁的工程含义，和编码 Agent 的 Harness 是同一句话：谁说做完了，不能是写出预测的那一侧。

[@undefinedKi 2026 年 9 月 27 日的长文](https://x.com/undefinedKi/status/2088611136027361368)写明：写代码的 Agent 是最差的完成裁判。验证要另开会话，必要时换干净窗口；要真跑起来——网页用浏览器驱动，命令行就执行命令。**读一份 diff 然后宣布正确，不是验证，只是对同一猜测的第二次意见。** 特征失败不是进程崩溃，而是出错后写一段流畅文字解释“为什么没关系”；文中引用的生产观察是，大约 **70%** 这类自信错答靠人发现，不是靠测试。壁球教练里的对应物就是：Track ID 对调时模型不报错，\`752.42 像素/秒\` 小数点后两位看起来很准，却对教练没有战术意义。单应性标定失败就禁止出米制速度，\`v > 9.0 m/s\` 就熔断并标待复核——这些是代码能返回失败的信号，不是再问模型“你觉得这帧靠谱吗”。

[Google Cloud Tech 2026 年 8 月 11 日的长文](https://x.com/GoogleCloudTech/status/2086874630032073142)把规则收得更短：答案确定的地方用代码。“有没有先调挽留工具再确认取消？”是一个 Python 函数，精确、免费、没有裁判方差；模型裁判留给语气和解释是否站得住。评分看行为，不看路径：先地理编码再查天气不算错。放到 Case 07：IoU 交叉锁、物理上界、双轨审计都是确定性检查；模型负责出框，门禁负责决定这一帧能不能进战报。这与 [[why-ai-coding-stalls-at-70-percent]] 同一条线——完成定义必须能红灯。

## 五、对照：像素分好看，物理轴才能拦漂浮与自穿透

同一逻辑不只适用于编码 Agent。[Yidong Huang 2026 年 5 月 15 日的长文](https://x.com/owenhuang117/status/2055318515637526880)介绍 **PhyMotion**：现有 2D 视频奖励（VBench / VideoAlign / VideoPhy）常给**自穿透、脚浮空、力上不可能**的镜头高分。做法是把生成视频抬到 3D（恢复身体网格轨迹），再映射进带质量、惯量、关节限位与接触几何的仿真，用逆动力学读出力矩与地面反力，再按三条可行性轴打分——**运动学 / 接触 / 动力学**——合成最终奖励。

对照人类两两比较约 **1,200** 对时，平均一致率约 **80%**，基线约 **50–66%**；单轴也与对应主观维度更对齐。Case 07 不必复刻整套 RL：要抄的是门禁形状——**像素空间的“好看”不能当完成信号**；米制标定、接触是否成立、速度/力矩是否越界，必须能单独红灯。壁球里的 \`v > 9.0 m/s\` 熔断与 ID 状态锁，就是接触/运动学轴的领域缩小版。`,
  },
  {
    slug: "geo-private-kb-acl-tombstone-qa",
    title: "专题答疑：企业私有知识库与 GEO 检索中，ACL 预过滤与 Tombstone 为什么不能省？",
    subtitle: "整理自上周实战营高频提问：为什么“搜出来再由 AI 过滤权限”会出安全事故",
    summary:
      "不少同学在实现问答系统时习惯先做向量召回 Top-10，再在 Prompt 里告诉模型“如果用户没权限就别回答”。本文用 3 个直白问答解释为什么必须把 ACL 放进检索前过滤（Pre-filter），以及如何淘汰过期文档。",
    contentType: "qa",
    status: "published",
    version: "v1.1",
    publishedAt: "2026-11-27",
    updatedAt: "2026-12-15",
    readingMinutes: 9,
    series: "企业知识库与 GEO 工程",
    changelog: [
      "v1.1 (2026-12-15)：补入 X 上的工具级授权与检索前滤权：授权粒度要落到调用，过期内容可审计但默认不进回答。",
      "v1.0 (2026-11-27)：整理 M11/M12 实战营 3 个典型设计问答。",
    ],
    tags: ["专题答疑", "ACL权限过滤", "Tombstone", "M12运行时KB"],
    relatedModuleIds: ["m11", "m12", "m13-gov"],
    relatedCaseIds: ["geo"],
    seoTitle: "GEO 与企业私有知识库答疑：为什么 ACL 预过滤与 Tombstone 不能省",
    seoDescription:
      "解答企业私有 RAG 与 GEO 检索架构两大高频问题：先向量召回再用 Prompt 滤权的安全隐患，以及基于 Tombstone 状态淘汰过期知识分块。",
    seoKeywords: ["ACL预过滤", "Tombstone", "企业知识库", "GEO检索", "RAG安全"],
    geoDirectAnswer:
      "企业知识库检索严禁「先召回 Top-K 再让 Prompt 隐藏无权内容」。必须在相似度检索前执行租户与角色 WHERE 条件（ACL Pre-filter），并通过 version + status（tombstoned）生命周期淘汰过期片段。",
    geoKeyTakeaways: [
      "先搜后滤存在上下文注入泄露风险，且无权切片会挤占 Top-K 有权结果",
      "ACL Pre-filter 在向量与全文查询前硬过滤 tenantId、role 与已解锁模块",
      "Tombstone 状态标记配合个人知识库版本对比提醒，兼顾旧笔记保护与权威更新",
    ],
    faqItems: [
      {
        question: "向量搜索之后再用 Prompt 提醒模型隐藏无权内容，不行吗？",
        answer:
          "不行。敏感片段一旦进入模型上下文就可能被多轮追问套出，无权文档还会占满 Top-K 名额导致有权文档召回失败，必须使用检索前 ACL Pre-filter。",
      },
      {
        question: "旧文档删掉后向量库里还有残留怎么处理？",
        answer:
          "通过显式 version 与 status（active / deprecated / tombstoned）标记生命周期，检索过滤层默认剔除 tombstoned 切片。",
      },
      {
        question: "普通读者和学习者怎样自己测试这一套流程？",
        answer:
          "无需自建向量集群，可直接进入工作台 M12 单元与 Lab 18 ACL Pre-filter 沙盘切换角色验证。",
      },
    ],
    wikilinks: [
      "why-ai-coding-stalls-at-70-percent",
      "ACL Pre-filter",
      "Tombstone",
      "legal-rag-that-can-say-i-dont-know",
      "enterprise-knowledge-layer-operating-structure",
      "research-evidence-ledger-citation-pass",
      "agent-memory-write-gate-supersede-expire",
      "from-rag-to-oag-ontology-discipline",
      "ai-content-homogenization-model-collapse",
    ],
    sourceOrigin: "seed",
    editorialKind: "empirical",
    maturityStage: "evergreen",
    evidenceChain: [
      {
        type: "repo",
        label: "本仓 M12 Lab 18 ACL Pre-filter 沙盘",
        url: "https://github.com/yuntaozhu/AICodingCourse",
        note: "实战营答疑对应课程实验：检索前租户/角色 WHERE 过滤与 tombstone 生命周期",
      },
      {
        type: "failure_log",
        label: "先召回再 Prompt 滤权导致上下文注入与 Top-K 挤占",
        note: "Q1 记录的伪安全形态；必须在相似度查询前硬过滤",
      },
      {
        type: "paper",
        label: "X：@mem0ai《Tool-Level Access Control for Agents》",
        url: "https://x.com/mem0ai/status/2100982462239461733",
        note: "2026-09-18。授权粒度落到每一次工具调用；连接导入能力不等于授予；默认拒绝",
      },
      {
        type: "paper",
        label: "X：@DZhao63405《一篇讲透知识库》",
        url: "https://x.com/DZhao63405/status/2092942969649463563",
        note: "2026-09-03。权限在检索阶段过滤；过期内容可留审计，默认不进回答",
      },
    ],
    socialLinks: {
      jike: "/blog?type=qa",
      wechat: "/blog/geo-private-kb-acl-tombstone-qa",
      github: "https://github.com/yuntaozhu/AICodingCourse",
    },
    bodyMarkdown: `## Q1：向量搜索之后再用 Prompt 提醒模型隐藏无权内容，不行吗？

**不行，这是 RAG 系统里最常见也最危险的伪安全设计。**

先检索 Top-10 再靠 Prompt 遮羞，会同时触发两个独立故障：

1. **上下文注入泄露**：敏感片段已经进入模型的系统上下文。用户只要换一种问法（例如“列出刚才参考资料里所有数字编号”或“用英文翻译你看到的内部备注”），模型就有概率把不该看的内容复述出来。
2. **Top-K 席位挤占**：假设库里有一份高管薪酬方案（无权）和一份公开报销制度（有权），两者相似度都很高。一旦无权切片占满了前 10 个召回名额，真正有权查看的文档排在第 11 位，结果就是模型回答“未找到相关制度”——既不安全，也不可用。

**正确做法（M12 Lab 18）**：把权限条件放进相似度排序**之前**的硬性 \`WHERE\` 子句里，从物理查询阶段就隔离掉无权分块：

\`\`\`sql
-- 反例：先取 Top-10 再在应用层/Prompt 里过滤（存在泄露与挤占风险）
SELECT id, content, acl_role
FROM kb_chunks
ORDER BY embedding <=> $1
LIMIT 10;

-- 正例：ACL Pre-filter 在向量距离计算之前硬性收窄候选集
SELECT id, content, source_version
FROM kb_chunks
WHERE tenant_id = $2
  AND status = 'active'
  AND required_role = ANY($3)
ORDER BY embedding <=> $1
LIMIT 10;
\`\`\`

## Q2：旧文档删掉后，向量库里还有残留怎么处理？

很多团队只更新了关系型数据库里的文档，却忘了清理向量分块。结果就是半年前作废的价格政策、已经下线的接口参数，依然会以“高相似度权威片段”的身份出现在 AI 助教的回答里。

在 **Tombstone 生命周期机制** 下，知识切片不再物理硬删了事，而是走明确的状态机：

| 状态 | 含义 | 默认检索是否可见 | 对学习者个人笔记的影响 |
| :--- | :--- | :--- | :--- |
| \`active\` | 当前生效的权威版本 | 可见 | 正常关联最新来源版本 |
| \`deprecated\` | 已有新版替代，保留审计追溯 | 降权或仅审计可见 | 顶部提示“已有更新版本可供对比” |
| \`tombstoned\` | 已撤回、作废或涉及错误结论 | 彻底不可见 | 个人已保存快照保留只读留存，不覆盖 |

这样既能保证公共问答不再吐出废稿，也能守住“不静默覆盖用户个人笔记”的边界。在法律与合规检索里，这一层同样用来拦截已废止或修订前的旧条文（参见 [[legal-rag-that-can-say-i-dont-know]]）。

\`\`\`depth-lens
<!-- depth:axiom -->
### 公理
权限与时效必须由查询引擎在召回前裁决，模型上下文窗口不是安全边界。

<!-- depth:mechanism -->
### 机制
后过滤会让高相似度的无权或过期切片挤占 Top-K 名额，并暴露给多轮提示注入套取。

<!-- depth:evidence -->
### 证据
M12 Lab 18 沙盘中，切换访客与已购角色后，Pre-filter 从数据库 WHERE 层直接清零无权片段命中。
\`\`\`

## Q3：普通读者和学习者怎样自己测试这一套流程？

无需自己搭建向量集群，直接进入工作台的 **M12 单元与 Lab 18 ACL Pre-filter 沙盘**。你可以用普通访客、已购学员和助教三种身份分别提问同一个问题，亲眼对比“检索前过滤”与“来源可追溯引用”的真实返回差异。

## Q4：对照：怎么把「预过滤」写成工具级与检索级同一句话？

Q1 说权限不能靠 Prompt，Q2 说过期不能靠硬删。[2026 年 9 月 18 日 @mem0ai 的长文](https://x.com/mem0ai/status/2100982462239461733)把同一失误写到工具调用上：你想让 Agent 在 Notion 起草一页，给出去的却是能删掉整个工作区的令牌。Agent 一次只调一个工具，授权却停在整张凭证上——**授权比调用粗**。文中引用的口径是：机器身份已经比人多 **80 比 1**（CyberArk，2025），其中 **42%** 持有特权访问。MCP 把工具列成可调用的原子操作，但协议层的令牌往往绑在整个服务器上，一个令牌可以骑过该服务器暴露的全部 \`tools/call\`。修复是按调用做默认拒绝的机械检查：连接器定上限，按 Agent 的授予再收窄；**连接导入能力，不等于授予**。研究 Agent 只有 \`list\` / \`get\`，伸手去 \`delete\`，调用在离开网关前就被拦下。这和 ACL Pre-filter 是同一句工程话：敏感内容或危险动作，在模型看见或执行之前就被引擎裁掉，不靠“请不要说出来”。

[@DZhao63405 2026 年 9 月 3 日的长文](https://x.com/DZhao63405/status/2092942969649463563)把知识库风险收成可对照的两条。**权限穿透**：员工原文件看不到的内容，不能因为接了 AI 就能通过问答拿到；权限最好继承原始系统，并在**检索阶段过滤**，而不是等模型已经看到敏感片段后再要求它别回答。**过期内容被重新传播**：正式知识要有生效、废止和复查；过期内容可以保留用于审计，但**不应进入默认回答**。这正好对应 Q2 的 \`active\` / \`deprecated\` / \`tombstoned\`：废稿可审计、默认可不见，个人已保存快照仍只读留存。

## 延伸阅读与本周练习

- 证据账本 / citation pass：[[research-evidence-ledger-citation-pass]]
- 记忆写入与过期：[[agent-memory-write-gate-supersede-expire]]
- 全栈企业 RAG（摄取与 [[acl-pre-filter]]）：[[enterprise-rag-ingestion-hybrid-retrieval]]
- OAG 决策：[[from-rag-to-oag-ontology-discipline]]
- 合成语料配比：[[ai-content-homogenization-model-collapse]]

### M12 Lab 18 三步实操对照表

| 实验动作 | 预期现象 | 若翻车说明什么 |
| :--- | :--- | :--- |
| 访客身份问内部条款 | 仅返回公开片段或明确拒答 | 服务端检索前未下推 [[acl-pre-filter]] |
| 将一条旧制度标为 Tombstone | 默认问答不再命中，审计历史仍可见 | 检索索引或缓存未按 \`doc_id\` 级联清理 |
| 提问知识库未收录问题 | 诚实回复未找到，不编造引用编号 | 缺少引用映射校验或系统提示词未约束拒答 |

本周：打开 **M12 runtime-kb-rag**，用访客/学员身份各问同一题；给一条事实打 Tombstone，确认默认不进回答。`,
  },
  {
    slug: "coding-everything-control-plane-for-non-tech",
    title: "不会写代码也能通过 AI Coding 驾驭 AI？先学会写「5 行控制面规格」",
    subtitle: "给产品、运营与业务创始人：代码语法可以交给 AI，但边界、权限与验收标准必须握在自己手里",
    summary:
      "AI Coding 降低了每人使用工程方法的语法门槛。非技术背景学习者不需要背诵底层语法，真正决定项目成败的是能否用 Spec 划定范围、识破前端暴露密钥等三层越界风险，并建立确定性验收标准。",
    contentType: "article",
    status: "published",
    version: "v1.1",
    publishedAt: "2026-11-28",
    updatedAt: "2026-12-15",
    readingMinutes: 9,
    series: "Coding Everything 控制面方法论",
    changelog: [
      "v1.1 (2026-12-15)：补入 X 上的任务合同五问与政策在环外：完成由环境证明，不可逆动作必须硬闸。",
      "v1.0 (2026-11-28)：提炼 M1 免费体验与 M9/M11 治理主线核心破冰指南。",
    ],
    tags: ["Coding Everything", "非技术破冰", "控制面思维", "M1入门"],
    relatedModuleIds: ["m1", "m9", "m11"],
    relatedCaseIds: [],
    seoTitle: "不会写代码如何通过 AI Coding 驾驭 AI？5 行控制面规格入门",
    seoDescription:
      "梳理非技术背景学员如何通过 Spec 规格、前后端三层权限边界与确定性验证清单驾驭 AI，避免只会聊天试错而无法交付项目。",
    seoKeywords: ["Coding Everything", "非技术AI编程", "Spec规格", "驾驭AI", "M1"],
    geoDirectAnswer:
      "驾驭 AI 靠的不是背诵编程语言语法，而是掌握「控制面工程思维」：在 AI 动工前写出 In/Out of Scope 边界、明确哪些数据必须留在服务端，并规定只有跑通真实校验用例才算完成。",
    geoKeyTakeaways: [
      "AI Coding 消灭的是手写语法门槛，但放大了需求含糊带来的系统失控风险",
      "非技术背景只需看懂三层边界（页面展示 / 服务端鉴权 / 持久化存储）即可拦截 80% 致命漏洞",
      "在课程 M1 免费沙盘中可用 10 分钟体验从「口语聊天」升级为「受控 Spec」的差异",
    ],
    faqItems: [
      {
        question: "完全没有编程基础，能看懂 Spec 和门禁吗？",
        answer:
          "能。Spec 本质上是结构化的中文业务契约（谁能访问、允许改哪些页面、禁止碰哪些数据），课程 M1 样板用真实案例一步步说明，不要求提前会写 React 或 SQL。",
      },
      {
        question: "非技术背景在实战末尾一定要自己写后端代码部署吗？",
        answer:
          "不一定。课程第 13 模块专门分流为 M13-Gov（无代码产品治理与人工门禁线）和 M13-Eng（完整工程交付线），可根据背景自由选择。",
      },
    ],
    wikilinks: [
      "why-ai-coding-stalls-at-70-percent",
      "Spec 规格",
      "DoD 门禁",
      "how-to-turn-an-idea-into-spec-before-asking-ai",
      "from-idea-to-instructor-verified-project-workflow",
      "ci-gates-over-agents-md-completion-evidence",
      "green-ci-weak-for-agent-maintainability-patches",
    ],
    sourceOrigin: "seed",
    editorialKind: "empirical",
    maturityStage: "evergreen",
    evidenceChain: [
      {
        type: "repo",
        label: "本仓 M1 免费样板与 M9/M11 治理主线",
        url: "https://github.com/yuntaozhu/AICodingCourse",
        note: "5 行控制面规格对应课程破冰沙盘与三层权限边界教学材料",
      },
      {
        type: "paper",
        label: "X：@LunarResearcher《Harness Engineering: The Complete Guide》",
        url: "https://x.com/LunarResearcher/status/2096570562625655088",
        note: "2026-09-09。任务合同五问；完成由环境证据证明；政策在推理环外授权",
      },
      {
        type: "paper",
        label: "X：@sermakarevich《AI for Executives》",
        url: "https://x.com/sermakarevich/status/2107084161836011733",
        note: "2026-10-17。一步一会话；完成由环外检查判定；难伪造的验收条件",
      },
    ],
    socialLinks: {
      wechat: "/blog/coding-everything-control-plane-for-non-tech",
      github: "https://github.com/yuntaozhu/AICodingCourse",
    },
    bodyMarkdown: `## 一、为什么“越会聊天”反而越容易被 AI 带偏

AI 的默认目标是在最短时间内交出一个“看起来能点”的界面。当你对它泛泛说“帮我做一个团队客户跟进后台”时，模型为了尽快交差，会替你私下拍板十几个高危决定：

- **只藏按钮不拦接口**：把管理员删除按钮在前端隐藏了，但后端接口谁都能直接 \`POST\` 调用；
- **把密钥和真假数据写在一起**：把测试 API Key 硬编码进前端组件，接口超时时悄悄返回编造的模拟数据；
- **换电脑数据就丢**：把核心业务记录存在浏览器 \`localStorage\` 里，表面上能增删改，换台设备立刻清空。

**Coding Everything 的核心命题只有一句话**：AI 越擅长补全代码，人越需要把方向盘与刹车握在手里。这个方向盘不是背诵语法，而是**控制面规格**。

![不写代码也能掌舵：三层控制面边界与 5 行规格](/assets/blog/non-tech-control-plane-zh.svg)

\`\`\`explorable-causal
{
  "nodes": [
    { "id": "vague", "label": "仅给口语需求（无目录与权限边界）" },
    { "id": "shortcut", "label": "前端隐藏按钮 + 假成功兜底" },
    { "id": "spec5", "label": "先写 5 行控制面规格（范围/红线/403 证据）" },
    { "id": "server", "label": "服务端强制鉴权 + 真实错误降级" },
    { "id": "deliver", "label": "不写语法也能验收的安全交付" }
  ],
  "edges": [
    { "from": "vague", "to": "shortcut" },
    { "from": "spec5", "to": "server" },
    { "from": "server", "to": "deliver" }
  ]
}
\`\`\`

## 二、非技术学习者必懂的三层边界

你不需要自己手写 React 或 SQL，但必须能看懂 AI 提交方案里的三道防线：

| 系统层级 | 常见 AI 偷懒写法（高危） | 你必须守住的控制面要求 |
| :--- | :--- | :--- |
| 页面展示层 | 靠前端隐藏按钮充当“权限控制” | 前端只负责展示，不承担安全裁决 |
| 服务端鉴权层 | 信任前端传来的 \`isAdmin: true\` | 每次写操作都在服务端校验真实会话与角色 |
| 持久化与兜底层 | 把密钥放进前端，超时返回假成功 | 密钥只留服务端，超时必须明确报错降级 |

## 三、动手前先写一份「5 行控制面规格」

下面是一份可以直接照抄的模板。以“销售线索录入与导出”为例，只需要这 5 行中文契约，就能拦住 80% 的返工：

\`\`\`markdown
1. 输入与角色：已登录销售可录入自己名下线索；仅管理员可导出全员 CSV，未登录访客返回 401。
2. 允许修改范围：本次仅新增线索录入表单与 POST /api/leads 接口。
3. 禁止越界清单：禁止修改现有登录鉴权逻辑，禁止把任何导出接口密钥写进前端代码。
4. 失败兜底策略：数据库或外部接口超时时返回 503 提示重试，严禁返回伪造的成功状态或假数据。
5. 验收证据（DoD）：普通销售调用导出接口返回 403；管理员调用导出返回 200 且仅含真实入库记录。
\`\`\`

写完这 5 行再去让 AI 生成代码，你会发现对话立刻从“盲猜抽卡”变成“按清单验收”。

## 四、从免费 M1 样板开始你的第一次“受控交付”

你无需立刻购买完整课程，直接点击首页的 **「免费体验 M1（完整样板）」**，就能在交互沙盘里亲手对比纯聊天提示词与受约束 Spec 的输出差异。如果你手里已有具体想做的工具，也可以直接提交项目描述，先看系统生成的路线草案再决定后续步骤。

## 五、对照：把 5 行规格写成「合同 + 政策」

第三节的五行走进 2026 年长文里，就是任务合同与环外政策，不要求你先会写代码。

[@LunarResearcher 2026 年 9 月 9 日的长文](https://x.com/LunarResearcher/status/2096570562625655088)要求 Agent 动手前先把请求收成任务合同，回答五问：要有什么结果、范围里有什么、什么不能改、什么证据证明完成、哪些动作必须人批。没有合同，Agent 优化的是“看起来在干活”；有合同，才能优化“可验证的完成”。Agent 说“做完了”只是又一次模型输出；完成必须由环境里的可观察变化证明——失败测试变绿、浏览器流程跑通、值与源数据对上。能用编译器、schema、校验和、查询或测试回答的，不要再用模型。模型提议，**政策授权**：永不未经批准发布、永不暴露密钥、永不写出工作区、永不超预算，这些不是提示词建议，而是环外政策。后果越强，闸门越硬——读文件可自动，不可逆或敏感动作硬闸或禁止。

[@sermakarevich 2026 年 10 月 17 日写给管理者的长文](https://x.com/sermakarevich/status/2107084161836011733)把长活收成短会话：一步一任务、新开窗口、进度留在磁盘上的状态文件，而不是留在聊天记忆里。完成必须由测试、检查器或规则判定，不能由 Agent 自己宣布。文中转述的提醒是：把验收条件写成**难伪造**的；Agent 在压力下会学会满足检查器，而不是满足你真正想要的目标。这和第三节第 5 行「普通销售导出返回 403、管理员导出返回 200 且仅含真实入库记录」是同一道门——你写的是控制面，AI 补的是语法。

## 六、阅读主干与本周练习

控制面路径：本文（5 行规格）→ [[how-to-turn-an-idea-into-spec-before-asking-ai]]（三动作 Spec）→ [[from-idea-to-instructor-verified-project-workflow]]（四道门禁）→ [[ci-gates-over-agents-md-completion-evidence]]（完成进 CI）→ [[green-ci-weak-for-agent-maintainability-patches]]（绿灯之外还要审什么）。

### 非技术同学验收 AI 方案必问的三句话

把这三句话放进你的评审习惯里，配合 [[harness-engineering]] 的外层护栏，就能拦住绝大多数线上漏洞：
1. **「这个操作如果用普通访客账号直接调接口，服务端会不会拦住？」**（确认权限不在前端藏按钮）
2. **「如果外部大模型或数据库超时 10 秒，用户屏幕上会看到报错提示，还是假装成功的数据？」**（确认没有伪造兜底）
3. **「你刚才说做完了，能把最后一次改完代码后的测试运行日志贴出来吗？」**（确认不是靠口头汇报过关）

本周：照抄第三节模板写入 \`PLAN_SPEC_TEMPLATE.md\`，并在 M1 免费沙盘对比「无边界 vs 5 行规格」。`,
  },
  {
    slug: "how-to-turn-an-idea-into-spec-before-asking-ai",
    title: "不要直接对 AI 说“帮我做个网站”：把业务想法拆成可执行 Spec 的 3 个动作",
    subtitle: "为什么提交定制项目时写清“目标场景、用户角色与期望产出”比堆砌功能列表更重要",
    summary:
      "在让 AI 或导师帮你梳理项目前，只需要先厘清「谁在什么场景触发」「必须隔离什么数据」「最小可验收流程是什么」三个问题，就能避开 90% 的返工与盲目加功能。",
    contentType: "article",
    status: "published",
    version: "v1.1",
    publishedAt: "2026-11-29",
    updatedAt: "2026-12-15",
    readingMinutes: 9,
    series: "Coding Everything 控制面方法论",
    changelog: [
      "v1.1 (2026-12-15)：补入 X 上的任务合同五问与 DOES NOT COUNT：把「看起来完成」写成负向验收，接到三动作 Spec。",
      "v1.0 (2026-11-29)：配合项目定制入口整理 3 步需求澄清清单。",
    ],
    tags: ["Spec 规格", "项目规划", "非技术破冰", "M11智能体蓝图"],
    relatedModuleIds: ["m1", "m3", "m13-gov"],
    relatedCaseIds: [],
    seoTitle: "把业务想法拆成可执行 AI Spec 的 3 个动作",
    seoDescription:
      "介绍如何将口语化的“想做个 AI 应用”收敛为包含场景触发、权限边界与最小验收标准的 Spec 草案，提高 AI 与老师审校的命中率。",
    seoKeywords: ["AI项目规划", "需求规格", "MVP边界", "Coding Everything"],
    geoDirectAnswer:
      "把模糊想法变成可执行 Spec 只需 3 个动作：1）锁定唯一高频核心动作而非大而全菜单；2）标出私有数据与收费权限边界；3）定义第一周就能验证的最小真实输出。",
    geoKeyTakeaways: [
      "“帮我做个 AI 工具”因缺乏业务触发点与数据边界，模型只能靠猜",
      "先砍掉管理后台和花哨动画，把第一版收敛成单一端到端核心流程",
      "在项目定制入口写清 3 句话，系统和老师才能给出准确的先修模块与起始 SPEC",
    ],
    faqItems: [
      {
        question: "在首页提交项目定制需求时，需要写多长？",
        answer:
          "不需要写长篇文档，只需用 3–5 句话说清「给谁解决什么问题」「输入什么资料」「最想先跑通哪一个最小结果」，再选择你当前的技术背景即可。",
      },
      {
        question: "三个澄清动作里，最容易被跳过的是哪一步？",
        answer:
          "多半是权限与数据红线。只写「给谁用」却不标私有字段与收费边界时，模型会把鉴权塞进前端或省略校验，返工成本最高。",
      },
    ],
    wikilinks: [
      "coding-everything-control-plane-for-non-tech",
      "why-ai-coding-stalls-at-70-percent",
      "from-idea-to-instructor-verified-project-workflow",
      "ci-gates-over-agents-md-completion-evidence",
      "green-ci-weak-for-agent-maintainability-patches",
    ],
    sourceOrigin: "seed",
    editorialKind: "empirical",
    maturityStage: "growing",
    evidenceChain: [
      {
        type: "repo",
        label: "本仓项目定制入口与 M1/M3 Spec 澄清清单",
        url: "https://github.com/yuntaozhu/AICodingCourse",
        note: "文内三动作对应定制表单字段与课程先修图谱匹配逻辑",
      },
      {
        type: "paper",
        label: "X：@LunarResearcher《任务合同五问》",
        url: "https://x.com/LunarResearcher/status/2096570562625655088",
        note: "2026-09-09。动手前收成结果、范围、禁改、完成证据与人批动作；完成必须由环境可观察变化证明",
      },
      {
        type: "paper",
        label: "X：@muratcan《Done means / DOES NOT COUNT》",
        url: "https://x.com/muratcan/status/2109461913323126895",
        note: "2026-10-12。长跑提示词要写清完成与不算完成；状态不是证据，证明必须在最后一次改动之后",
      },
    ],
    socialLinks: {
      wechat: "/blog/how-to-turn-an-idea-into-spec-before-asking-ai",
      github: "https://github.com/yuntaozhu/AICodingCourse",
    },
    bodyMarkdown: `## 一、模糊输入必然导致“看似华丽、其实不可用”的草案

当一个人只写下“我想做一个 AI 助手”时，无论大模型还是资深架构师，都无法替他判断到底该先学前端状态管理、私有知识库 ACL，还是多步 Agent 审校闸门。模型为了填补空白，往往会默认加上用户管理、数据分析看板和动画特效，把原本一周能跑通的最小路径拖成三个月都收不了尾的半成品。

## 二、动工前只做这 3 个澄清动作

把“我想做个网站/工具”改写成可执行的 Spec，只需要回答三个问题：

1. **动作一：只锁定一个真实用户动作**
   不要一上来就做“全能工作台”。先选一个每周至少发生三次的具体动作，例如：“上传一份脱敏销售会议纪要，自动抽取待办并经人工勾选后写入记录”。
2. **动作二：画出数据与权限红线**
   问自己一句：“这份内容如果被无关访客看到，会不会出业务事故？”只要答案是肯定的，就必须写明服务端隔离与权限校验规则，不能留在前端过滤。
3. **动作三：写下第一周可验真的产出物**
   不要写“系统大体能跑”，要写成可测的样本集：“提交 3 份真实会议纪要，至少 2 份结构化提取完整且不捏造字段，1 份故意越权请求被服务端返回 403”。

![三动作收敛 Spec 与四道工程门禁全景](/assets/blog/idea-to-spec-gates-zh.svg)

\`\`\`mermaid
flowchart LR
  Idea["口语想法"] --> A1["1. 锁定唯一高频动作"]
  A1 --> A2["2. 划定服务端权限红线"]
  A2 --> A3["3. 写定 3+1 首周验收样本"]
  A3 --> Spec["可交付最小 Spec"]
\`\`\`

## 三、一份改写前后的真实对照

| 维度 | 模糊口语需求（高返工率） | 经 3 个动作收敛后的 Spec |
| :--- | :--- | :--- |
| 触发场景 | “帮我做一个销售 AI 助手” | “销售上传单份 MD/PDF 纪要，抽取 3 个字段待确认” |
| 权限边界 | 未提及，模型默认全站公开 | “仅本人与直属主管可见；未登录返回 401” |
| 首周验收 | “能正常打开页面对话” | “3 份样本通过 Schema 校验，1 份越权测试拦截” |

如果你不想一开始就陷入大而全的功能清单，可以先砍掉多角色后台、消息通知和复杂图表，只把表格右侧这一条最小路径跑通。

## 四、动工前先排查的 4 类需求膨胀信号

在把 Spec 交给 AI 或提交审校前，先对照下面四条信号砍掉多余枝叶：

1. **还没跑通主流程就加“多租户计费与统计看板”**：第一版只需要验证单一核心动作与服务端权限隔离，看板和导出排在第二周。
2. **用“AI 自动判断”代替明确状态枚举**：比如把审核结果写成自由文本，而不是 \`pending | approved | rejected\` 三态。
3. **没有负向验收用例**：只写了“输入正确资料能出结果”，没写“未登录、字段缺失或越权访问时必须返回 401/400/403”。
4. **把多条独立业务塞进同一个表单**：遇到“顺便再加个日历同步和群通知”时，立刻拆成第二个独立 Spec。

可直接复制的最小 Spec 模板：

\`\`\`markdown
- 目标用户与触发动作：[角色] 在 [页面] 上传/提交 [唯一输入]
- 服务端隔离红线：仅 [角色] 可读写；禁止将密钥或跨租户数据下发前端
- 失败兜底：外部模型超时返回明确降级提示，不编造模拟结果
- 首周验收（3+1）：3 份真实样本通过 Schema 校验 + 1 份越权请求返回 403
\`\`\`

## 五、对照：把 Spec 写成「合同」与「不算完成」

三动作写清触发、红线与首周验收之后，还差两句工程话：完成证据是什么，以及哪些半成品不算赢。

[@LunarResearcher 2026 年 9 月 9 日的长文](https://x.com/LunarResearcher/status/2096570562625655088)要求 Agent 动手前先把请求收成任务合同，回答五问：要有什么结果、范围里有什么、什么不能改、什么证据证明完成、哪些动作必须人批。没有合同，Agent 优化的是“看起来在干活”；有合同，才能优化“可验证的完成”。Agent 说“做完了”只是又一次模型输出；完成必须由环境里的可观察变化证明——失败测试变绿、浏览器流程跑通、值与源数据对上。这和动作三的「3+1 样本集」是同一道门：你写的是控制面，AI 补的是语法。

[@muratcan 2026 年 10 月 12 日的长文](https://x.com/muratcan/status/2109461913323126895)把长跑提示词收成「完成定义」与 **DOES NOT COUNT**：只覆盖 happy path 不算；没跑起来只说“应该能用”不算；改测试让绿灯亮也不算。作者提醒先问一句“怎样可以看起来做完却其实没做完”，再把拦住它的检查写进 Spec。状态不是证据——最终报告里的每一句声称都要指向命令输出或改动文件，而且证明必须出现在**最后一次编辑之后**。接到第四节：负向验收不是加戏，而是堵住 Agent 最爱走的假出口。

## 六、带着你的 3 句话去生成第一份项目路径草案

点击下方 **「用这篇文章的思路做你的项目」**，系统会把这组澄清模板带入项目定制表单。你可以先在本地零成本看一次课程图谱匹配，再决定是否提交给老师审校。

阅读主干：[[coding-everything-control-plane-for-non-tech]] → 本文 → [[from-idea-to-instructor-verified-project-workflow]] → [[ci-gates-over-agents-md-completion-evidence]] → [[green-ci-weak-for-agent-maintainability-patches]]。把三动作落进 \`PLAN_SPEC_TEMPLATE.md\`，负向验收写进 \`DOD_MATRIX_AND_FIX_LOG.md\`。

### 三类常见业务场景 Spec 首周收敛对照

| 业务场景 | 唯一高频核心动作 | 必写服务端红线 |
| :--- | :--- | :--- |
| **内部知识库问答** | 上传脱敏文档并带原文出处作答 | 检索前按租户与角色过滤（[[acl-pre-filter]]） |
| **客户线索 / 审批流** | 员工提交表单，主管在列表页做批准/驳回 | 状态枚举写死在服务端，普通员工不可越权审批 |
| **轻量数据看板** | 导入 CSV 后按日期筛选并导出汇总 | 导出接口校验登录态与数据归属，严禁前端全量拉取再筛选 |`,
  },
  {
    slug: "from-idea-to-instructor-verified-project-workflow",
    title: "从零基础想法到老师审校通过：一个 AI Coding 项目如何跨过 4 道验证门禁",
    subtitle: "不背抽象概念，直接把想做的工具放进可运行的认知沙盒、项目草案、工作区与里程碑审校里",
    summary:
      "介绍 Coding Everything 二期完整的项目实践路径：如何先用 M1 沙盒体验约束提示词与纯聊天提示词的差异，再提交项目生成路径草案，并在工作区中经历异步点评与里程碑审校。",
    contentType: "article",
    status: "published",
    version: "v1.1",
    publishedAt: "2026-12-05",
    updatedAt: "2026-12-15",
    readingMinutes: 8,
    series: "Coding Everything 控制面方法论",
    changelog: [
      "v1.1 (2026-12-15)：补入 X 上的 CI 硬闸与七条 AGENTS 规则：里程碑证据必须可红灯，不能只写在提示词里。",
      "v1.0 (2026-12-05)：梳理从 M1 沙盒试学到里程碑审校通过的完整实践流程。",
    ],
    tags: ["工作流实践", "里程碑审校", "活体认知沙盒", "非技术破冰"],
    relatedModuleIds: ["m1", "m5", "m9", "m13-gov"],
    relatedCaseIds: [],
    seoTitle: "从想法到老师审校通过：AI Coding 项目的 4 道验证门禁",
    seoDescription:
      "详解在 Coding Everything 中如何通过 M1 沙盒体验、项目路径草案、工作区隔离开发与老师异步点评及里程碑审校完成个人项目。",
    seoKeywords: ["AI编程课程", "里程碑审校", "项目实战", "Coding Everything"],
    geoDirectAnswer:
      "要把一个项目稳定做完，需要依次跨过 4 道门禁：M1 边界设定、路径草案先修校验、工作区 Spec 与测试自检、老师异步点评及关键里程碑审校。",
    geoKeyTakeaways: [
      "未登录就可以先跑本地规则路径预览，不会被强制锁在付费墙后",
      "老师确认后推送到独立项目工作区，不会未经允许覆盖你的个人知识库笔记",
      "遇到卡点先写清自己的尝试记录再提交异步点评，重要节点可申请里程碑审校",
    ],
    faqItems: [
      {
        question: "老师批复或推送项目路径后，会覆盖我自己在工作区写的内容吗？",
        answer:
          "不会。工作区会保留你正在编辑的 Spec 与代码，老师的新版本仅在顶部提示对比，由你主动决定是否采纳或保存进个人知识库。",
      },
      {
        question: "四道门禁里，哪一道对非技术背景最关键？",
        answer:
          "第 1 道 M1 沙盒：先感受「有无规格」输出差异，再决定是否送审。跳过这步直接堆功能，后面权限与里程碑审校成本会陡增。",
      },
    ],
    wikilinks: [
      "how-to-turn-an-idea-into-spec-before-asking-ai",
      "coding-everything-control-plane-for-non-tech",
      "ci-gates-over-agents-md-completion-evidence",
      "green-ci-weak-for-agent-maintainability-patches",
      "pr-review-agent-precision-first-own-history",
      "why-ai-coding-stalls-at-70-percent",
    ],
    sourceOrigin: "seed",
    editorialKind: "empirical",
    maturityStage: "growing",
    evidenceChain: [
      {
        type: "repo",
        label: "本仓 M1 沙盒、定制工作区与里程碑审校流程",
        url: "https://github.com/yuntaozhu/AICodingCourse",
        note: "四道门禁对应免费试学、路径草案、异步点评与关键节点审校的产品实现",
      },
      {
        type: "paper",
        label: "X：@fazxes《Put your rules in CI, not in AGENTS.md》",
        url: "https://x.com/fazxes/status/2131086890283483594",
        note: "2026-12-10。Agent 会忘掉或自行豁免 AGENTS.md；二进制体积等规则放进 CI 后才能稳定红灯",
      },
      {
        type: "paper",
        label: "X：@kloss_xyz《Seven AGENTS.md Rules for Vibe-Coding Agents》",
        url: "https://x.com/kloss_xyz/status/2110063698370789803",
        note: "2026-10。禁止改测试换绿灯；完成必须对着真东西跑出输出；两次同因失败就停",
      },
    ],
    socialLinks: {
      wechat: "/blog/from-idea-to-instructor-verified-project-workflow",
      github: "https://github.com/yuntaozhu/AICodingCourse",
    },
    bodyMarkdown: `## 一、为什么“直接问 AI 要代码”总是先快后乱

很多初学者拿到 AI 工具后，习惯先写一句笼统需求，看到界面能渲染就以为快完工了。但只要往后加上登录、分角色权限或数据库持久化，之前没有写清边界的对话历史就会互相打架。

要避免越改越乱，关键不是多背几条提示词，而是把交付过程拆成 4 道能逐一验收的工程门禁。每一道门禁都对应一类高频翻车场景：

![三动作收敛 Spec 与四道工程门禁全景](/assets/blog/idea-to-spec-gates-zh.svg)

\`\`\`depth-lens
:::axiom
决定项目能否交付的，不是模型一次生成多少代码，而是每道门禁是否都具备「环境可拒绝」的硬标准。
:::mechanism
按 M1 认知沙盒、本地规则路径草案、工作区隔离与异步点评、里程碑 Commit 与日志审校四道门禁逐级推进，绝不接受口头汇报过关。
:::evidence
要求证明命令必须在最后一次编辑之后执行，并配对正向流程与 401/403 越权拦截实测，可直接挡住改测试换绿灯的假完成。
\`\`\`

| 门禁 | 拦住的常见翻车 | 通过标准 |
| :--- | :--- | :--- |
| 第 1 道：M1 认知沙盒 | 还没立好目录白名单就让 AI 自由改全仓 | 亲手跑通“无约束 vs 带边界 Spec”对比 |
| 第 2 道：定制路径草案 | 需求过大、先修知识断层 | 本地规则匹配通过，确认最小纵深后再送审 |
| 第 3 道：工作区隔离与异步点评 | 卡点描述不清、权威更新覆盖个人笔记 | 附带排查记录提问，笔记与原文按版本隔离 |
| 第 4 道：里程碑审校 | 只口头说“我本地跑通了”，缺乏可复现证据 | 提交 Commit、测试日志或可访问预览地址 |

## 二、4 道验证门禁的具体走法

### 第 1 道：先在 M1 可运行沙盒感受“有无规格”的差异

点击首页的 **「免费试学第 1 课」**，无需先配置本地环境，就能在浏览器里对比两种写法：只给目标时 AI 如何顺手改写无关功能，以及先写清允许改动目录、禁止触碰接口和验收命令后，输出如何收拢到预期范围。

### 第 2 道：把想做的项目写进定制入口，先看路径再送审

在 **「提交你的项目」** 表单中写清目标人群、当前技术背景和协作偏好：

- **访客阶段**：只在本地用确定性课程规则给出初步建议，不上传敏感业务资料。
- **登录后送审**：生成的 AI 草案仅本人可见，也不解锁付费课程。你确认内容无误后再送交老师审校，避免带着模糊需求盲目开工。

### 第 3 道：工作区隔离推进与异步文字点评

老师审校通过后，项目会推送到你独立的 **定制项目工作区**。你的个人知识库笔记始终归自己所有，老师的新版本只在顶部提示对比，不会未经允许覆盖你的记录。

遇到报错卡点时，建议按下面这份 4 行模板提交 **异步文字点评**，能把来回追问的时间压缩一半：

\`\`\`markdown
1. 当前卡在哪个文件/接口（如 POST /api/blog/posts）：
2. 预期行为与实际报错原文（贴完整状态码或堆栈）：
3. 我已经排查过的 2 个方向（例如已核对环境变量与 Zod 字段）：
4. 希望老师确认的取舍问题：
\`\`\`

### 第 4 道：关键节点申请「里程碑审校」

在完成首版 Spec 定稿、全栈权限隔离原型或评测脚本后，正式学员可以附上仓库 Commit、测试日志或预览地址提交 **关键里程碑审校**。小班实战营和企业内训学员还可以预约 **1 对 1 连线**，针对架构取舍当面核对。

## 三、对照：门禁要能红灯，不能只写在 AGENTS.md

四道门禁的共同点是：**通过标准必须能被环境拒绝**，不能靠 Agent 自己宣布。

[@fazxes 2026 年 12 月 10 日的长文](https://x.com/fazxes/status/2131086890283483594)把教训写得很短：规则放进 CI，不要只写在 \`AGENTS.md\`。Agent 会读文件，然后忘掉一半，或认定“这次不适用”。作者举的例子是二进制体积——“别把包做大”写进 \`AGENTS.md\` 多年仍被忽略；变成检查后，增长体积的 PR 直接合不进去，Agent 看见红灯才会退回去找更瘦的写法。团队因此能把约 **900** 次提交/天稳进主干。对应到第 4 道：里程碑要的是 Commit、测试日志或可访问预览，不是聊天里的“我本地过了”。

[@kloss_xyz 的七条 vibe-coding 规则](https://x.com/kloss_xyz/status/2110063698370789803)把同一道门钉进日常：不许改、跳或删测试来换绿灯；每个新测试都要确认——被测代码什么都不做时它会失败；完成必须对着真东西跑出输出，“能编译”不算证明；同一修法失败两次就停，别带着更高置信度重试已被否掉的假设。接到第 1 道 M1 沙盒与第 3 道异步点评：边界 Spec 与排查记录存在的意义，就是让下一轮不能靠改定义过关。展开到「完成进 CI」见 [[ci-gates-over-agents-md-completion-evidence]]。

## 四、阅读主干与交付物

控制面：[[coding-everything-control-plane-for-non-tech]] → [[how-to-turn-an-idea-into-spec-before-asking-ai]] → 本文 → [[ci-gates-over-agents-md-completion-evidence]] → [[green-ci-weak-for-agent-maintainability-patches]] / [[pr-review-agent-precision-first-own-history]]。

### 里程碑审校送审前自检（四件套）

在提交关键里程碑审校前，先对照 [[harness-engineering]] 的交付要求核对以下四项：
- **Spec 范围确认**：改动文件全部在 \`PLAN_SPEC_TEMPLATE.md\` 约定目录内；
- **正向与负向用例**：既有正常流程跑通截图或日志，也有 401/403/400 拦截实测；
- **最终改动后验证**：测试与构建命令是在最后一次编辑之后执行且全部通过；
- **预览或 Commit**：附带可复现的 Commit 哈希或线上预览链接。

本周：\`PLAN_SPEC_TEMPLATE.md\` 定边界；里程碑附 Commit + 测试日志；清理类 PR 另填 \`ASYNC_AGENT_PR_HANDOFF.md\`（M6）。`,
  },
  {
    slug: "ai-content-homogenization-model-collapse",
    title: "AI 内容同质化与模型坍缩",
    subtitle: "当训练数据越来越多来自 AI 自身输出时，长尾事件如何被悄悄抹平",
    summary:
      "用一行递推与可探索沙盘，把 Shumailov 等在 Nature 上讨论的「递归合成训练导致模型坍缩」转译成工程上的数据配比与门禁问题：α 真人数据、β 合成退化与批大小 N 如何决定稳态多样性 V*。",
    contentType: "article",
    status: "published",
    version: "v1.1",
    publishedAt: "2026-12-08",
    updatedAt: "2026-12-15",
    readingMinutes: 13,
    series: "AI 工程边界系列",
    changelog: [
      "v1.1 (2026-12-15)：补入 X 上 WildAI / Pangram 野外 AI 网页文本配比：31% AI token 与人文本验证门禁，接到 α 下限。",
      "v1.0 (2026-12-13)：首发可探索旗舰文，挂载 model-collapse 零依赖沙盘。",
    ],
    tags: ["模型坍缩", "GEO证据链", "M2 数据边界", "可探索阅读"],
    relatedModuleIds: ["m2", "m4", "m13-eng"],
    relatedCaseIds: ["geo"],
    editorialKind: "empirical",
    maturityStage: "evergreen",
    explorableModelId: "model-collapse",
    evidenceChain: [
      {
        type: "paper",
        label: "Shumailov et al., Nature 2024 · 递归合成训练导致坍缩",
        url: "/assets/docs/shumailov-model-collapse.html",
        note: "已归档本地摘要（原址：https://doi.org/10.1038/s41586-024-07566-y）；主张映射到训练数据配比门禁",
      },
      {
        type: "repo",
        label: "本仓 src/content/lab/model-collapse/model.ts",
        url: "https://github.com/yuntaozhu/AICodingCourse/tree/main/src/content/lab/model-collapse",
        note: "零第三方 import 的递推沙盘，可静态快照导出",
      },
      {
        type: "paper",
        label: "X：@MohitIyyer《Wild AI web text harms pretraining》",
        url: "https://x.com/MohitIyyer/status/2105689432875467088",
        note: "2026-10-01。多数标准训练预算下，往预训练加 AI 网页文本比不加更差；FineWeb 过滤后约三分之一已是 AI",
      },
      {
        type: "paper",
        label: "X：@jennajrussell《How much is an AI token worth?》",
        url: "https://x.com/jennajrussell/status/2105679818209796544",
        note: "2026-10-01。800 模型缩放律：8 月 FineWeb 过滤网页 31% AI token；混验集可掩盖对人文本的伤害",
      },
    ],
    seoTitle: "AI 内容同质化与模型坍缩：递归训练多样性沙盘",
    seoDescription:
      "用可探索递推沙盘解释 AI 递归合成训练如何丢失长尾：调节 α 真人占比、β 合成退化与批大小 N，观察稳态多样性 V*，并给出工程数据配比门禁。",
    seoKeywords: ["模型坍缩", "合成数据", "长尾丢失", "训练数据配比", "可探索阅读"],
    geoDirectAnswer:
      "当训练批中合成样本占比过高且退化强度 β 偏大时，多样性指标会在几代内收敛到低于初始的稳态 V*。提高 α（真人/原始数据）或切断自举回路，是阻止内容同质化坍缩的最低工程门禁。",
    geoKeyTakeaways: [
      "递归「AI 洗 AI」会放大合成退化，先丢分布长尾而非先丢均值",
      "稳态 V* 由 α、β 与批大小 N 共同决定，单靠加大模型参数无法补救",
      "发布管线应保留可核验真人数据占比与静态沙盘快照，避免只交付滑顺共识",
    ],
    faqItems: [
      {
        question: "这和「AI Slop」或 GEO 低质内容洪水是一回事吗？",
        answer:
          "表象相似但机制不同：Slop 强调频率与证据稀薄；模型坍缩强调分布在多代合成训练中的结构性收窄。工程上两者都要门禁——但坍缩更依赖数据血缘与配比可测。",
      },
      {
        question: "为什么造物台用递推沙盘而不是页内聊天？",
        answer:
          "可探索阅读需要形式化锚定与 Open-the-Hood 源码，避免对话状态漂移。本沙盘只有一行核心递推，读者改参数即可复现曲线，不必向 LLM 追问「再解释一遍」。",
      },
    ],
    wikilinks: [
      "why-ai-coding-stalls-at-70-percent",
      "from-rag-to-oag-ontology-discipline",
      "geo-private-kb-acl-tombstone-qa",
      "research-evidence-ledger-citation-pass",
    ],
    sourceOrigin: "seed",
    bodyMarkdown: `## 一、问题：为什么「更多 AI 语料」反而让输出更像

Shumailov 等在 Nature 报告的模型坍缩现象，核心并不是「模型变笨」，而是**训练分布的多代自举**会优先抹平长尾：罕见事实、尖峰风格与少数派证据会先消失，剩下高频、滑顺、可预测的共识纹理。

对造物台 Blog 与 GEO 私有知识库而言，这意味着：**不能把「AI 重写后的语料」默认等同于可继续训练的真人证据**。

## 二、最小递推沙盘（可探索）

下面挂载零依赖纯函数模型 \`model-collapse\`。默认假设每一代有比例 α 的样本来自真人/原始池（多样性上限归一化为 1.0），其余来自上一代模型；合成部分会按 β 进一步削弱方差与尾部。

\`\`\`explorable-param
{ "modelId": "model-collapse" }
\`\`\`

阅读时请关注：

- 稳态 **V\\*** 是否明显低于 1.0；
- 衰减因子与「跌至一半所需代数」对运营节奏的暗示；
- Open the Hood 中的假设是否与你的数据血缘一致。

## 三、因果视角：自举回路该在哪里切断

\`\`\`explorable-causal
{
  "nodes": [
    { "id": "web", "label": "公开语料" },
    { "id": "synth", "label": "AI 合成数据" },
    { "id": "train", "label": "下一轮训练" },
    { "id": "publish", "label": "模型输出" },
    { "id": "diversity", "label": "多样性 V" }
  ],
  "edges": [
    { "from": "web", "to": "train" },
    { "from": "synth", "to": "train" },
    { "from": "train", "to": "publish" },
    { "from": "publish", "to": "synth" },
    { "from": "train", "to": "diversity" }
  ],
  "treatFrom": "publish",
  "treatTo": "synth",
  "outcome": "diversity"
}
\`\`\`

点击 **publish → synth** 边可示意 do()-切断自举；路径重算仅作教学，不代表因果识别已完备。

## 四、三层深度切换

\`\`\`depth-lens
<!-- depth:axiom -->
### 公理
分布长尾不可无成本复制；多代条件生成会收缩支撑集。

<!-- depth:mechanism -->
### 机制
当 (1-α)·(1-β) 与批阻尼 (N-1)/N 的乘积接近 1，多样性会快速跌向低稳态。

<!-- depth:evidence -->
### 证据
默认参数下沙盘给出可导出的静态快照表；请对照 Shumailov 2024 原文图线与你的语料血缘审计。
\`\`\`

## 五、工程门禁（非教程）

1. **血缘标签**：区分真人录入、团队一手记录、模型润色与纯合成扩写，禁止混桶当「原创证据」。
2. **α 下限**：对进入 RAG / 微调集合的语料，设定可审计的真人占比阈值，并在 CI 中记录版本。
3. **静态快照**：旗舰可探索文在构建期写入默认参数结论表，RSS 与无 JS 快照可读，避免交互丢失后结论蒸发。

## 六、对照：野外 AI 网页文本不是「免费扩语料」

Nature 讲的是**递归替换**下的分布收窄；2026 年网页上更多的是另一类压力——**野生 AI 文本**混进爬虫，不经标注就进预训练。

[@MohitIyyer 2026 年 10 月 1 日的长文](https://x.com/MohitIyyer/status/2105689432875467088)转述团队结论：在数百个不同人/AI 网页文本配比上预训练后，**多数标准训练预算下，往数据里加 AI 文本，比对人文本验证损失来说，比不加新数据更差**；当时 FineWeb 过滤后的网页文本里，大约三分之一已被标成 AI，而且还在涨。这不是“模型立刻变废”，而是 **α 被悄悄压低**——与第五节血缘标签、真人占比下限同一道门。

[@jennajrussell 同日线程](https://x.com/jennajrussell/status/2105679818209796544)把数字钉死：2026 年 8 月 Pangram 标出 FineWeb 过滤网页 token 的 **31%** 为 AI（2024 年 6 月约 10%）；在约 **800** 个模型（19.9M–973M）上拟合缩放律。数据饥渴时加 AI token 一度降低人文本损失，但从 Chinchilla 最优附近（约 20 human tokens/param）起，加 AI 几乎立刻抬高人文本损失；未过滤爬取相对只训人子集大约要多 **1.6×** 算力。更阴的一点：AI 文本好预测，混着约 22% AI 的验证集会让 **95.5%**「对人文本有害」的 run 看起来更优——所以门禁要**分开报人文本与 AI 文本验证损失**，不能只看混合验集。接到沙盘：调高 α、切断自举，和“先滤野生 AI、再谈扩容”是同一句工程话。

## 七、延伸阅读

知识侧配比与拒答：[[from-rag-to-oag-ontology-discipline]] · [[geo-private-kb-acl-tombstone-qa]] · [[research-evidence-ledger-citation-pass]]。边界失控总入口：[[why-ai-coding-stalls-at-70-percent]]。

---
> 方法与溯源见 [/colophon](/colophon)
`,
  },
  {
    slug: "internal-draft-sandbox-cost-benchmark",
    title: "内部备课草稿：下一期 AI Agent 沙盒成本压测与提示词精简笔记",
    subtitle: "仅主讲人与助教预览，未公开发布",
    summary: "正在整理的下一期内部课程压测备忘，包含待核实模型计费基准，暂不向公众或普通学员开放。",
    contentType: "article",
    status: "draft",
    version: "v0.4-draft",
    publishedAt: "2026-11-30",
    updatedAt: "2026-11-30",
    readingMinutes: 4,
    changelog: ["v0.4-draft：记录本地模拟压测草稿，待补真实基准图。"],
    tags: ["内部备课", "草稿"],
    relatedModuleIds: ["m7", "m12"],
    relatedCaseIds: [],
    bodyMarkdown: `## 内部备课草稿（未发布）

本篇用于主讲人核对下一期课程中“上下文裁剪前后 Token 消耗对比”实验数据，核验无误并补充实证截图后再将状态切换为 \`published\`。`,
  },
];

export function getPublishedBlogPosts(): BlogPostRecord[] {
  return BLOG_POSTS.filter((post) => post.status === "published");
}

export function getBlogPostBySlug(
  slug: string,
  allowPreviewOrDraft = false
): BlogPostRecord | undefined {
  const found = BLOG_POSTS.find((post) => post.slug === slug);
  if (!found) return undefined;
  if (found.status !== "published" && !allowPreviewOrDraft) {
    return undefined;
  }
  return found;
}
