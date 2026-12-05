export type BlogContentType = "article" | "video" | "qa";
export type BlogPostStatus = "published" | "preview" | "draft";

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
  displayName: "主讲人 · 朱老师（yuntaozhu）",
  roleTitle: "AI Coding 工程方法主讲人与实战营导师",
  tagline: "Coding Everything：用规格边界、类型门禁与可验证思维驾驭 AI，留下能带走的个人知识与项目资产。",
  bioPlaceholderNote:
    "10 年以上一线全栈架构、复杂工程系统与 AI 工具链落地经验；长期带队推进 KeyMaster、AI Squash Coach（Case 07 计算机视觉物理门禁）、GEO 企业私有知识库与 HiMCM 工程化建模等真实项目，专注于把「靠聊天碰运气」收敛为「人通过代码控制面驾驭 AI」的确定性工程方法。",
  teachingPillars: [
    {
      title: "先定边界，再写代码",
      detail: "拒绝无约束盲目对话，先写规格蓝图（Spec）、数据结构与禁止越界清单。",
    },
    {
      title: "用确定性验证替代“看起来像对的”",
      detail: "通过静态审计、物理校验与评测集验证 AI 输出，再由人做最终判断。",
    },
    {
      title: "把学习整理成自己的本地知识库",
      detail: "读文章、做沙盘、踩坑复盘都保存为可检索、可导出的 Markdown 资产。",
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
      handle: "沙盘实录与 Case 07 工程解析",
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
    {
      id: "github",
      label: "GitHub 课程规范库",
      handle: "yuntaozhu/AICodingCourse",
      statusLabel: "开源仓库",
      href: "https://github.com/yuntaozhu/AICodingCourse",
    },
  ],
};

export const BLOG_POSTS: BlogPostRecord[] = [
  {
    slug: "why-ai-coding-stalls-at-70-percent",
    title: "为什么大多数 AI Coding 项目在第 70% 失控？从聊天编程转向边界与门禁工程",
    subtitle: "写给卡在“原型很快、越改越乱”的开发者与创变者",
    summary:
      "AI 生成前 30% 原型只需要十分钟，但如果没有目录白名单、Done Definition 和版本锚点，70% 之后的每次修改都会静默破坏已有功能。本文列出 3 条可直接落地的收敛规则。",
    contentType: "article",
    status: "published",
    version: "v1.2",
    publishedAt: "2026-11-18",
    updatedAt: "2026-11-29",
    readingMinutes: 6,
    series: "AI Coding 工程边界系列",
    changelog: [
      "v1.2 (2026-11-29)：补充「个人知识库与团队规范分层」章节，强调先写自己的理解再对比原文更新。",
      "v1.1 (2026-11-22)：新增 Plan → Spec → Diff 三步实操清单与 Case 07 坐标检验对照。",
      "v1.0 (2026-11-18)：首版发布，梳理 70% 失控拐点的三大根因。",
    ],
    tags: ["M1 工程心智", "Plan模式", "防失控边界", "DoD门禁"],
    relatedModuleIds: ["m1", "m4", "m5"],
    relatedCaseIds: ["ai-squash-coach", "keymaster"],
    seoTitle: "为什么 AI Coding 总在 70% 失控？Plan 边界与 DoD 门禁实战",
    seoDescription:
      "解析 AI Coding 项目 70% 失控的三大工程根因，提供目录白名单、Done Definition 确定性门禁与双层知识库整理方法，避免越改越乱。",
    seoKeywords: ["AI Coding", "Plan模式", "DoD门禁", "防失控边界", "Spec编程"],
    geoDirectAnswer:
      "AI Coding 在 70% 阶段失控并非模型变笨，而是缺少目录改动白名单、确定性完成定义（DoD）与跨轮次知识锚点；通过「Plan 定边界 + 确定性检查红绿灯 + 个人知识库版本锚点」即可收敛。",
    geoKeyTakeaways: [
      "每次任务先用 5 行明确「目标、允许目录、禁止修改模块」，收回无限制改仓权限",
      "用 tsc / 单元测试 / 静态审计替代肉眼抽查，红灯不过禁止进入下一轮",
      "区分只读老师原文与个人笔记区，保留来源版本锚点避免复盘被覆盖",
    ],
    faqItems: [
      {
        question: "为什么前 30% 原型很快，70% 之后却修一个 bug 崩两个功能？",
        answer:
          "因为对话流没有固化允许修改的文件范围和完成定义，AI 默认会顺手重写上下文之外的逻辑，且长对话污染了注意力。",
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
    ],
    sourceOrigin: "seed",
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
    bodyMarkdown: `## 一、为什么“越聊越乱”是必然现象？

很多同学刚开始用 AI Coding 工具时，前两天推进极快：二十分钟就能搭出一个看起来能点的原型。但项目到了第 70%，往往会出现诡异的循环——你让 AI 修复表单验证，它顺手重写了列表样式；你让它加上权限校验，它把原本正常的跳转删掉了。

这不是模型“突然变笨”，而是你把**软件工程里本该固化的边界**全留在了易变的聊天窗口里：
- **没有范围边界**：AI 默认拥有改写整个仓库的自由，为了“帮你省事”会顺带修改不相关的文件；
- **没有完成定义（DoD）**：只看“界面能渲染”就结束一轮对话，把隐藏的空值、越权和类型错误留到后面爆发；
- **没有跨轮次复盘记录**：踩过的坑没有写进个人知识库或项目规则，下一次换个新会话继续踩同一个坑。

## 二、三步把聊天编程收敛成确定性工程

在课程 **M1 规格蓝图** 与 **M4 Rules 门禁** 中，我们把每次需求拆成三个硬动作：

1. **先写边界再让 AI 动手**：用 5 行文字明确「本次目标」「允许改动的目录」「禁止修改的模块」。
2. **用确定性检查替代肉眼抽查**：每次改动后必须执行类型检查、单元测试或静态审计，红灯不过绝不合并。
3. **把每次报错和修正整理成自己的规则**：不要依赖“记住这个提示词”，而是把经过验证的判断写进「我的知识库」，形成可复用的检查单。

## 三、个人笔记 vs 课程规范：如何避免越学越乱？

很多学习者会把网上看到的几十条 Prompt 全部复制进本地文档，最后既看不完也找不到。建议采用本工作台的**双层记录法**：
- **老师课程库与文章原文**：保留为只读来源快照与版本号；
- **你自己的理解、提问与踩坑复盘**：写在「我的知识库」个人笔记区，并挂上来源版本锚点。当原文更新时，系统只会提醒你对比差异，绝不会覆盖你亲手写下的复盘。

---

### 下一步可验证练习
点击右侧或下方「一键保存到我的知识库」，然后前往 **M1 Plan → Agent 沙盘** 亲自体验一次带禁止路径约束的规格编写。`,
  },
  {
    slug: "case-07-ai-squash-coach-deterministic-gates",
    title: "Case 07 视频实录：用 AI Coding 自建壁球 AI 教练，为什么必须加确定性物理门禁？",
    subtitle: "从视频追踪 ID 对调翻车，到像素/米制单应性标定与课程 M8/M12 分支映射",
    summary:
      "AI 视觉模型在选手交叉瞬间会把 Player 1 和 Player 2 编号静默对调，直接算出来的跑动距离完全失真。本视频与长文记录我们如何借助 AI Coding 把“看起来很酷的 Demo”改造成可验证的专业训练辅助系统。",
    contentType: "video",
    status: "published",
    version: "v1.1",
    publishedAt: "2026-11-24",
    updatedAt: "2026-11-29",
    readingMinutes: 8,
    series: "领域 AI 实战实录",
    coverImageUrl: "/assets/aistudio/image_c6791953.png",
    changelog: [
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
      "运动视觉 AI 教练若直接输出原始预测会因交叉换位 Track ID 对调和透视畸变而失真；必须加上「球场单应性米制标定 + 跨帧状态锁 + 物理极值熔断（>12 m/s 退回审核）」四道确定性门禁。",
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
    bodyMarkdown: `## 一、真实训练难题：好看的视频框 ≠ 可信的训练结论

做个人运动 AI 教练时，最容易踩的坑是“先调通视觉模型、直接出酷炫表格”。但在壁球实战视频中，两位选手经常在 T 区快速交叉换位：

- **故障 1（Track ID 对调）**：交叉瞬间，原本是黑色球衣的 \`Player ID: 1\` 下一帧静默变成了白色球衣选手，整局跑动距离与 T 区占优统计彻底写反。
- **故障 2（透视畸变伪精度）**：近景移动 100 像素与远端底线移动 100 像素对应的物理距离完全不同，直接汇报 \`752.42 像素/秒\` 对教练毫无战术意义。

## 二、把领域论文与工程门禁写进 AI Coding 流程

结合随附论文 *Quantifying Motion and T-Dominance* 与课程 **M8 状态机 / M12 领域校验**，我们在用 AI Coding 实现该项目时设立了四道确定性门禁：

1. **球场 Homography 标定适配器（Strategy / Adapter）**：强制先按标准壁球场（\`9.75m × 6.40m\`）四个锚点完成标定，将所有脚踝关键点映射到真实二维米制平面。
2. **跨帧轨迹状态锁定与交叉告警（State Machine）**：检测包围盒重叠（IoU > 0.35）时触发外观/连续性校验，禁止静默交换 ID。
3. **物理极值熔断门禁**：壁球选手瞬时动态速度若算出现 \`> 12 m/s\` 的物理不可能峰值，自动标记异常帧并退回审核，而不是照常写进战报。
4. **结构化 SQLite + Markdown 教练摘要双输出**：底层帧级关键点留在数据库供回放审计，给球员和教练看的是带置信说明的 T 区控制分析。

## 三、如何结合本课程一步步做出你自己的“领域 AI 教练”？

不论你想做网球发球分析、健身深蹲姿态矫正，还是英语口语纠音教练，都可以直接套用本分支路线：
- **M1 / M3**：先定义哪些数据绝对禁止幻觉编造（例如不能编造未标定帧的距离）；
- **M8**：写多帧连续状态机与异常数据断点续传；
- **M12**：建立你自己的领域知识库（场地规则、发力动作解剖要点、伤病避坑边界），让 AI 教练每次点评都有真实依据。`,
  },
  {
    slug: "geo-private-kb-acl-tombstone-qa",
    title: "专题答疑：企业私有知识库与 GEO 检索中，ACL 预过滤与 Tombstone 为什么不能省？",
    subtitle: "整理自上周实战营高频提问：为什么“搜出来再由 AI 过滤权限”会出安全事故",
    summary:
      "不少同学在实现问答系统时习惯先做向量召回 Top-10，再在 Prompt 里告诉模型“如果用户没权限就别回答”。本文用 3 个直白问答解释为什么必须把 ACL 放进检索前过滤（Pre-filter），以及如何淘汰过期文档。",
    contentType: "qa",
    status: "published",
    version: "v1.0",
    publishedAt: "2026-11-27",
    updatedAt: "2026-11-27",
    readingMinutes: 5,
    series: "企业知识库与 GEO 工程",
    changelog: ["v1.0 (2026-11-27)：整理 M11/M12 实战营 3 个典型设计问答。"],
    tags: ["专题答疑", "ACL权限过滤", "Tombstone", "M12运行时KB"],
    relatedModuleIds: ["m11", "m12", "m13-gov"],
    relatedCaseIds: ["geo", "enterprise-kb"],
    seoTitle: "GEO 与企业私有知识库答疑：为什么 ACL 预过滤与 Tombstone 不能省",
    seoDescription:
      "解答企业私有 RAG 与 GEO 检索架构两大高频问题：先向量召回再用 Prompt 滤权的安全隐患，以及基于 Tombstone 状态淘汰过期知识分块。",
    seoKeywords: ["ACL预过滤", "Tombstone", "企业知识库", "GEO检索", "RAG安全"],
    geoDirectAnswer:
      "企业知识库检索严禁“先召回 Top-K 再让 Prompt 隐藏无权内容”，必须在相似度检索前执行租户/角色 WHERE 条件（ACL Pre-filter），并通过 version + status（tombstoned）生命周期淘汰过期片段。",
    geoKeyTakeaways: [
      "先搜后滤存在上下文注入泄露风险，且无权切片会挤占 Top-K 有权结果",
      "ACL Pre-filter 在向量/全文查询前硬过滤 tenantId、role 与已解锁模块",
      "Tombstone 状态标记配合个人知识库版本对比提醒，兼顾旧笔记保护与权威更新",
    ],
    faqItems: [
      {
        question: "向量搜索之后再用 Prompt 提醒模型隐藏无权内容，不行吗？",
        answer:
          "不行。敏感片段一旦进入模型上下文就可能被多轮追问套出，且无权文档会占满 Top-K 位置导致有权限文档召回失败，必须使用检索前 ACL Pre-filter。",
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
    ],
    sourceOrigin: "seed",
    socialLinks: {
      jike: "/blog?type=qa",
      wechat: "/blog/geo-private-kb-acl-tombstone-qa",
      github: "https://github.com/yuntaozhu/AICodingCourse",
    },
    bodyMarkdown: `## Q1：向量搜索之后再用 Prompt 提醒模型隐藏无权内容，不行吗？

**不行，这是最危险的伪安全设计。**
一旦敏感片段进入了模型上下文窗口，攻击者或普通用户通过多轮追问、换一种总结方式，就有很高概率让模型“顺口复述”出不该看到的信息。同时，本该命中第 11 名的有权限文档还会因为前 10 个位置被无权限切片占满而召回失败。

**正确做法（M12 Lab 18）**：在执行向量相似度或全文检索查询**之前**，先用当前用户所属租户、角色和已解锁模块作为硬性 \`WHERE\` 过滤条件（ACL Pre-filter）。

## Q2：旧文档删掉后向量库里还有残留怎么处理？

很多系统只更新了关系型数据库里的文档，却忘了清理向量分块，导致 AI 助教继续引用半年前废弃的价格政策或错误 API。
在 **Tombstone 生命周期机制** 下：
1. 每份知识条目带显式 \`version\` 与 \`status\`（\`active\` / \`deprecated\` / \`tombstoned\`）；
2. 检索过滤层默认剔除 \`tombstoned\` 条目；
3. 被用户保存进「我的知识库」的笔记保留旧版本只读快照，同时对比最新版本号弹出温和更新提示，既不泄露旧系统废稿，也不破坏学生个人笔记。

## Q3：普通读者和学习者怎样自己测试这一套流程？

无需自己搭建向量集群，直接进入工作台的 **M12 单元与 Lab 18 ACL Pre-filter 沙盘**，用不同角色账号切换测试同一问题，就能亲眼看到“检索前过滤 + 真实引用溯源”的工作过程。`,
  },
  {
    slug: "coding-everything-control-plane-for-non-tech",
    title: "不会写代码也能通过 AI Coding 驾驭 AI？先学会写「5 行控制面规格」",
    subtitle: "给产品、运营与业务创始人：代码语法可以交给 AI，但边界、权限与验收标准必须握在自己手里",
    summary:
      "AI Coding 降低了每人使用工程方法的语法门槛。非技术背景学习者不需要背诵底层语法，真正决定项目成败的是能否用 Spec 划定范围、识破前端暴露密钥等三层越界风险，并建立确定性验收标准。",
    contentType: "article",
    status: "published",
    version: "v1.0",
    publishedAt: "2026-11-28",
    updatedAt: "2026-11-28",
    readingMinutes: 6,
    series: "Coding Everything 控制面方法论",
    changelog: ["v1.0 (2026-11-28)：提炼 M1 免费体验与 M9/M11 治理主线核心破冰指南。"],
    tags: ["Coding Everything", "非技术破冰", "控制面思维", "M1入门"],
    relatedModuleIds: ["m1", "m9", "m11"],
    relatedCaseIds: ["keymaster"],
    seoTitle: "不会写代码如何通过 AI Coding 驾驭 AI？5 行控制面规格入门",
    seoDescription:
      "梳理非技术背景学员如何通过 Spec 规格、前后端三层权限边界与确定性验证清单驾驭 AI，避免只会聊天试错而无法交付。",
    seoKeywords: ["Coding Everything", "非技术AI编程", "Spec规格", "驾驭AI", "M1"],
    geoDirectAnswer:
      "驾驭 AI 靠的不是背诵编程语言语法，而是掌握「控制面工程思维」：在 AI 动工前写出 In/Out of Scope 边界、明确哪些数据必须留在服务端、并规定只有跑通真实校验用例才算完成。",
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
    wikilinks: ["why-ai-coding-stalls-at-70-percent", "Spec 规格", "DoD 门禁"],
    sourceOrigin: "seed",
    socialLinks: {
      wechat: "/blog/coding-everything-control-plane-for-non-tech",
      github: "https://github.com/yuntaozhu/AICodingCourse",
    },
    bodyMarkdown: `## 一、为什么“越会聊天”反而越容易被 AI 带偏？

AI 的默认目标是在最短时间内给你一个“看起来能运行”的结果。当你用自然语言泛泛说“帮我做一个团队知识库网站”时，AI 会同时替你假设十几个关键决定——包括把管理员开关直接写在前端按钮里、甚至省略登录权限校验。

**Coding Everything 的核心命题只有一句话**：AI 越强大，越需要用代码的确定性结构（边界、类型契约、门禁与评测）作为方向盘与刹车。

## 二、非技术学习者先掌握的 5 行控制面规格

在让 AI 写任何一行实现前，先用这 5 行问题把它框住：
1. **输入与角色（Who & Input）**：谁能发起操作？未登录访客与已登录学员分别能看到什么？
2. **允许修改范围（In Scope）**：本次只改哪 1 个流程或页面？
3. **禁止越界清单（Out of Scope）**：明确禁止改动登录鉴权、付费状态或把任何密钥写进前端。
4. **失败兜底（Fallback）**：外部模型或接口超时时，是明确提示降级还是编造假数据？（必须选前者）
5. **验收证据（DoD）**：必须看到哪一项测试或接口返回状态码才算通过？

## 三、从免费 M1 样板开始你的第一次“受控交付”

你无需立刻购买完整课程，直接点击上方或首页的 **「免费体验 M1（完整样板）」**，就能在交互沙盘里亲手对比纯聊天提示词与受约束 Spec 的输出差异；如果你手里已有具体想做的工具，也可以点击下方直接提交项目描述，让系统先出草案并由老师帮你审校路线。`,
  },
  {
    slug: "how-to-turn-an-idea-into-spec-before-asking-ai",
    title: "不要直接对 AI 说“帮我做个网站”：把业务想法拆成可执行 Spec 的 3 个动作",
    subtitle: "为什么提交定制项目时写清“目标场景、用户角色与期望产出”比堆砌功能列表更重要",
    summary:
      "在让 AI 或导师帮你梳理项目前，只需要先厘清「谁在什么场景触发」「必须隔离什么数据」「最小可验收流程是什么」三个问题，就能避开 90% 的返工与盲目加功能。",
    contentType: "article",
    status: "published",
    version: "v1.0",
    publishedAt: "2026-11-29",
    updatedAt: "2026-11-29",
    readingMinutes: 5,
    series: "Coding Everything 控制面方法论",
    changelog: ["v1.0 (2026-11-29)：配合项目定制入口整理 3 步需求澄清清单。"],
    tags: ["Spec 规格", "项目规划", "非技术破冰", "M11智能体蓝图"],
    relatedModuleIds: ["m1", "m3", "m13-gov"],
    relatedCaseIds: ["keymaster", "geo"],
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
    ],
    wikilinks: ["coding-everything-control-plane-for-non-tech", "why-ai-coding-stalls-at-70-percent"],
    sourceOrigin: "seed",
    socialLinks: {
      wechat: "/blog/how-to-turn-an-idea-into-spec-before-asking-ai",
      github: "https://github.com/yuntaozhu/AICodingCourse",
    },
    bodyMarkdown: `## 一、模糊输入必然导致“看似华丽、其实不可用”的草案

当一个人只写下“我想做一个 AI 助手”时，无论大模型还是资深架构师，都无法诚实地替他判断到底该学前端状态管理、私有知识库 ACL，还是多步 Agent 审校闸门。

## 二、动工前只做这 3 个澄清动作

1. **动作一：只锁定一个真实用户动作**——例如“上传一份脱敏销售会议纪要，自动抽取待办并人工勾选确认后再写入记录”，而不是同时要做日历、CRM 和群机器人。
2. **动作二：画出数据与权限红线**——问自己一句：“这份内容如果被别人看到会有风险吗？”只要答案是肯定的，就必须归入 M9/M12 服务端隔离与 ACL 过滤范围。
3. **动作三：写下第一周可验真的产出物**——不是“系统大体能跑”，而是“提交 3 份样本，至少 2 份能结构化输出且不捏造字段，1 份故意越权被服务端拦截”。

## 三、带着你的 3 句话去生成第一份项目路径草案

点击下方 **「用这篇文章的思路做你的项目」**，我们会把这组清单模板自动带入项目定制表单，你可以在本地零成本先看一次课程图谱匹配，再决定是否提交给老师审校推送。`,
  },
  {
    slug: "from-idea-to-instructor-verified-project-workflow",
    title: "从零基础想法到老师审校通过：一个 AI Coding 项目如何跨过 4 道验证门禁",
    subtitle: "不背抽象概念，直接把想做的工具放进可运行的认知沙盒、项目草案、工作区与里程碑审校里",
    summary:
      "介绍 Coding Everything 二期完整的项目实践路径：如何先用 M1 沙盒体验约束提示词与纯聊天提示词的差异，再提交项目生成路径草案，并在工作区中经历异步点评与里程碑审校。",
    contentType: "article",
    status: "published",
    version: "v1.0",
    publishedAt: "2026-12-05",
    updatedAt: "2026-12-05",
    readingMinutes: 6,
    series: "Coding Everything 控制面方法论",
    changelog: ["v1.0 (2026-12-05)：梳理从 M1 沙盒试学到里程碑审校通过的完整实践流程。"],
    tags: ["工作流实践", "里程碑审校", "活体认知沙盒", "非技术破冰"],
    relatedModuleIds: ["m1", "m5", "m9", "m13-gov"],
    relatedCaseIds: ["keymaster", "geo"],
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
    ],
    wikilinks: ["how-to-turn-an-idea-into-spec-before-asking-ai", "coding-everything-control-plane-for-non-tech"],
    sourceOrigin: "seed",
    socialLinks: {
      wechat: "/blog/from-idea-to-instructor-verified-project-workflow",
      github: "https://github.com/yuntaozhu/AICodingCourse",
    },
    bodyMarkdown: `## 一、为什么“直接问 AI 要代码”总是先快后乱

很多初学者拿到 AI 工具后，习惯先写一句笼统需求，看到界面跑起来就以为快完工了。一旦要加登录、分角色权限或连接数据库，之前没有写清边界的对话历史就会互相冲突。

要避免越改越乱，关键不是多背几条提示词，而是把工作拆成 4 道能逐一验收的门禁。

## 二、4 道验证门禁怎么走

### 第 1 道：先在 M1 可运行沙盒感受“有无规格”的差异

点击首页的 **「免费试学第 1 课」**，你不需要先配置本地环境，就能在浏览器里对比两种写法：只给目标时 AI 如何随意改写已有功能，以及先写清允许改动目录、禁止触碰接口和验收命令后，输出如何稳定下来。

### 第 2 道：把想做的项目写进定制入口，先看路径再决定送审

在 **「提交你的项目」** 表单中写清想做给谁用、当前技术背景和协作偏好：

- **访客阶段**：只在本地用确定性课程规则给出初步建议，不上传敏感业务资料。
- **登录后送审**：生成的 AI 草案仅本人可见，也不解锁付费课程。你确认内容无误后再送交老师审校，避免带着模糊需求盲目开工。

### 第 3 道：工作区隔离推进与异步文字点评

老师审校通过后，项目会推送到你独立的 **定制项目工作区**。你的个人知识库笔记始终归自己所有；遇到报错卡点时，写清问题背景和自己已经排查过的思路，即可提交一轮 **异步文字点评**。

### 第 4 道：关键节点申请「里程碑审校」

在完成首版 Spec 定稿、全栈权限隔离原型或评测脚本后，正式学员可以附上仓库 Commit、测试日志或预览地址提交 **关键里程碑审校**。小班实战营和企业内训学员还可以预约 **1 对 1 连线**，针对架构取舍当面核对。`,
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
