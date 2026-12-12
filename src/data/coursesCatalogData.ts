// AUTO-GENERATED FILE — DO NOT EDIT DIRECTLY.
// Edit content/courses/**/*.md and run `npm run build:courses`.

export type SecondBrainCategoryId =
  | "core"
  | "logic"
  | "senses"
  | "body"
  | "hands"
  | "will";

export type CourseMaturity = "live" | "partial" | "planned";
export type AudienceSegment = "youth-stem" | "expert-creator" | "pro-team";

export type CategoryAccentColor =
  | "sky"
  | "indigo"
  | "amber"
  | "emerald"
  | "cyan"
  | "slate";

export interface SecondBrainCategory {
  id: SecondBrainCategoryId;
  code: string;
  name: string;
  englishName: string;
  accent: CategoryAccentColor;
  organRole: string;
  coreQuestion: string;
  theoryAnchor?: string;
  upstream?: string;
  downstream?: string;
  loopRole?: string;
}

export interface CourseOutlineModule {
  code: string;
  title: string;
  summary: string;
  failureToCatch: string;
  deliverable: string;
  acceptance: string;
  platformModuleIds: string[];
  platformLabIds: string[];
  caseIds: string[];
  plannedComponents?: string[];
  detailMarkdown?: string;
}

export interface CatalogCourse {
  slug: string;
  order: number;
  categoryId: SecondBrainCategoryId;
  title: string;
  tagline: string;
  intro: string;
  audience: AudienceSegment[];
  audienceLabel: string;
  cadence: string;
  maturity: CourseMaturity;
  maturityLabel: string;
  prerequisites: string;
  notFor: string;
  outcomes: string[];
  dualTrack: {
    nocode?: string;
    coding?: string;
  };
  deliverableSummary: string;
  samplePreview: {
    label: string;
    snippet: string;
  };
  modules: CourseOutlineModule[];
  faqs: Array<{ q: string; a: string }>;
  nextCourseSlugs: string[];
  externalRefs: string[];
  designNotes?: string[];
}

export interface CommercialBundle {
  id: string;
  badge: string;
  title: string;
  priceLabel: string;
  description: string;
  includes: string[];
  ctaLabel: string;
  actionType: "app" | "billing" | "inquiry";
}

export interface FrontierKnowledgeUpdate {
  id: string;
  tag: string;
  title: string;
  summary: string;
  syncTarget: string;
}

export interface MicroLoopDefinition {
  id: string;
  name: string;
  summary: string;
  hubs: SecondBrainCategoryId[];
}

export interface MvpUserLoopDefinition {
  id: AudienceSegment;
  label: string;
  hubs: SecondBrainCategoryId[];
  courseSlugs: string[];
  summary: string;
}

export interface AiCodingReverseRef {
  courseSlug: string;
  courseTitle: string;
  categoryId: SecondBrainCategoryId;
  moduleCode: string;
  moduleTitle: string;
}

export const AUDIENCE_OPTIONS: Array<{
  id: AudienceSegment | "all";
  label: string;
  shortDesc: string;
}> = [
  {
    "id": "all",
    "label": "全部人群",
    "shortDesc": "浏览第二外脑六大分类全部 16 门课"
  },
  {
    "id": "youth-stem",
    "label": "青少年与家长",
    "shortDesc": "数理原理、竞赛建模与自主造物"
  },
  {
    "id": "expert-creator",
    "label": "非技术与创作者",
    "shortDesc": "零代码外脑、人文研读与视听美学"
  },
  {
    "id": "pro-team",
    "label": "开发者与企业团队",
    "shortDesc": "全栈护栏、并发协作、决策与风控"
  }
];

export const SECOND_BRAIN_CATEGORIES: SecondBrainCategory[] = [
  {
    "id": "core",
    "code": "01",
    "name": "核心",
    "englishName": "The Core",
    "accent": "sky",
    "organRole": "第二大脑 (OS) —— 记忆、人格与免疫边界",
    "coreQuestion": "聊天窗口关掉就归零，怎样把经验存成换模型也能直接继承的外脑？",
    "theoryAnchor": "AI 时代的立体知识论（2.0）：显性档案先验 + 去噪直觉似然 + 战略意图后验 + 现实反馈闭环。",
    "upstream": "接收来自 Senses（深度研究）与 Body（状态基线）的已验真输入，以及 Will（实盘/决策）的客观复盘。",
    "downstream": "向 Logic（建模推演）、Hands（造物交付）与 Will（决策博弈）提供高信噪比先验档案与红线约束。",
    "loopRole": "过滤防火墙守门人（Senses ↔ Core）：无出处与未通过证伪的外部信息不得写入长期记忆。"
  },
  {
    "id": "logic",
    "code": "02",
    "name": "左脑",
    "englishName": "The Logic",
    "accent": "indigo",
    "organRole": "数据建模 —— 思考、抽象与学习诊断",
    "coreQuestion": "模型算出漂亮结果，怎样用轻量代码和反例验证它到底对不对？",
    "upstream": "调用 Core 错题/模型外脑与 Body 的当前认知状态基线。",
    "downstream": "向 Hands 提供确定性校验脚本与反例测试集，向 Will 提供概率推演与敏感性边界。",
    "loopRole": "验真微循环裁判（Logic ↔ Hands）：每次造物产出必须先过确定性检验与反例抓错。"
  },
  {
    "id": "senses",
    "code": "03",
    "name": "五官",
    "englishName": "The Senses",
    "accent": "amber",
    "organRole": "深度研究 —— 输入与洞察",
    "coreQuestion": "怎样告别抽卡出片和模板味，用软件工程与离散参数掌控视听作品？",
    "upstream": "外部论文库（arXiv / 知网 / 研报）、实时网页多源数据与人类提出的待查问题。",
    "downstream": "向 Core 输出带原典页码、已过因果四问与红绿灯分级的结构化研报。",
    "loopRole": "过滤防火墙输入端（Senses ↔ Core）：先由人审红灯断点，再将证实洞察写回第二外脑。"
  },
  {
    "id": "body",
    "code": "04",
    "name": "躯干",
    "englishName": "The Body",
    "accent": "emerald",
    "organRole": "体能觉醒 —— AI 运动/健身教练与生理感知",
    "coreQuestion": "怎样把运动训练或学习错题的真实数据接进本地 AI，防止假指标误导？",
    "upstream": "穿戴设备（HRV / 睡眠 / 心率）、运动视频流（BlazePose / WASB / Sports2D）与 30 秒 Stroop 测评。",
    "downstream": "向 Logic 与 Will 输出当日可用认知带宽与疲劳阈值，向 Core 写回训练与状态记录。",
    "loopRole": "熔断反射弧触发器（Body ↔ Logic / Will）：监测到疲劳或注意涣散时主动降载保护。"
  },
  {
    "id": "hands",
    "code": "05",
    "name": "双手",
    "englishName": "The Hands",
    "accent": "cyan",
    "organRole": "超级个体 —— 创造、工具与全栈交付",
    "coreQuestion": "文科、理科与多人团队分别该怎样立规矩、控边界并安全交付成品？",
    "upstream": "接收 Core 的品牌/项目规范与 Logic 的接口契约与验收脚本。",
    "downstream": "向 Will 与真实业务场景交付视频流水线、计算美学界面、Vibe Coding 应用与团队协作产物。",
    "loopRole": "验真微循环执行端（Logic ↔ Hands）：在白盒护栏下高速试错，交付前强制回到 Logic 验真。"
  },
  {
    "id": "will",
    "code": "06",
    "name": "意志",
    "englishName": "The Will",
    "accent": "slate",
    "organRole": "AI 决策与量化 —— 决策、风控与博弈",
    "coreQuestion": "模型换代或遇到高风险决策时，怎样把判断权、熔断权和回滚权留在自己手里？",
    "upstream": "汇聚 Core 长期资产、Logic 概率边界、Hands 自动化系统与 Body 生理状态开关。",
    "downstream": "输出经过人类拍板闸门的高风险决策与实盘执行指令，并将真实结果回流 Core。",
    "loopRole": "现实反馈总出口（Reality-in-the-Loop）：把物理与商业世界的客观结果写回外脑。"
  }
];

export const MICRO_LOOPS: MicroLoopDefinition[] = [
  {
    "id": "firewall",
    "name": "过滤防火墙（Senses ↔ Core）",
    "summary": "外部论文与研究结论必须经过原典出处核查与因果四问，才允许写入 Core 长期记忆。",
    "hubs": [
      "senses",
      "core"
    ]
  },
  {
    "id": "circuit-breaker",
    "name": "熔断反射弧（Body ↔ Logic / Will）",
    "summary": "当 Body 监测到 HRV 跌破基线、乳酸阈值过载或反应延迟升高时，自动触发 Logic 与 Will 降载保护。",
    "hubs": [
      "body",
      "logic",
      "will"
    ]
  },
  {
    "id": "verification",
    "name": "验真微循环（Logic ↔ Hands）",
    "summary": "每次 Hands 产出代码、视频或界面，立即送回 Logic 用确定性脚本与反例抓错，通过后才允许交付。",
    "hubs": [
      "logic",
      "hands"
    ]
  }
];

export const MVP_USER_LOOPS: MvpUserLoopDefinition[] = [
  {
    "id": "youth-stem",
    "label": "青少年 / 数理探究环",
    "hubs": [
      "body",
      "core",
      "logic"
    ],
    "courseSlugs": [
      "ai-sports-coach",
      "second-brain-os",
      "youth-stem-maker",
      "himcm-modeling"
    ],
    "summary": "以体育兴趣为入口建立 AI 自信，沉淀错题外脑，再用确定性脚本攻克数理与 HiMCM 建模。"
  },
  {
    "id": "expert-creator",
    "label": "超级个体 / 创作者环",
    "hubs": [
      "senses",
      "core",
      "hands"
    ],
    "courseSlugs": [
      "humanities-ai-research",
      "second-brain-os",
      "coding-video-pipeline",
      "computational-aesthetics",
      "vibe-coding-humanities"
    ],
    "summary": "让人文研读只审红灯区，沉淀个人审美与专业外脑，高可控产出视频、界面与图文作品。"
  },
  {
    "id": "pro-team",
    "label": "研发 / 量化决策环",
    "hubs": [
      "core",
      "logic",
      "hands",
      "will"
    ],
    "courseSlugs": [
      "runtime-kb-acl",
      "model-thinking",
      "vibe-coding-engineering",
      "vibe-coding-team",
      "ai-decision-making",
      "alphaos-quant-architect"
    ],
    "summary": "打通企业级 3D-BAKB 知识库、全栈工程护栏、多智能体决策沙盒与量化实盘风控。"
  }
];

export const CATALOG_COURSES: CatalogCourse[] = [
  {
    "slug": "second-brain-os",
    "order": 1,
    "categoryId": "core",
    "title": "Second Brain OS：三维贝叶斯知识蒸馏与个人外脑构建",
    "tagline": "把零散灵感与专家手感存成本地 Markdown 外脑，换模型也能直接继承。",
    "intro": "对话窗口一关就归零，个人经验留不下来。本课在本机带你把资料、个人判断红线与历史教训存成结构化 Markdown 知识库，并通过记忆服务让多个 AI 工具读取同一份外脑。",
    "audience": [
      "expert-creator",
      "pro-team"
    ],
    "audienceLabel": "超级个体、创作者、产品经理、AI 工程师",
    "cadence": "6 周 / 12 课时 · 本地部署",
    "maturity": "partial",
    "maturityLabel": "部分上线",
    "prerequisites": "会使用基础笔记软件或本地文件夹，无需后端开发经验。",
    "notFor": "只想找现成提示词复制粘贴、不愿整理自己原始资料的同学。",
    "outcomes": [
      "一套归自己所有、脱离任何单一软件的本地 Markdown 知识库",
      "超过 10 条带触发条件的个人似然规则与红线库",
      "可跨 Cursor / Claude Code 等工具调用的记忆服务接口",
      "新旧结论矛盾追踪表，保留认知演变依据"
    ],
    "dualTrack": {
      "nocode": "Obsidian 本地库 + 访谈式需求模板 + 抽屉分层规范",
      "coding": "Cursor + .mdc 宪法规则 + 切片预处理与 second-brain-mcp 部署"
    },
    "deliverableSummary": "一套可跨模型继承的本地 Second Brain OS 知识库与记忆接口",
    "samplePreview": {
      "label": "模块 2 · 入库宪法片段示例",
      "snippet": "// second-brain.mdc 核心门槛\nsaliency_score >= 7 才允许进入 10-distilled/\n必须标注: source_ref + failure_boundary\n新旧结论冲突时: 保留旧条目日期，禁止静默覆盖"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "需求访谈与本地主权建库",
        "summary": "用访谈模板生成个人 PRD，在本机建纯 Markdown 仓库与三层目录。",
        "failureToCatch": "把外脑建在封闭 SaaS 笔记里，导出后双向链接全断。",
        "deliverable": "my-second-brain-requirements.md 与本地仓库骨架",
        "acceptance": "仓库可用任意编辑器打开，目录与 PRD 场景一一对应。",
        "platformModuleIds": [
          "m2"
        ],
        "platformLabIds": [
          "context-slice"
        ],
        "caseIds": [
          "indigo-mind"
        ],
        "plannedComponents": [
          "访谈式 PRD 生成表单"
        ],
        "detailMarkdown": "### 模块 1 · 需求访谈与本地主权建库\n\n用访谈模板生成个人 PRD，在本机建纯 Markdown 仓库与三层目录。\n\n- **必抓故障**：把外脑建在封闭 SaaS 笔记里，导出后双向链接全断。\n- **核心产出**：my-second-brain-requirements.md 与本地仓库骨架\n- **验收标准**：仓库可用任意编辑器打开，目录与 PRD 场景一一对应。"
      },
      {
        "code": "模块 2",
        "title": "显著性守门与噪声过滤",
        "summary": "编写入库规则与显著性打分门槛，拦住低价值水文与重复摘要。",
        "failureToCatch": "什么都往里存，三周后检索结果被重复摘要淹没。",
        "deliverable": "入库规则文件与 10 条样例打分记录",
        "acceptance": "20 条混合素材测试中，低价值条目拦截率不低于 80%。",
        "platformModuleIds": [
          "m4"
        ],
        "platformLabIds": [
          "cursor-rules"
        ],
        "caseIds": [
          "indigo-mind"
        ],
        "detailMarkdown": "### 模块 2 · 显著性守门与噪声过滤\n\n编写入库规则与显著性打分门槛，拦住低价值水文与重复摘要。\n\n- **必抓故障**：什么都往里存，三周后检索结果被重复摘要淹没。\n- **核心产出**：入库规则文件与 10 条样例打分记录\n- **验收标准**：20 条混合素材测试中，低价值条目拦截率不低于 80%。"
      },
      {
        "code": "模块 3",
        "title": "隐性知识萃取四法",
        "summary": "用苏格拉底挑刺、极端反事实追问、现场口述转译与修改偏好反推提取手感。",
        "failureToCatch": "直接让本人写经验总结，最后只剩下空泛原则。",
        "deliverable": "不少于 10 条带触发条件的个人似然规则",
        "acceptance": "每条规则写明触发条件、动作与禁止事项。",
        "platformModuleIds": [
          "m1"
        ],
        "platformLabIds": [
          "plan-prompt"
        ],
        "caseIds": [
          "indigo-mind"
        ],
        "plannedComponents": [
          "挑刺对话脚本模板"
        ],
        "detailMarkdown": "### 模块 3 · 隐性知识萃取四法\n\n用苏格拉底挑刺、极端反事实追问、现场口述转译与修改偏好反推提取手感。\n\n- **必抓故障**：直接让本人写经验总结，最后只剩下空泛原则。\n- **核心产出**：不少于 10 条带触发条件的个人似然规则\n- **验收标准**：每条规则写明触发条件、动作与禁止事项。"
      },
      {
        "code": "模块 4",
        "title": "知识晶体与矛盾追踪",
        "summary": "提炼带因果链和失效边界的知识晶体；新旧冲突时保留日期与出处。",
        "failureToCatch": "新结论静默覆盖旧结论，之后无法解释为何改主意。",
        "deliverable": "知识晶体模板与矛盾记录表",
        "acceptance": "随机抽 3 个结论能追到原始出处与修改理由。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "indigo-mind"
        ],
        "detailMarkdown": "### 模块 4 · 知识晶体与矛盾追踪\n\n提炼带因果链和失效边界的知识晶体；新旧冲突时保留日期与出处。\n\n- **必抓故障**：新结论静默覆盖旧结论，之后无法解释为何改主意。\n- **核心产出**：知识晶体模板与矛盾记录表\n- **验收标准**：随机抽 3 个结论能追到原始出处与修改理由。"
      },
      {
        "code": "模块 5",
        "title": "Contextual Header 与图谱校验",
        "summary": "切片前注入父级标题防断章取义，运行脚本检查断链与孤立节点。",
        "failureToCatch": "检索出“它在第三季度下降了”，却丢失主语。",
        "deliverable": "切片预处理脚本与图谱健康报告",
        "acceptance": "断链数为 0，孤立节点均有归档说明。",
        "platformModuleIds": [
          "m12"
        ],
        "platformLabIds": [
          "runtime-kb-rag"
        ],
        "caseIds": [
          "indigo-mind"
        ],
        "detailMarkdown": "### 模块 5 · Contextual Header 与图谱校验\n\n切片前注入父级标题防断章取义，运行脚本检查断链与孤立节点。\n\n- **必抓故障**：检索出“它在第三季度下降了”，却丢失主语。\n- **核心产出**：切片预处理脚本与图谱健康报告\n- **验收标准**：断链数为 0，孤立节点均有归档说明。"
      },
      {
        "code": "模块 6",
        "title": "毕业项目 second-brain-mcp",
        "summary": "基于 pgvector 与 RLS 部署个人记忆接口，跨工具读取同一份外脑。",
        "failureToCatch": "记忆接口未开权限隔离，持有地址即可读取私人笔记。",
        "deliverable": "个人记忆服务接口与换模型接续说明",
        "acceptance": "两种不同 AI 工具在同一问题上引用到同一条外脑记录。",
        "platformModuleIds": [
          "m4"
        ],
        "platformLabIds": [
          "mcp-toolbox",
          "mcp-registry"
        ],
        "caseIds": [
          "indigo-mind"
        ],
        "detailMarkdown": "### 模块 6 · 毕业项目 second-brain-mcp\n\n基于 pgvector 与 RLS 部署个人记忆接口，跨工具读取同一份外脑。\n\n- **必抓故障**：记忆接口未开权限隔离，持有地址即可读取私人笔记。\n- **核心产出**：个人记忆服务接口与换模型接续说明\n- **验收标准**：两种不同 AI 工具在同一问题上引用到同一条外脑记录。"
      }
    ],
    "faqs": [
      {
        "q": "课程在哪里完成实操？",
        "a": "全部实操都在你自己的电脑本地完成（Obsidian + Cursor / Claude Code 等），站内提供规则样例、沙盘验证与持续更新的知识包。"
      },
      {
        "q": "不会写代码能学这门课吗？",
        "a": "模块 1–4 完全可以用零代码方式在本地 Markdown 中完成；模块 5–6 提供可直接复制到本地让 AI Coding 工具执行的脚手架。"
      },
      {
        "q": "换了新大模型后这套外脑会作废吗？",
        "a": "不会。外脑存在你本地的纯文本 Markdown 文件里，底层模型越强，读取这套高信噪比外脑的效果越好。"
      },
      {
        "q": "畅学卡到期后我的知识库还在吗？",
        "a": "你的所有笔记、规则与本地仓库本来就保存在自己电脑上，随时可自由迁移和继续使用。"
      }
    ],
    "nextCourseSlugs": [
      "runtime-kb-acl",
      "vibe-coding-humanities",
      "ai-research-decision"
    ],
    "externalRefs": [
      "《Second Brain 全书》",
      "《三维贝叶斯知识蒸馏》",
      "second-brain-starter",
      "second-brain-os"
    ],
    "designNotes": [
      "只保留个人外脑部分，企业级分层架构移至课 3"
    ]
  },
  {
    "slug": "humanities-ai-research",
    "order": 2,
    "categoryId": "core",
    "title": "人文社科的 AI 深度研读：突破“小学生式”检索，构建治学外脑",
    "tagline": "带着问题意识与文献谱系用 AI 读原典，做到无出处不轻信、分口径能追溯。",
    "intro": "把书丢进普通 AI，它只会按字面复述情节，写综述还会编造页码。本课面向人文社科与长篇写作者，教你用问题意识与文献谱系把原典整理成有依据、分口径的治学外脑。",
    "audience": [
      "expert-creator"
    ],
    "audienceLabel": "人文社科研究者、长篇作者、教师与知识工作者",
    "cadence": "5 个模块工作坊 · 零代码本地实操",
    "maturity": "partial",
    "maturityLabel": "部分上线",
    "prerequisites": "无需任何编程基础，自带 1–2 本想精读的原典或论文资料即可。",
    "notFor": "希望 AI 一键替自己生成整篇论文而不做核对的用户。",
    "outcomes": [
      "三层防污染研究抽屉（原则 / 权威依据 / 当前课题）",
      "一章原典的文献谱系笔记（概念、论点、反驳与出处）",
      "新旧观点口径对照与作废标记表",
      "一篇每条引用均可查证的小型研究综述"
    ],
    "dualTrack": {
      "nocode": "本地 Markdown / Obsidian 抽屉结构 + 零代码学术核对清单",
      "coding": "可选用本地轻量脚本批量检查综述中的引用格式"
    },
    "deliverableSummary": "一篇带精确卷次页码角标且零编造的人文研究综述",
    "samplePreview": {
      "label": "模块 5 · 无出处强制拒答规则示例",
      "snippet": "规则：回答中涉及原典观点时，必须附带 [书名/卷次/页码]。\n若本地权威依据抽屉中检索不到精确出处：\n-> 必须输出“现有依据中未找到出处”，禁止靠记忆补全页码。"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "为什么普通检索读不懂原典",
        "summary": "用《战争与和平》思想实验看清向量检索的局限：缺乏时代语境与问题意识。",
        "failureToCatch": "AI 给出语法通顺、但完全脱离历史语境的平滑解读。",
        "deliverable": "一份“普通检索 vs 带问题意识阅读”对照记录",
        "acceptance": "指出至少 2 处 AI 解读缺失的语境或问题前提。",
        "platformModuleIds": [],
        "platformLabIds": [
          "plan-prompt"
        ],
        "caseIds": [
          "philosophy-platform"
        ],
        "plannedComponents": [
          "同题双答对照卡"
        ],
        "detailMarkdown": "### 模块 1 · 为什么普通检索读不懂原典\n\n用《战争与和平》思想实验看清向量检索的局限：缺乏时代语境与问题意识。\n\n- **必抓故障**：AI 给出语法通顺、但完全脱离历史语境的平滑解读。\n- **核心产出**：一份“普通检索 vs 带问题意识阅读”对照记录\n- **验收标准**：指出至少 2 处 AI 解读缺失的语境或问题前提。"
      },
      {
        "code": "模块 2",
        "title": "三层抽屉与日常闲聊隔离",
        "summary": "把“核心原则 / 权威依据 / 当前课题”从日常闲聊中剥离，分抽屉存放。",
        "failureToCatch": "闲聊中的随口猜测被 AI 当成权威依据引用。",
        "deliverable": "个人研究抽屉目录结构",
        "acceptance": "抽查 5 条引用，全部来自“权威依据”抽屉。",
        "platformModuleIds": [],
        "platformLabIds": [
          "context-slice"
        ],
        "caseIds": [
          "philosophy-platform"
        ],
        "detailMarkdown": "### 模块 2 · 三层抽屉与日常闲聊隔离\n\n把“核心原则 / 权威依据 / 当前课题”从日常闲聊中剥离，分抽屉存放。\n\n- **必抓故障**：闲聊中的随口猜测被 AI 当成权威依据引用。\n- **核心产出**：个人研究抽屉目录结构\n- **验收标准**：抽查 5 条引用，全部来自“权威依据”抽屉。"
      },
      {
        "code": "模块 3",
        "title": "文献谱系对话法",
        "summary": "按“概念界定 → 核心论点 → 反驳视角 → 权威出处”与 AI 逐章对谈。",
        "failureToCatch": "AI 只给单一学派观点，把学术争议写成定论。",
        "deliverable": "一章原典的谱系笔记",
        "acceptance": "每个核心论点至少附一条反驳视角及出处。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "philosophy-platform"
        ],
        "detailMarkdown": "### 模块 3 · 文献谱系对话法\n\n按“概念界定 → 核心论点 → 反驳视角 → 权威出处”与 AI 逐章对谈。\n\n- **必抓故障**：AI 只给单一学派观点，把学术争议写成定论。\n- **核心产出**：一章原典的谱系笔记\n- **验收标准**：每个核心论点至少附一条反驳视角及出处。"
      },
      {
        "code": "模块 4",
        "title": "口径演进与旧版作废标记",
        "summary": "为不同时期或学派的注释标注生效、作废或存疑状态。",
        "failureToCatch": "AI 把作者早期草稿观点和晚年定论混为一谈。",
        "deliverable": "带状态标签的注释库",
        "acceptance": "提问同一概念时，AI 回答明确区分版本。",
        "platformModuleIds": [
          "m12"
        ],
        "platformLabIds": [],
        "caseIds": [
          "philosophy-platform"
        ],
        "detailMarkdown": "### 模块 4 · 口径演进与旧版作废标记\n\n为不同时期或学派的注释标注生效、作废或存疑状态。\n\n- **必抓故障**：AI 把作者早期草稿观点和晚年定论混为一谈。\n- **核心产出**：带状态标签的注释库\n- **验收标准**：提问同一概念时，AI 回答明确区分版本。"
      },
      {
        "code": "模块 5",
        "title": "无出处强制拒答与小型综述",
        "summary": "立下找不到页码即拒答的硬规则，完成一篇带溯源角标的小型综述。",
        "failureToCatch": "AI 凭空编造一个看似可信的页码。",
        "deliverable": "1500 字以内、每条引用可核查的综述",
        "acceptance": "人工核查全部引用，编造出处数为 0。",
        "platformModuleIds": [
          "m13-gov"
        ],
        "platformLabIds": [
          "gov-trajectory-eval"
        ],
        "caseIds": [
          "philosophy-platform"
        ],
        "detailMarkdown": "### 模块 5 · 无出处强制拒答与小型综述\n\n立下找不到页码即拒答的硬规则，完成一篇带溯源角标的小型综述。\n\n- **必抓故障**：AI 凭空编造一个看似可信的页码。\n- **核心产出**：1500 字以内、每条引用可核查的综述\n- **验收标准**：人工核查全部引用，编造出处数为 0。"
      }
    ],
    "faqs": [
      {
        "q": "这门课需要学编程吗？",
        "a": "不需要。全部工作都在本地文档和对话规则里完成，专门面向人文社科与文字工作者。"
      },
      {
        "q": "和普通的“用 AI 读 PDF”有什么区别？",
        "a": "普通工具只做整书摘要和切片问答；本课训练你建立分抽屉的文献谱系、口径版本和强制拒答规则。"
      },
      {
        "q": "如何防止 AI 编造参考文献？",
        "a": "通过权威依据抽屉隔离、精确页码角标要求和冷却后人工抽检三道关。"
      },
      {
        "q": "适合用来写长篇小说设定吗？",
        "a": "很适合，也可以进一步衔接《文科与内容领域的 Vibe Coding》中的定稿隔离工作台。"
      }
    ],
    "nextCourseSlugs": [
      "vibe-coding-humanities",
      "second-brain-os"
    ],
    "externalRefs": [
      "docs/references/senses-deep-research/README.md",
      "arXiv:2501.17247 Provocations",
      "PaperQA + grapeot 证据分级",
      "CASE 06 哲学研究平台",
      "Personal Vault"
    ]
  },
  {
    "slug": "runtime-kb-acl",
    "order": 3,
    "categoryId": "core",
    "title": "企业级三维活性知识库（3D-BAKB）：权限预过滤与防泄密架构",
    "tagline": "防越权泄漏、防新旧政策混答，让一线专家经验真正进系统。",
    "intro": "企业知识库上线后最怕三件事：越权看到敏感文件、过期制度还在误导客户、老员工经验留不进系统。本课按 3D-BAKB 三层架构在本机演练检索前权限过滤与双层评测。",
    "audience": [
      "pro-team"
    ],
    "audienceLabel": "研发工程师、AI 产品架构师、企业知识工程负责人",
    "cadence": "专题工程课（进阶） · 本地运行",
    "maturity": "live",
    "maturityLabel": "已上线",
    "prerequisites": "熟悉基础 TypeScript / Python 与后端接口概念。",
    "notFor": "仅需个人笔记整理、不涉及多租户或权限隔离的学习者。",
    "outcomes": [
      "研发库与运行时业务库物理隔离方案",
      "3D-BAKB 三层数据结构（先验 / 似然边界 / 推演沙盒）",
      "检索前 tenantId / role / active 强制预过滤代码",
      "召回率与零越权泄漏率的双层自动评测脚本"
    ],
    "dualTrack": {
      "coding": "本地 RAG 服务 + ACL 预过滤 + Tombstone 状态字段 + Dual Eval 脚本"
    },
    "deliverableSummary": "带检索前 ACL 过滤与双层自动评测的企业知识库原型",
    "samplePreview": {
      "label": "模块 3 · 检索前过滤反例 vs 正例",
      "snippet": "// 错误：先召回 10 条再让 Prompt “不要说出来”\n// 正确：检索前注入 WHERE tenant_id = $1 AND role = ANY($2) AND active = true"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "研发库与运行时业务库物理隔离",
        "summary": "把代码规范库与客户、制度知识库分开部署，各自设置独立读写权限。",
        "failureToCatch": "内部工程文档出现在对外客服回答里。",
        "deliverable": "两库隔离目录与权限说明",
        "acceptance": "对外问答接口无法检索到任何研发库文档。",
        "platformModuleIds": [
          "m12"
        ],
        "platformLabIds": [
          "runtime-kb-rag"
        ],
        "caseIds": [
          "geo"
        ],
        "detailMarkdown": "### 模块 1 · 研发库与运行时业务库物理隔离\n\n把代码规范库与客户、制度知识库分开部署，各自设置独立读写权限。\n\n- **必抓故障**：内部工程文档出现在对外客服回答里。\n- **核心产出**：两库隔离目录与权限说明\n- **验收标准**：对外问答接口无法检索到任何研发库文档。"
      },
      {
        "code": "模块 2",
        "title": "3D-BAKB 三层架构设计",
        "summary": "划分先验底座、似然边界层（专家红线与例外）与后验推演沙盒。",
        "failureToCatch": "只建先验文档层，系统答得全但不会处理例外情况。",
        "deliverable": "三层数据结构定义（Markdown / JSON Schema）",
        "acceptance": "每层至少含 5 条真实样例数据。",
        "platformModuleIds": [
          "m2",
          "m12"
        ],
        "platformLabIds": [
          "context-slice"
        ],
        "caseIds": [
          "geo"
        ],
        "plannedComponents": [
          "三层结构示意图"
        ],
        "detailMarkdown": "### 模块 2 · 3D-BAKB 三层架构设计\n\n划分先验底座、似然边界层（专家红线与例外）与后验推演沙盒。\n\n- **必抓故障**：只建先验文档层，系统答得全但不会处理例外情况。\n- **核心产出**：三层数据结构定义（Markdown / JSON Schema）\n- **验收标准**：每层至少含 5 条真实样例数据。"
      },
      {
        "code": "模块 3",
        "title": "检索前权限预过滤（Pre-filtering）",
        "summary": "在向量召回之前按租户、角色与有效状态过滤，不靠提示词掩盖。",
        "failureToCatch": "先召回敏感文档再靠提示词遮掩，被一句追问绕过。",
        "deliverable": "带过滤条件的检索函数与越权测试用例",
        "acceptance": "越权测试用例 100% 返回空结果。",
        "platformModuleIds": [
          "m12"
        ],
        "platformLabIds": [
          "runtime-kb-rag"
        ],
        "caseIds": [
          "geo"
        ],
        "detailMarkdown": "### 模块 3 · 检索前权限预过滤（Pre-filtering）\n\n在向量召回之前按租户、角色与有效状态过滤，不靠提示词掩盖。\n\n- **必抓故障**：先召回敏感文档再靠提示词遮掩，被一句追问绕过。\n- **核心产出**：带过滤条件的检索函数与越权测试用例\n- **验收标准**：越权测试用例 100% 返回空结果。"
      },
      {
        "code": "模块 4",
        "title": "专家经验回流与 Tombstone 淘汰",
        "summary": "把专家驳回 AI 的原话写回似然层；旧制度打 Tombstone 标记失效。",
        "failureToCatch": "制度已更新，系统仍按去年旧版条款作答。",
        "deliverable": "规则回流流程与失效标记字段",
        "acceptance": "失效文档不再出现在召回结果中。",
        "platformModuleIds": [
          "m12"
        ],
        "platformLabIds": [
          "agent-workflow-sim"
        ],
        "caseIds": [
          "geo"
        ],
        "detailMarkdown": "### 模块 4 · 专家经验回流与 Tombstone 淘汰\n\n把专家驳回 AI 的原话写回似然层；旧制度打 Tombstone 标记失效。\n\n- **必抓故障**：制度已更新，系统仍按去年旧版条款作答。\n- **核心产出**：规则回流流程与失效标记字段\n- **验收标准**：失效文档不再出现在召回结果中。"
      },
      {
        "code": "模块 5",
        "title": "双层评测与最小可用知识库",
        "summary": "同时评测召回命中率与越权泄漏率，交付最小可用知识库。",
        "failureToCatch": "只测答得准不准，没测该不该答。",
        "deliverable": "Dual Eval 评测脚本与最小可用知识库",
        "acceptance": "越权泄漏率为 0，命中率达到设定基线。",
        "platformModuleIds": [
          "m13-eng"
        ],
        "platformLabIds": [
          "runtime-kb-rag"
        ],
        "caseIds": [
          "geo"
        ],
        "detailMarkdown": "### 模块 5 · 双层评测与最小可用知识库\n\n同时评测召回命中率与越权泄漏率，交付最小可用知识库。\n\n- **必抓故障**：只测答得准不准，没测该不该答。\n- **核心产出**：Dual Eval 评测脚本与最小可用知识库\n- **验收标准**：越权泄漏率为 0，命中率达到设定基线。"
      }
    ],
    "faqs": [
      {
        "q": "站内工作台和本地开发怎么配合？",
        "a": "站内 M12 与沙盘用于快速理解检索隔离与工作流边界，真实代码和评测集在学员本机仓库运行。"
      },
      {
        "q": "没有向量数据库经验能学吗？",
        "a": "可以，课程从最基础的 SQL 预过滤和本地混合检索讲起，重点在权限和版本边界。"
      },
      {
        "q": "为什么不直接用大模型的超长上下文塞全文？",
        "a": "长上下文解决不了多租户权限隔离与新旧口径冲突，仍需先过滤再送入模型。"
      },
      {
        "q": "学完后如何继续进阶？",
        "a": "可衔接《AI 决策风险治理与模型换代拆弹》或《团队协作领域的 Vibe Coding》。"
      }
    ],
    "nextCourseSlugs": [
      "ai-decision-making",
      "vibe-coding-team"
    ],
    "externalRefs": [
      "《3D-BAKB 知识库架构》",
      "M2 / M12 工程文档"
    ]
  },
  {
    "slug": "youth-stem-maker",
    "order": 4,
    "categoryId": "logic",
    "title": "少年全学科造物：用 AI Coding 当显微镜抓出数理错解",
    "tagline": "先自己猜边界，再用轻量代码抓出 AI 的物理数学错解，亲手做出仿真作品。",
    "intro": "不让 AI 代写作业，而是让初高中生先写下自己的直觉判断，再用豆包或 Cursor 写轻量代码验证数理规律、抓出 AI 错解，最后做出物理仿真沙盘与跨学科作品。",
    "audience": [
      "youth-stem"
    ],
    "audienceLabel": "初高中学生（G8–G11）及关注原理理解的家长",
    "cadence": "12 周（或 5 次工作坊） · 豆包 / Cursor 双轨",
    "maturity": "partial",
    "maturityLabel": "部分上线",
    "prerequisites": "具备初中以上基础数理常识即可，无需提前学过 Python。",
    "notFor": "只想让 AI 帮自己直接做作业、不愿动手验算和改错的同学。",
    "outcomes": [
      "多模态错图找茬能力：一眼抓出受力分析与图像中的物理漏洞",
      "汽车刹车截断脚本与打点计时器脏数据清洗程序",
      "可运行的 HTML5 动量碰撞沙盘、登月着陆器与三体弹弓模拟",
      "冷却一周后脱离 AI 独立讲清一条物理/数学原理"
    ],
    "dualTrack": {
      "nocode": "豆包（应用生成）+ MathGPT + Coze 零代码工作流",
      "coding": "Cursor + Python (NumPy/Matplotlib) + HTML5 Canvas"
    },
    "deliverableSummary": "1 套个人数理仿真网页作品 + 脱离 AI 独立验算记录",
    "samplePreview": {
      "label": "模块 2 · 汽车刹车防倒车截断示例",
      "snippet": "# 常见错误：直接代入 t=6s，算出速度 -10 m/s（车倒着开）\n# 确定性截断：\nt_stop = v0 / a\nv = np.maximum(v0 - a * t, 0.0)"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "多模态错图找茬（W1–W2）",
        "summary": "用豆包画受力图、MathGPT 做代数验证，抓出好看但物理错误的图。",
        "failureToCatch": "斜面支持力垂直于地面而不是垂直于斜面。",
        "deliverable": "错图标注单（错误点与正确画法）",
        "acceptance": "先写下自己判断再解锁 AI 结果，记录完整。",
        "platformModuleIds": [
          "m1"
        ],
        "platformLabIds": [
          "plan-prompt"
        ],
        "caseIds": [
          "keymaster"
        ],
        "detailMarkdown": "### 模块 1 · 多模态错图找茬（W1–W2）\n\n用豆包画受力图、MathGPT 做代数验证，抓出好看但物理错误的图。\n\n- **必抓故障**：斜面支持力垂直于地面而不是垂直于斜面。\n- **核心产出**：错图标注单（错误点与正确画法）\n- **验收标准**：先写下自己判断再解锁 AI 结果，记录完整。"
      },
      {
        "code": "模块 2",
        "title": "思维链分段与刹车截断（W3–W4）",
        "summary": "把多过程应用题分段，写脚本用 np.maximum(v,0) 拦住刹车倒车错解。",
        "failureToCatch": "位移公式套用到停车之后，算出负速度。",
        "deliverable": "带停止时刻判断的运动学脚本",
        "acceptance": "手算停车时刻并与脚本结果一致。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "keymaster"
        ],
        "plannedComponents": [
          "刹车负数沙盘"
        ],
        "detailMarkdown": "### 模块 2 · 思维链分段与刹车截断（W3–W4）\n\n把多过程应用题分段，写脚本用 np.maximum(v,0) 拦住刹车倒车错解。\n\n- **必抓故障**：位移公式套用到停车之后，算出负速度。\n- **核心产出**：带停止时刻判断的运动学脚本\n- **验收标准**：手算停车时刻并与脚本结果一致。"
      },
      {
        "code": "模块 3",
        "title": "Agent 内核与解题工作流（W5–W6）",
        "summary": "用 SOUL/USER/SKILL/HEARTBEAT 文件治好 AI 失忆，搭三节点解题流。",
        "failureToCatch": "每次新开对话 AI 就忘了已学过的薄弱点。",
        "deliverable": "个人学习助手四个配置文件",
        "acceptance": "连续两天对话能引用前一天的错题记录。",
        "platformModuleIds": [
          "m4"
        ],
        "platformLabIds": [
          "cursor-rules"
        ],
        "caseIds": [
          "keymaster"
        ],
        "detailMarkdown": "### 模块 3 · Agent 内核与解题工作流（W5–W6）\n\n用 SOUL/USER/SKILL/HEARTBEAT 文件治好 AI 失忆，搭三节点解题流。\n\n- **必抓故障**：每次新开对话 AI 就忘了已学过的薄弱点。\n- **核心产出**：个人学习助手四个配置文件\n- **验收标准**：连续两天对话能引用前一天的错题记录。"
      },
      {
        "code": "模块 4",
        "title": "实验脏数据清洗与拟合（W7）",
        "summary": "用二阶差分找出打点计时器人为错读点并画误差棒。",
        "failureToCatch": "直接拟合含错读点的数据，R² 只有 0.85。",
        "deliverable": "清洗前后对比图（R² 修复至约 0.999）",
        "acceptance": "能口头或书面说明每个剔除点的物理理由。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "himcm"
        ],
        "plannedComponents": [
          "打点数据清洗沙盘"
        ],
        "detailMarkdown": "### 模块 4 · 实验脏数据清洗与拟合（W7）\n\n用二阶差分找出打点计时器人为错读点并画误差棒。\n\n- **必抓故障**：直接拟合含错读点的数据，R² 只有 0.85。\n- **核心产出**：清洗前后对比图（R² 修复至约 0.999）\n- **验收标准**：能口头或书面说明每个剔除点的物理理由。"
      },
      {
        "code": "模块 5",
        "title": "动量碰撞与登月着陆器沙盘（W8–W9）",
        "summary": "用豆包生成 HTML5 碰撞沙盘与 30 米极限点火登月小游戏。",
        "failureToCatch": "碰撞后总动量不守恒，或刚体重叠卡死。",
        "deliverable": "两个浏览器可玩的物理仿真网页",
        "acceptance": "内置守恒检查，数值误差小于 1%。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [],
        "detailMarkdown": "### 模块 5 · 动量碰撞与登月着陆器沙盘（W8–W9）\n\n用豆包生成 HTML5 碰撞沙盘与 30 米极限点火登月小游戏。\n\n- **必抓故障**：碰撞后总动量不守恒，或刚体重叠卡死。\n- **核心产出**：两个浏览器可玩的物理仿真网页\n- **验收标准**：内置守恒检查，数值误差小于 1%。"
      },
      {
        "code": "模块 6",
        "title": "卡牌 RPG、三体弹弓与作品展（W10–W12）",
        "summary": "用 JSON 把题库与逻辑解耦做《赛博卡牌 RPG》，模拟三体蝴蝶效应并展示。",
        "failureToCatch": "换学科就要重写游戏代码，数据未与逻辑分离。",
        "deliverable": "可一键换题库的游戏与作品讲稿",
        "acceptance": "冷却一周撤掉 AI，能独立讲清一条物理原理。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [],
        "detailMarkdown": "### 模块 6 · 卡牌 RPG、三体弹弓与作品展（W10–W12）\n\n用 JSON 把题库与逻辑解耦做《赛博卡牌 RPG》，模拟三体蝴蝶效应并展示。\n\n- **必抓故障**：换学科就要重写游戏代码，数据未与逻辑分离。\n- **核心产出**：可一键换题库的游戏与作品讲稿\n- **验收标准**：冷却一周撤掉 AI，能独立讲清一条物理原理。"
      }
    ],
    "faqs": [
      {
        "q": "孩子没有学过 Python，能做这些仿真网页吗？",
        "a": "可以。基础轨全程在豆包应用生成和 Coze 里用自然语言完成，进阶同学可用 Cursor 深入本地代码。"
      },
      {
        "q": "用 AI 做数理不会让孩子偷懒不动脑吗？",
        "a": "课程严格执行“先手算猜测，再开沙盘验证”和“冷却后脱 AI 独立过关”，不给空白抄答案的机会。"
      },
      {
        "q": "需要高配置电脑吗？",
        "a": "不需要，普通家用笔记本电脑和浏览器即可。"
      },
      {
        "q": "学完后可以衔接什么竞赛课？",
        "a": "有兴趣深入科研建模的同学可继续学习《HiMCM 国际数模与科研建模工作流实战》。"
      }
    ],
    "nextCourseSlugs": [
      "himcm-modeling",
      "model-thinking",
      "ai-sports-coach"
    ],
    "externalRefs": [
      "CODING_EVERYTHING_COURSE_DESIGN.md",
      "《拾心智元 W1–W11 全教案》"
    ]
  },
  {
    "slug": "himcm-modeling",
    "order": 5,
    "categoryId": "logic",
    "title": "HiMCM 国际数模与科研建模工作流实战",
    "tagline": "AI 完成国际竞赛知识平权：普通学生也能用 AI 组队演练近十年 HiMCM 真题。",
    "intro": "由长期带队参加 HiMCM 的一线老师领衔，打破“必须同时具备顶尖数学、编程与英文能力才能参赛”的门槛。以近十年 HiMCM 真题（2020–2025 完整题包 + 2016–2019 扩展演练）为沙盘，用 LLM Wiki、18 套建模方法与 evidence_check.py 防造假门禁带队实战。",
    "audience": [
      "youth-stem"
    ],
    "audienceLabel": "中学生数模 / 科创竞赛团队与指导教师",
    "cadence": "竞赛专题营 · 本地团队仓库协作",
    "maturity": "partial",
    "maturityLabel": "部分上线",
    "prerequisites": "具备高中数学基础与初步函数/图表阅读能力。",
    "notFor": "打算让大模型直接替团队编造论文和数据的参赛者。",
    "outcomes": [
      "一套基于 _template 改建的团队标准数模工程仓",
      "不少于 10 张跨学期累积的数学模型卡片（llm-wiki.md）",
      "锁定计算内核的团队 AGENTS.md 与 .cursorrules",
      "带敏感性曲线与 AI 使用透明披露的英文论文框架"
    ],
    "dualTrack": {
      "coding": "Cursor + Python 求解器 + LaTeX + Git 团队协作"
    },
    "deliverableSummary": "团队数模仓库 + 敏感性压力测试报告 + 合规英文论文",
    "samplePreview": {
      "label": "模块 3 · 竞赛仓库防编造规则片段",
      "snippet": "# AGENTS.md 竞赛数值铁律\n1. 论文正文与表格中的所有数值，必须来自 scripts/ 下脚本的标准输出。\n2. 严禁大模型估算、平滑或补齐缺失实验数据。"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "6 年真题仓库与脚手架开局",
        "summary": "解剖 2020–2025 六年 Problem A 工程目录与 _template 脚手架。",
        "failureToCatch": "每次比赛从空白文件夹开局，代码与图表版本混乱。",
        "deliverable": "团队标准竞赛仓库",
        "acceptance": "新题目 30 分钟内建好目录并跑通示例脚本。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "himcm"
        ],
        "detailMarkdown": "### 模块 1 · 6 年真题仓库与脚手架开局\n\n解剖 2020–2025 六年 Problem A 工程目录与 _template 脚手架。\n\n- **必抓故障**：每次比赛从空白文件夹开局，代码与图表版本混乱。\n- **核心产出**：团队标准竞赛仓库\n- **验收标准**：新题目 30 分钟内建好目录并跑通示例脚本。"
      },
      {
        "code": "模块 2",
        "title": "跨学期 llm-wiki.md 积累",
        "summary": "按优化、微分方程（如 Fisher-KPP、随机微分方程）、仿真分类积累模型卡片。",
        "failureToCatch": "赛时临时让 AI 选模型，选了自己无法解释的方法。",
        "deliverable": "不少于 10 张模型卡片（含适用条件与坑点）",
        "acceptance": "每张卡片附一道往年真题的应用实例。",
        "platformModuleIds": [
          "m2"
        ],
        "platformLabIds": [
          "book-kb"
        ],
        "caseIds": [
          "himcm"
        ],
        "detailMarkdown": "### 模块 2 · 跨学期 llm-wiki.md 积累\n\n按优化、微分方程（如 Fisher-KPP、随机微分方程）、仿真分类积累模型卡片。\n\n- **必抓故障**：赛时临时让 AI 选模型，选了自己无法解释的方法。\n- **核心产出**：不少于 10 张模型卡片（含适用条件与坑点）\n- **验收标准**：每张卡片附一道往年真题的应用实例。"
      },
      {
        "code": "模块 3",
        "title": "AGENTS.md 与 .cursorrules 锁核",
        "summary": "强制数据读写与求解走 Python 脚本，严禁模型直接编造数值。",
        "failureToCatch": "论文中出现脚本里根本算不出来的数值。",
        "deliverable": "团队规则文件与脚本约定",
        "acceptance": "论文中每个数字都能定位到生成它的脚本。",
        "platformModuleIds": [
          "m4"
        ],
        "platformLabIds": [
          "cursor-rules"
        ],
        "caseIds": [
          "himcm"
        ],
        "detailMarkdown": "### 模块 3 · AGENTS.md 与 .cursorrules 锁核\n\n强制数据读写与求解走 Python 脚本，严禁模型直接编造数值。\n\n- **必抓故障**：论文中出现脚本里根本算不出来的数值。\n- **核心产出**：团队规则文件与脚本约定\n- **验收标准**：论文中每个数字都能定位到生成它的脚本。"
      },
      {
        "code": "模块 4",
        "title": "控制变量敏感性压力测试",
        "summary": "设计 4–5 组敏感性实验，抓出边界突变与指标提前饱和。",
        "failureToCatch": "湿度达阈值时结果直角跳变，团队未察觉就下结论。",
        "deliverable": "敏感性分析图组与解释段落",
        "acceptance": "每处突变均有物理或数学层面的合理解释。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "himcm"
        ],
        "plannedComponents": [
          "敏感性曲线查看器"
        ],
        "detailMarkdown": "### 模块 4 · 控制变量敏感性压力测试\n\n设计 4–5 组敏感性实验，抓出边界突变与指标提前饱和。\n\n- **必抓故障**：湿度达阈值时结果直角跳变，团队未察觉就下结论。\n- **核心产出**：敏感性分析图组与解释段落\n- **验收标准**：每处突变均有物理或数学层面的合理解释。"
      },
      {
        "code": "模块 5",
        "title": "25 页英文论文与 AI 使用披露",
        "summary": "输出可复现矢量图与 LaTeX 论文，按 COMAP 要求披露 AI 使用边界。",
        "failureToCatch": "AI 润色时悄然改了数字或结论，团队未核对。",
        "deliverable": "英文论文与 AI 使用报告附录",
        "acceptance": "AI 使用披露与仓库实际提交记录一致。",
        "platformModuleIds": [
          "m13-gov"
        ],
        "platformLabIds": [],
        "caseIds": [
          "himcm"
        ],
        "detailMarkdown": "### 模块 5 · 25 页英文论文与 AI 使用披露\n\n输出可复现矢量图与 LaTeX 论文，按 COMAP 要求披露 AI 使用边界。\n\n- **必抓故障**：AI 润色时悄然改了数字或结论，团队未核对。\n- **核心产出**：英文论文与 AI 使用报告附录\n- **验收标准**：AI 使用披露与仓库实际提交记录一致。"
      }
    ],
    "faqs": [
      {
        "q": "比赛允许使用 AI 工具吗？",
        "a": "COMAP 要求参赛团队如实披露 AI 使用方式。本课专门训练合规的“AI 辅助工程与透明披露”流程。"
      },
      {
        "q": "本课有真实历史真题代码可参考吗？",
        "a": "有，直接对应开源仓库 yuntaozhu/himcm 中 2020–2025 年的真实结构。"
      },
      {
        "q": "个人能学还是必须组队？",
        "a": "个人和 2–4 人团队都可以学，团队学习效果更好，能同步演练分工与代码合并。"
      },
      {
        "q": "会不会承诺拿奖或保名次？",
        "a": "不会。我们只教稳固的建模工程与验证习惯，不作任何获奖或升学保证。"
      }
    ],
    "nextCourseSlugs": [
      "model-thinking",
      "vibe-coding-team"
    ],
    "externalRefs": [
      "docs/references/logic-himcm/README.md",
      "github.com/yuntaozhu/himcm",
      "CASE 02 HiMCM #19243"
    ]
  },
  {
    "slug": "model-thinking",
    "order": 6,
    "categoryId": "logic",
    "title": "AI 原生模型思维：概率推演、博弈与反惯性决策",
    "tagline": "用“先猜后算、因果图与反向审查”纠正直觉偏差与 AI 平庸套话。",
    "intro": "面对不确定问题，人容易凭直觉拍板，大模型又容易顺着主流语料给平庸套话。本课训练概率推演、因果图去伪相关与多主体博弈，帮学习者建立冷静的判断习惯。",
    "audience": [
      "youth-stem",
      "expert-creator"
    ],
    "audienceLabel": "中学生科研拓展、高校学生与成人思考者",
    "cadence": "8 周专题 · 本地沙箱推演",
    "maturity": "partial",
    "maturityLabel": "部分上线",
    "prerequisites": "具备高中基础概率与逻辑常识即可。",
    "notFor": "需要直接分析企业财务和经营报表的管理者（请看《AI Coding 研究分析与决策》）。",
    "outcomes": [
      "5 题以上的“先猜后算”直觉校准档案",
      "一张排除伪相关、标明隐变量的个人因果图",
      "反惯性推演与理性审查官提示词模板",
      "可调参数的纳什均衡与微型社会仿真脚本"
    ],
    "dualTrack": {
      "nocode": "站内交互校准实验场 + 因果图模板 + 审查官对话流",
      "coding": "本地 Python 蒙特卡洛与多主体博弈脚本"
    },
    "deliverableSummary": "反惯性推演记录集与可运行的多主体博弈仿真脚本",
    "samplePreview": {
      "label": "模块 2 · 反惯性推演三步约束",
      "snippet": "1. 先列出 3 条最常见的平庸共识，并强制设为不可使用。\n2. 画出变量因果图，标出至少 1 个隐藏混杂变量 Z。\n3. 分步状态推演，禁止跳过中间机制直接给结论。"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "先验暴露与四步校准循环",
        "summary": "按“写下直觉 → 数学建模 → Python 运行 → 校准直觉”建立概率手感。",
        "failureToCatch": "在生日悖论等问题上直觉估计与真实概率差一个数量级。",
        "deliverable": "个人直觉偏差记录表",
        "acceptance": "完成 5 道典型题目的“猜—算—校”完整记录。",
        "platformModuleIds": [
          "m1"
        ],
        "platformLabIds": [
          "plan-prompt"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 1 · 先验暴露与四步校准循环\n\n按“写下直觉 → 数学建模 → Python 运行 → 校准直觉”建立概率手感。\n\n- **必抓故障**：在生日悖论等问题上直觉估计与真实概率差一个数量级。\n- **核心产出**：个人直觉偏差记录表\n- **验收标准**：完成 5 道典型题目的“猜—算—校”完整记录。"
      },
      {
        "code": "模块 2",
        "title": "BPM 反惯性推演协议",
        "summary": "熔断行业平庸共识、画因果图切断伪相关、按状态转移逐步推演。",
        "failureToCatch": "AI 把冰淇淋销量和溺水人数正相关当作因果。",
        "deliverable": "一张个人议题的因果图",
        "acceptance": "因果图中至少标出一个隐藏混杂变量。",
        "platformModuleIds": [],
        "platformLabIds": [
          "prompt-crafting"
        ],
        "caseIds": [],
        "plannedComponents": [
          "因果图绘制卡"
        ],
        "detailMarkdown": "### 模块 2 · BPM 反惯性推演协议\n\n熔断行业平庸共识、画因果图切断伪相关、按状态转移逐步推演。\n\n- **必抓故障**：AI 把冰淇淋销量和溺水人数正相关当作因果。\n- **核心产出**：一张个人议题的因果图\n- **验收标准**：因果图中至少标出一个隐藏混杂变量。"
      },
      {
        "code": "模块 3",
        "title": "理性审查官与低成本证伪",
        "summary": "搭建专门唱反调的审查助手，在重大决定前做 48 小时低成本证伪。",
        "failureToCatch": "只向 AI 寻找支持自己原观点的论据（确认偏误）。",
        "deliverable": "审查助手提示词与一次证伪记录",
        "acceptance": "证伪记录中至少有一条促使本人修正原判断。",
        "platformModuleIds": [],
        "platformLabIds": [
          "prompt-crafting"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 3 · 理性审查官与低成本证伪\n\n搭建专门唱反调的审查助手，在重大决定前做 48 小时低成本证伪。\n\n- **必抓故障**：只向 AI 寻找支持自己原观点的论据（确认偏误）。\n- **核心产出**：审查助手提示词与一次证伪记录\n- **验收标准**：证伪记录中至少有一条促使本人修正原判断。"
      },
      {
        "code": "模块 4",
        "title": "多主体博弈与路径依赖仿真",
        "summary": "用 Python 模拟囚徒困境与微型社会演化，观察锁定效应。",
        "failureToCatch": "误以为每个个体都选最优，整体结果就必然最优。",
        "deliverable": "可调参数的博弈仿真脚本",
        "acceptance": "能解释关键参数变化如何改变均衡结果。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [],
        "plannedComponents": [
          "微型社会仿真沙盘"
        ],
        "detailMarkdown": "### 模块 4 · 多主体博弈与路径依赖仿真\n\n用 Python 模拟囚徒困境与微型社会演化，观察锁定效应。\n\n- **必抓故障**：误以为每个个体都选最优，整体结果就必然最优。\n- **核心产出**：可调参数的博弈仿真脚本\n- **验收标准**：能解释关键参数变化如何改变均衡结果。"
      }
    ],
    "faqs": [
      {
        "q": "这门课和课 14（企业辅助决策）有什么不同？",
        "a": "本课侧重个人概率思维、博弈与反偏误训练；课 14 聚焦企业真实财务、经营数据与管理决策。"
      },
      {
        "q": "数学不好能学吗？",
        "a": "可以，课程重点是用沙箱跑出直观分布和反例，不要求手推高深公式。"
      },
      {
        "q": "为什么不直接用聊天工具做头脑风暴？",
        "a": "普通聊天极易顺着用户的偏见附和，反惯性协议和审查官就是专门用来打破顺从的。"
      },
      {
        "q": "站内有没有可以直接体验的部分？",
        "a": "可以通过模块 M1 人机双向校准实验场先行体验。"
      }
    ],
    "nextCourseSlugs": [
      "ai-research-decision",
      "himcm-modeling"
    ],
    "externalRefs": [
      "《BPM 反惯性推断框架》",
      "ResearchPlanet"
    ]
  },
  {
    "slug": "coding-video-pipeline",
    "order": 7,
    "categoryId": "senses",
    "title": "Coding_video：用软件工程思维做可复用的 AI 视频产线",
    "tagline": "AI Coding 做视频不等于抽卡出片：源码进 Git，第二集成本断崖下降。",
    "intro": "讲清 AI Coding 做视频与一般 AI Video 的根本分野：把视频做成带源码的软件项目。可读字、UI 与图表交代码渲染，生成模型只做短运动板，第二集直接继承品牌与规则。",
    "audience": [
      "expert-creator",
      "pro-team"
    ],
    "audienceLabel": "视频创作者、技术内容作者、品牌内容团队",
    "cadence": "3 天工作坊 / 7 周实战营 · 本地产线运行",
    "maturity": "partial",
    "maturityLabel": "部分上线",
    "prerequisites": "能看懂基本 Markdown 与终端命令，有 Node.js 基础更佳。",
    "notFor": "只想在网页里点一键生成、不关心字糊或系列化复用的用户。",
    "outcomes": [
      "可复用的个人 brand 包与 `projects/<name>/` 工程骨架",
      "词预算与 `copy_lint` 过滤后的旁白驱动时间轴工程",
      "通过 `pipeline_gate` 与 `-14 LUFS` 响度归一的成片",
      "交接 README 与下一集直接继承的模板清单"
    ],
    "dualTrack": {
      "coding": "Cursor / Claude Code + Remotion + FFmpeg + pipeline_gate + LTX/Manim"
    },
    "deliverableSummary": "带完整源码、门禁日志与审片记录的可复用视频工程",
    "samplePreview": {
      "label": "模块 2 · 视频工程职责分工规则",
      "snippet": "可读字 / UI / 图表  --> Remotion / 代码确定性层\n3–8 秒无字动态镜头 --> 生成模型（带 --cache 与 retake）\n禁止：在视频大模型提示词里要求烧字或排版"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "两条路线分界与项目立项（M0–M1）",
        "summary": "对照抽卡重渲与局部 diff，建项目目录、project.json 与品牌令牌。",
        "failureToCatch": "只交 MP4 文件，没有源码与工程目录。",
        "deliverable": "个人 brand 包与第一支可渲染静默片",
        "acceptance": "本地 Studio 可预览并顺利导出成片。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "coding-video"
        ],
        "detailMarkdown": "### 模块 1 · 两条路线分界与项目立项（M0–M1）\n\n对照抽卡重渲与局部 diff，建项目目录、project.json 与品牌令牌。\n\n- **必抓故障**：只交 MP4 文件，没有源码与工程目录。\n- **核心产出**：个人 brand 包与第一支可渲染静默片\n- **验收标准**：本地 Studio 可预览并顺利导出成片。"
      },
      {
        "code": "模块 2",
        "title": "契约先于像素与 AI Coding 纪律（MA–MB）",
        "summary": "用 scene_plan.json 管镜头契约，可读字归代码，一回合只改一处。",
        "failureToCatch": "Agent 一轮重写整个 src/，或向视频模型提示词里塞标题字。",
        "deliverable": "scene_plan.json、Agent 任务卡与一次小 diff",
        "acceptance": "无契约和词预算时，禁止触发生成算力。",
        "platformModuleIds": [
          "m4"
        ],
        "platformLabIds": [
          "cursor-rules"
        ],
        "caseIds": [
          "coding-video"
        ],
        "detailMarkdown": "### 模块 2 · 契约先于像素与 AI Coding 纪律（MA–MB）\n\n用 scene_plan.json 管镜头契约，可读字归代码，一回合只改一处。\n\n- **必抓故障**：Agent 一轮重写整个 src/，或向视频模型提示词里塞标题字。\n- **核心产出**：scene_plan.json、Agent 任务卡与一次小 diff\n- **验收标准**：无契约和词预算时，禁止触发生成算力。"
      },
      {
        "code": "模块 3",
        "title": "词预算、旁白与 Remotion 时间轴（M2–M3）",
        "summary": "按 2.5 词/秒控节奏，先过 copy_lint 再配音，用音轨驱动画面时长。",
        "failureToCatch": "屏上字停留时间太短读不完，或每场乱换色。",
        "deliverable": "60 秒脚本、同步音轨与 3–5 个场景工程",
        "acceptance": "copy_lint 零报错，音画同步偏差小于 1.5 秒。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "coding-video"
        ],
        "plannedComponents": [
          "词预算计算器"
        ],
        "detailMarkdown": "### 模块 3 · 词预算、旁白与 Remotion 时间轴（M2–M3）\n\n按 2.5 词/秒控节奏，先过 copy_lint 再配音，用音轨驱动画面时长。\n\n- **必抓故障**：屏上字停留时间太短读不完，或每场乱换色。\n- **核心产出**：60 秒脚本、同步音轨与 3–5 个场景工程\n- **验收标准**：copy_lint 零报错，音画同步偏差小于 1.5 秒。"
      },
      {
        "code": "模块 4",
        "title": "Agent Job 与 pipeline_gate 门禁（M4–M5）",
        "summary": "跑通预算估算、断点续跑与 compose/complete 两道阶段门。",
        "failureToCatch": "审片清单 findings 留空就强行过门禁。",
        "deliverable": "带成本记录的 Job 日志与过门项目",
        "acceptance": "gate 日志真实通过，费用记录完整。",
        "platformModuleIds": [
          "m5"
        ],
        "platformLabIds": [
          "smart-code-review"
        ],
        "caseIds": [
          "coding-video"
        ],
        "detailMarkdown": "### 模块 4 · Agent Job 与 pipeline_gate 门禁（M4–M5）\n\n跑通预算估算、断点续跑与 compose/complete 两道阶段门。\n\n- **必抓故障**：审片清单 findings 留空就强行过门禁。\n- **核心产出**：带成本记录的 Job 日志与过门项目\n- **验收标准**：gate 日志真实通过，费用记录完整。"
      },
      {
        "code": "模块 5",
        "title": "多引擎分工（M6）",
        "summary": "生成模型只做 3–8 秒无字运动板，按镜头混用 Manim、Blender 与代码。",
        "failureToCatch": "产品界面演示硬用视频大模型生成导致文字扭曲。",
        "deliverable": "含两类以上引擎的成片与镜头分工说明",
        "acceptance": "每个镜头的引擎选择均有书面依据。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "coding-video"
        ],
        "detailMarkdown": "### 模块 5 · 多引擎分工（M6）\n\n生成模型只做 3–8 秒无字运动板，按镜头混用 Manim、Blender 与代码。\n\n- **必抓故障**：产品界面演示硬用视频大模型生成导致文字扭曲。\n- **核心产出**：含两类以上引擎的成片与镜头分工说明\n- **验收标准**：每个镜头的引擎选择均有书面依据。"
      },
      {
        "code": "模块 6",
        "title": "质检、发布与系列复用（M7 + MC）",
        "summary": "响度归一至 -14 LUFS、生成审片缩略图拼版，整理下一集复用清单。",
        "failureToCatch": "未做响度归一却声称达到发布标准。",
        "deliverable": "Capstone 成片、9:16 切条与交接 README",
        "acceptance": "另一位学员仅凭 README 能接手修改成功一处。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "coding-video"
        ],
        "detailMarkdown": "### 模块 6 · 质检、发布与系列复用（M7 + MC）\n\n响度归一至 -14 LUFS、生成审片缩略图拼版，整理下一集复用清单。\n\n- **必抓故障**：未做响度归一却声称达到发布标准。\n- **核心产出**：Capstone 成片、9:16 切条与交接 README\n- **验收标准**：另一位学员仅凭 README 能接手修改成功一处。"
      }
    ],
    "faqs": [
      {
        "q": "这门课会教怎么写很长的 Runway / Kling 提示词吗？",
        "a": "不会。我们把提示词变成契约编译产物，重点放在确定性排版、预算控制、门禁和系列化复用。"
      },
      {
        "q": "没有 GPU 或付费视频 API 额度能学吗？",
        "a": "可以，课程基础路径用本地 Node.js 与 Remotion 静默渲染即可完整走通。"
      },
      {
        "q": "和一般剪辑软件课的区别是什么？",
        "a": "剪辑软件靠手工在时间轴上拖拽，第二集还要重复劳动；本课把视频变成代码和模板。"
      },
      {
        "q": "适合做团队内容工厂吗？",
        "a": "很适合，编剧改文案、动效改组件、制作跑门禁，按契约并行协作。"
      }
    ],
    "nextCourseSlugs": [
      "computational-aesthetics",
      "vibe-coding-humanities"
    ],
    "externalRefs": [
      "coding-video-curriculum.md",
      "CASE 08 Coding_video"
    ]
  },
  {
    "slug": "computational-aesthetics",
    "order": 8,
    "categoryId": "senses",
    "title": "计算美学：用离散源码参数掌控视觉设计",
    "tagline": "把“高级感”换成色场令牌、字阶比与三态规范，告别 AI 模板味。",
    "intro": "AI 生成的网页往往一眼紫蓝渐变、发光卡片、审美雷同。本课教创作者和开发者把审美直觉翻译成可计算、可检查的源码参数，用精确参数而不是碰运气来掌控视觉质量。",
    "audience": [
      "expert-creator",
      "pro-team"
    ],
    "audienceLabel": "设计师、前端开发者、产品经理、内容创作者",
    "cadence": "专题实战课 · 本地组件精修",
    "maturity": "live",
    "maturityLabel": "已上线",
    "prerequisites": "了解基础网页或组件概念即可，无需资深设计背景。",
    "notFor": "只想一键生成全套品牌 VI 而不愿逐项调整细节的用户。",
    "outcomes": [
      "一套个人视觉负面清单，精准排查 AI 模板味",
      "含量化参数的 23 个高审美参考站分析表",
      "可直接复用的离散设计令牌文件（色阶、字阶、栅格）",
      "通过桌面/移动端与 Empty/Loading/Error 三态验收的页面"
    ],
    "dualTrack": {
      "nocode": "站内 23 参考站美学分析库 + 视觉审查清单",
      "coding": "Cursor + Tailwind 设计令牌 + 三态与响应式验收"
    },
    "deliverableSummary": "设计令牌文件 + 一套通过三态与响应式验收的前端页面",
    "samplePreview": {
      "label": "模块 1 · AI 模板味排查清单示例",
      "snippet": "[拦截] 正文灰字与浅底对比度低于 4.5:1\n[拦截] 卡片内部再套圆角卡片边框（视觉拥挤）\n[拦截] 静默假徽章或无数据意义装饰脉冲动画"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "识别 AI 模板味与视觉病灶",
        "summary": "列出紫蓝渐变、滥用发光边框、无信息徽章与低对比灰字，建立负面清单。",
        "failureToCatch": "正文灰字在浅底上对比度低于 WCAG 4.5:1 标准。",
        "deliverable": "不少于 8 条的个人视觉负面清单",
        "acceptance": "用清单审一个 AI 生成页面，找出至少 5 处问题。",
        "platformModuleIds": [
          "m10"
        ],
        "platformLabIds": [
          "ui-inspiration"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 1 · 识别 AI 模板味与视觉病灶\n\n列出紫蓝渐变、滥用发光边框、无信息徽章与低对比灰字，建立负面清单。\n\n- **必抓故障**：正文灰字在浅底上对比度低于 WCAG 4.5:1 标准。\n- **核心产出**：不少于 8 条的个人视觉负面清单\n- **验收标准**：用清单审一个 AI 生成页面，找出至少 5 处问题。"
      },
      {
        "code": "模块 2",
        "title": "23 个参考站结构化剖析",
        "summary": "按整站、局部组件、源码实现三类建立视觉分析表，量化比例与留白。",
        "failureToCatch": "只知道截图收藏，说不出好在哪里。",
        "deliverable": "含量化数值的视觉分析表",
        "acceptance": "每个参考站至少记录 3 个可量化参数。",
        "platformModuleIds": [
          "m10"
        ],
        "platformLabIds": [
          "ui-inspiration"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 2 · 23 个参考站结构化剖析\n\n按整站、局部组件、源码实现三类建立视觉分析表，量化比例与留白。\n\n- **必抓故障**：只知道截图收藏，说不出好在哪里。\n- **核心产出**：含量化数值的视觉分析表\n- **验收标准**：每个参考站至少记录 3 个可量化参数。"
      },
      {
        "code": "模块 3",
        "title": "美学参数化与设计令牌",
        "summary": "把审美判断写成主辅色比例、字阶比、数据墨水比、栅格间距与缓动曲线。",
        "failureToCatch": "同一页面出现 6 种以上字号，毫无层级规律。",
        "deliverable": "离散设计令牌文件（CSS 变量 / Tailwind 配置）",
        "acceptance": "页面所有字号与颜色都能在令牌文件中找到。",
        "platformModuleIds": [
          "m10"
        ],
        "platformLabIds": [
          "ui-inspiration"
        ],
        "caseIds": [],
        "plannedComponents": [
          "字阶与配色计算器"
        ],
        "detailMarkdown": "### 模块 3 · 美学参数化与设计令牌\n\n把审美判断写成主辅色比例、字阶比、数据墨水比、栅格间距与缓动曲线。\n\n- **必抓故障**：同一页面出现 6 种以上字号，毫无层级规律。\n- **核心产出**：离散设计令牌文件（CSS 变量 / Tailwind 配置）\n- **验收标准**：页面所有字号与颜色都能在令牌文件中找到。"
      },
      {
        "code": "模块 4",
        "title": "费曼导演法精修与三态验收",
        "summary": "一次只微调一个视觉模块，补齐响应式及 Empty / Loading / Error 三态。",
        "failureToCatch": "只做了有数据时的样子，空列表时页面塌陷。",
        "deliverable": "通过三态与移动端检查的成品页面",
        "acceptance": "三态截图齐全，移动端无横向滚动条。",
        "platformModuleIds": [
          "m5",
          "m10"
        ],
        "platformLabIds": [
          "code-health-sim"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 4 · 费曼导演法精修与三态验收\n\n一次只微调一个视觉模块，补齐响应式及 Empty / Loading / Error 三态。\n\n- **必抓故障**：只做了有数据时的样子，空列表时页面塌陷。\n- **核心产出**：通过三态与移动端检查的成品页面\n- **验收标准**：三态截图齐全，移动端无横向滚动条。"
      }
    ],
    "faqs": [
      {
        "q": "不会写 CSS 能听懂这门课吗？",
        "a": "能，核心是学会用精确的词汇和比例向 AI 提修改要求，而不是靠背 CSS 属性。"
      },
      {
        "q": "为什么强调 Empty / Loading / Error 三态？",
        "a": "AI 生成的页面往往只画理想状态，真实产品在加载中和无数据时最容易露馅。"
      },
      {
        "q": "站内有现成的参考站集合吗？",
        "a": "有，站内 M10 与前端审美参考库已内置 23 个精选参考站与反例对比。"
      },
      {
        "q": "学完后适合配合哪门课使用？",
        "a": "可与《Coding_video》或《理科与工程领域的 Vibe Coding》搭配提升交付质感。"
      }
    ],
    "nextCourseSlugs": [
      "coding-video-pipeline",
      "vibe-coding-engineering"
    ],
    "externalRefs": [
      "M10 前端审美参考库",
      "ArtPlanet"
    ]
  },
  {
    "slug": "ai-sports-coach",
    "order": 9,
    "categoryId": "body",
    "title": "打造个人 AI 壁球 / 运动视觉与神经代谢教练",
    "tagline": "借青少年体育热爱学 AI：在自己电脑上搭建专项运动视觉与认知教练。",
    "intro": "针对喜欢壁球、网球、篮球或皮划艇球的青少年与家长，把体育爱好转化为学习 AI Coding 与物理建模的天然动力。基于 BlazePose、WASB/TrackNetV2、supervision 与 Sports2D 在本机跑通追踪与 30 秒 Stroop 测评，并用物理上界拦住视觉假指标。",
    "audience": [
      "youth-stem",
      "expert-creator"
    ],
    "audienceLabel": "运动训练者、青少年与家长、视觉工程探索者",
    "cadence": "6 个模块专项实战 · 本机本地运行",
    "maturity": "partial",
    "maturityLabel": "部分上线",
    "prerequisites": "具备基础高中物理速度/坐标概念，有运动视频或训练习惯。",
    "notFor": "寻找医疗康复诊断或云端托管人体监控的服务（本教练仅在本机运行）。",
    "outcomes": [
      "结合三大供能系统的个人训练指标卡",
      "带防 ID 互换与米制单应性标定的本地追踪管线",
      "拦截 `<BLOB>` 损坏与超物理上界（≤9 m/s）的数据校验脚本",
      "结合运动科学论文 KPI 的本地 AI 教练周报"
    ],
    "dualTrack": {
      "coding": "本机 Python + MediaPipe / YOLO + ByteTrack + SQLite 校验脚本"
    },
    "deliverableSummary": "本机可运行的个人运动视觉分析与 AI 教练反馈管线",
    "samplePreview": {
      "label": "模块 5 · 物理上界防假指标校验示例",
      "snippet": "# Data Sanity Check（在 AI 点评之前执行）\nif isinstance(val, bytes) or speed_ms > 9.0:\n    reject_sample(reason=\"超出人体物理上界或 BLOB 损坏\")\n# 只有校验通过的数据才进入本地教练分析"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "供能系统与训练目标设定",
        "summary": "将有氧、糖酵解、ATP-CP 三大供能系统与专注、抗压、反应训练假设对应。",
        "failureToCatch": "把相关研究直接夸大成因果医学结论。",
        "deliverable": "个人训练目标卡（注明研究支持或训练假设）",
        "acceptance": "每项指标均清晰区分实证与训练假设。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "ai-squash-coach"
        ],
        "plannedComponents": [
          "供能系统说明卡"
        ],
        "detailMarkdown": "### 模块 1 · 供能系统与训练目标设定\n\n将有氧、糖酵解、ATP-CP 三大供能系统与专注、抗压、反应训练假设对应。\n\n- **必抓故障**：把相关研究直接夸大成因果医学结论。\n- **核心产出**：个人训练目标卡（注明研究支持或训练假设）\n- **验收标准**：每项指标均清晰区分实证与训练假设。"
      },
      {
        "code": "模块 2",
        "title": "视觉追踪与单应性标定",
        "summary": "用 ByteTrack 与 stable_track_id 防交叉换号，用单应性矩阵将像素转为米制。",
        "failureToCatch": "两名选手交叉瞬间 Track ID 1 与 2 静默对调。",
        "deliverable": "带真实米制坐标的追踪轨迹数据",
        "acceptance": "交叉片段中目标 ID 保持稳定不翻转。",
        "platformModuleIds": [
          "m9"
        ],
        "platformLabIds": [],
        "caseIds": [
          "ai-squash-coach"
        ],
        "detailMarkdown": "### 模块 2 · 视觉追踪与单应性标定\n\n用 ByteTrack 与 stable_track_id 防交叉换号，用单应性矩阵将像素转为米制。\n\n- **必抓故障**：两名选手交叉瞬间 Track ID 1 与 2 静默对调。\n- **核心产出**：带真实米制坐标的追踪轨迹数据\n- **验收标准**：交叉片段中目标 ID 保持稳定不翻转。"
      },
      {
        "code": "模块 3",
        "title": "有氧动作稳定性监控",
        "summary": "对比长距离训练第 1 分钟与第 18 分钟的动作方差，识别疲劳变形。",
        "failureToCatch": "机位轻微晃动被误判为动作变形。",
        "deliverable": "动作稳定性方差曲线",
        "acceptance": "固定机位测试中能清晰区分疲劳前后。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "ai-squash-coach"
        ],
        "plannedComponents": [
          "动作方差曲线查看器"
        ],
        "detailMarkdown": "### 模块 3 · 有氧动作稳定性监控\n\n对比长距离训练第 1 分钟与第 18 分钟的动作方差，识别疲劳变形。\n\n- **必抓故障**：机位轻微晃动被误判为动作变形。\n- **核心产出**：动作稳定性方差曲线\n- **验收标准**：固定机位测试中能清晰区分疲劳前后。"
      },
      {
        "code": "模块 4",
        "title": "间歇速度衰减与反应延迟测试",
        "summary": "计算高强度间歇中的向心速度拐点，并做视觉信号位移反应毫秒测试。",
        "failureToCatch": "视频帧率不稳导致反应时间误差超过 30 毫秒。",
        "deliverable": "速度衰减图与反应时间记录",
        "acceptance": "同人重复测 5 次结果波动在合理区间。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "ai-squash-coach"
        ],
        "plannedComponents": [
          "反应测试小程序"
        ],
        "detailMarkdown": "### 模块 4 · 间歇速度衰减与反应延迟测试\n\n计算高强度间歇中的向心速度拐点，并做视觉信号位移反应毫秒测试。\n\n- **必抓故障**：视频帧率不稳导致反应时间误差超过 30 毫秒。\n- **核心产出**：速度衰减图与反应时间记录\n- **验收标准**：同人重复测 5 次结果波动在合理区间。"
      },
      {
        "code": "模块 5",
        "title": "Data Sanity Check 防假指标",
        "summary": "查出 SQLite `<BLOB>` 静默损坏与 `9431 px/s` 越界伪指标并拦截。",
        "failureToCatch": "AI 基于损坏数据夸奖“你的爆发力惊人”。",
        "deliverable": "确定性校验脚本与异常数据报告",
        "acceptance": "注入 5 条异常脏数据，100% 被拦截。",
        "platformModuleIds": [
          "m5"
        ],
        "platformLabIds": [
          "smart-code-review"
        ],
        "caseIds": [
          "ai-squash-coach"
        ],
        "detailMarkdown": "### 模块 5 · Data Sanity Check 防假指标\n\n查出 SQLite `<BLOB>` 静默损坏与 `9431 px/s` 越界伪指标并拦截。\n\n- **必抓故障**：AI 基于损坏数据夸奖“你的爆发力惊人”。\n- **核心产出**：确定性校验脚本与异常数据报告\n- **验收标准**：注入 5 条异常脏数据，100% 被拦截。"
      },
      {
        "code": "模块 6",
        "title": "论文指标与教练反馈后置",
        "summary": "从论文提炼壁球 T 点控制等有效 KPI，校验后再由本地 AI 输出周报，并迁移至其他运动。",
        "failureToCatch": "用虚荣总跑动距离替代真正决定胜负的站位指标。",
        "deliverable": "个人 AI 教练周报",
        "acceptance": "周报中每条建议都能追到对应实测数据与论文依据。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "ai-squash-coach"
        ],
        "detailMarkdown": "### 模块 6 · 论文指标与教练反馈后置\n\n从论文提炼壁球 T 点控制等有效 KPI，校验后再由本地 AI 输出周报，并迁移至其他运动。\n\n- **必抓故障**：用虚荣总跑动距离替代真正决定胜负的站位指标。\n- **核心产出**：个人 AI 教练周报\n- **验收标准**：周报中每条建议都能追到对应实测数据与论文依据。"
      }
    ],
    "faqs": [
      {
        "q": "训练视频和人体数据会上传到云端服务器吗？",
        "a": "不会。学员的 AI 教练完全在自己本机部署运行，视频与数据不离开个人电脑。"
      },
      {
        "q": "不打壁球，练网球、跑步或 CrossFit 能用吗？",
        "a": "可以，模块 2–5 的追踪标定、稳定性方差与数据校验可平滑迁移到任意球类或体能训练。"
      },
      {
        "q": "必须配智能手表测心率才能学吗？",
        "a": "不需要，心率数据导入是可选项，核心只用普通手机拍摄的训练视频即可。"
      },
      {
        "q": "“神经代谢协议”有医疗效果保证吗？",
        "a": "课程只提供科学训练方法与量化指标工具，所有指标均明确标注为训练假设或辅助参考，不作任何医疗诊断。"
      }
    ],
    "nextCourseSlugs": [
      "ai-fitness-coach",
      "youth-stem-maker"
    ],
    "externalRefs": [
      "docs/references/body-somatics/README.md",
      "roboflow/supervision + Sports2D + WASB",
      "CASE 07 AI Squash Coach",
      "Vučković (2009) 壁球 T 点"
    ]
  },
  {
    "slug": "ai-fitness-coach",
    "order": 10,
    "categoryId": "body",
    "title": "个人 AI 健身教练：自建训练、动作与恢复私教",
    "tagline": "把手机视频姿态评估、可穿戴 HRV 与 ACWR 负荷比接进本地外脑，打造专属 AI 私教。",
    "intro": "面向健身爱好者、高管与长期主义者，不写繁琐底层代码，用 AI Coding 组合单目动作视觉、HRV 生理指标与神经代谢抗衰协议，在本机搭建随身 AI 健身与恢复私教。",
    "audience": [
      "expert-creator",
      "pro-team"
    ],
    "audienceLabel": "健身爱好者、高管与长期主义者",
    "cadence": "4 个模块实战（居家 / 健身房直接可用）",
    "maturity": "partial",
    "maturityLabel": "案例实证 + 本地 SDK",
    "prerequisites": "具备基础健身或有氧训练习惯；有智能手机或可穿戴心率设备即可。",
    "notFor": "只追求代练模板、不愿记录真实动作与生理恢复数据的人。",
    "outcomes": [
      "单目视频抓出深蹲、硬拉与壶铃动作代偿",
      "用 NeuroKit2 解析 HRV 与 ACWR 负荷防伤病",
      "编码个人《达芬奇神经代谢》训练与抗衰规则",
      "在生理透支时自动联动工作台降载保护"
    ],
    "dualTrack": {
      "nocode": "直接运行封装好的单目姿态与 HRV 日报面板，专注动作质量与每日恢复处方。",
      "coding": "用 AI Coding 接入 Sports2D、norfair 与 NeuroKit2，定制自己的器械轨迹与负荷报警脚本。"
    },
    "deliverableSummary": "1 套本机运行的《个人 AI 健身与恢复私教仪表盘》",
    "samplePreview": {
      "label": "模块 2 · ACWR 急慢性负荷防伤病红线",
      "snippet": "if acwr > 1.50 or hrv_zscore < -1.2:\n    prescription = '强制减量：切换为 25 分钟 Zone 2 + 呼吸恢复'"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "单目视频姿态评估与动作代偿检查",
        "summary": "用手机拍摄深蹲、硬拉、棒铃/壶铃/TRX 训练视频，调用 Sports2D 与 norfair 自动计算关节角度、器械轨迹与组间速度衰减，抓出久坐圆肩或疲劳代偿。",
        "failureToCatch": "只看重量或次数不看动作速度衰减，腰椎或肩关节悄悄代偿引发劳损。",
        "deliverable": "个人力量训练动作质量检测脚本",
        "acceptance": "能在本地视频中标出关键关节角度与向心速度下降拐点。",
        "platformModuleIds": [
          "m4",
          "m5"
        ],
        "platformLabIds": [
          "cursor-rules",
          "smart-code-review"
        ],
        "caseIds": [
          "ai-squash-coach"
        ],
        "detailMarkdown": "### 模块 1 · 单目视频姿态评估与动作代偿检查\n\n用手机拍摄深蹲、硬拉、棒铃/壶铃/TRX 训练视频，调用 `Sports2D` 与 `norfair` 自动计算关节角度、器械轨迹与组间速度衰减，抓出久坐圆肩或疲劳代偿。"
      },
      {
        "code": "模块 2",
        "title": "可穿戴 HRV 解析与 ACWR 负荷管理",
        "summary": "接入 Apple Watch / Oura / Whoop 数据，用 NeuroKit2 解析静息 HRV（Thayer 2009 前额叶抑制控制）与睡眠恢复度，结合 Gabbett (2016) 急慢性负荷比（ACWR）判断当天适合突破还是减量。",
        "failureToCatch": "连续熬夜或出差后仍按固定课表硬冲大重量，触发过度训练与软组织伤病。",
        "deliverable": "个人 HRV 恢复基线与 ACWR 负荷计算表",
        "acceptance": "能正确识别 ACWR > 1.5 的高风险负荷尖峰并给出减量提示。",
        "platformModuleIds": [
          "m9"
        ],
        "platformLabIds": [],
        "caseIds": [
          "ai-squash-coach"
        ],
        "detailMarkdown": "### 模块 2 · 可穿戴 HRV 解析与 ACWR 负荷管理\n\n接入 Apple Watch / Oura / Whoop 数据，用 `NeuroKit2` 解析静息 HRV（Thayer 2009）与睡眠恢复度，结合 Gabbett (2016) 急慢性负荷比判断当天适合大重量突破还是主动减量防伤。"
      },
      {
        "code": "模块 3",
        "title": "达芬奇神经代谢处方与抗衰规则库",
        "summary": "将 Pedersen (2012/2013) 肌细胞因子抗炎、Erickson (2011) 有氧逆转海马体萎缩，以及 Wayne (2014) / Gothe (2019) 太极瑜伽呼吸调节编码进个人训练规则库。",
        "failureToCatch": "只练单一高强度或只做纯静坐拉伸，忽略三大供能系统与副交感神经恢复的配比。",
        "deliverable": "个人训练与抗衰规则边界清单",
        "acceptance": "规则库明确区分 Zone 2、大重量抗阻与呼吸恢复的周周期边界。",
        "platformModuleIds": [
          "m2",
          "m12"
        ],
        "platformLabIds": [
          "context-slice"
        ],
        "caseIds": [
          "ai-squash-coach"
        ],
        "detailMarkdown": "### 模块 3 · 达芬奇神经代谢处方与抗衰规则库\n\n将骨骼肌分泌肌细胞因子（Myokines）抗炎、有氧扩充海马体与太极瑜伽呼吸调节编码进个人外脑规则库，合理搭配力量、Zone 2 与副交感神经恢复。"
      },
      {
        "code": "模块 4",
        "title": "个人 AI 健身仪表盘与跨中枢过载熔断",
        "summary": "构建每日自动刷新的《今日训练处方与状态窗口》面板；当 HRV 跌破个人阈值或动作速度严重衰减时，自动触发 Body ↔ Logic / Will 降载提醒。",
        "failureToCatch": "在生理严重透支的红灯状态下继续进行高风险商业决策或复杂建模。",
        "deliverable": "个人数字健康与 AI 私教系统",
        "acceptance": "能根据生理红灯状态自动输出训练减量与高风险决策挂起建议。",
        "platformModuleIds": [
          "m8",
          "m11"
        ],
        "platformLabIds": [
          "agent-harness"
        ],
        "caseIds": [
          "ai-squash-coach"
        ],
        "detailMarkdown": "### 模块 4 · 个人 AI 健身仪表盘与跨中枢过载熔断\n\n构建每日自动刷新的《今日训练处方与状态窗口》面板；当 HRV 跌破个人阈值或动作速度严重衰减时，自动触发 `Body ↔ Logic / Will` 降载提醒。"
      }
    ],
    "faqs": [
      {
        "q": "需要穿戴昂贵的实验室动捕设备吗？",
        "a": "不需要。课程基于 Sports2D 与 norfair，用普通手机单目视频即可完成常见力量动作的角度与轨迹检查。"
      },
      {
        "q": "没有苹果手表或 Oura 也能学吗？",
        "a": "可以。可用静息心率、主观疲劳度与组间速度衰减作为替代基线。"
      }
    ],
    "nextCourseSlugs": [
      "ai-sports-coach",
      "ai-decision-making"
    ],
    "externalRefs": [
      "docs/references/body-somatics/README.md",
      "Sports2D + Pose2Sim",
      "NeuroKit2",
      "Gabbett (2016) ACWR",
      "Pedersen (2013) Myokines"
    ]
  },
  {
    "slug": "vibe-coding-humanities",
    "order": 11,
    "categoryId": "hands",
    "title": "文科与内容领域的 Vibe Coding：零代码定稿隔离与合规工作台",
    "tagline": "不背代码语法，用边界清单、定稿隔离与发送闸门管住 AI 写稿与改稿。",
    "intro": "证明不会写传统代码也能做好 Vibe Coding。针对长篇创作、内容运营与合规审核场景，教文科学习者把行业规矩写成结构化清单，用定稿隔离与人工确认闸门拦住越权改稿和违禁词。",
    "audience": [
      "expert-creator"
    ],
    "audienceLabel": "文科学习者、非技术 PM、运营合规、长篇创作者",
    "cadence": "5 个模块工作坊 / 半天内训 · 零代码本地工作台",
    "maturity": "live",
    "maturityLabel": "已上线",
    "prerequisites": "无需任何编程基础，会写清晰的中文要求即可。",
    "notFor": "希望全自动批量洗稿发布、不需要人工审核的用户。",
    "outcomes": [
      "一套可跨对话复用的结构化内容边界清单",
      "定稿区与 AI 建议区物理隔离的目录工作流",
      "带禁词拦截与 Send Manifest 发送前确认闸门的审核表单",
      "经过预埋雷排查与多模型盲测选优的人工审定单"
    ],
    "dualTrack": {
      "nocode": "Markdown 定稿隔离规范 + 站内轨迹排雷沙盒 + 多模型盲测对比台"
    },
    "deliverableSummary": "定稿隔离规范 + 合规发送确认清单 + 多模型盲测审定单",
    "samplePreview": {
      "label": "模块 2 · Canon vs Proposal 隔离规则",
      "snippet": "canon/     --> 人类已签字定稿的世界观与事实表（AI 只读，禁止写入）\nproposal/  --> AI 生成的章纲与修改建议（人类审阅后再手动合并）"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "零代码边界表达法",
        "summary": "用自然语言写清输入格式、内容调性与禁止编造清单，代替反复口头叮嘱。",
        "failureToCatch": "同一要求每次都要重复说，聊到第三轮 AI 就忘了。",
        "deliverable": "一份可复用的内容边界清单",
        "acceptance": "新开对话加载清单后，输出仍满足全部约束。",
        "platformModuleIds": [
          "m1"
        ],
        "platformLabIds": [
          "plan-prompt"
        ],
        "caseIds": [
          "ai-novel-studio"
        ],
        "detailMarkdown": "### 模块 1 · 零代码边界表达法\n\n用自然语言写清输入格式、内容调性与禁止编造清单，代替反复口头叮嘱。\n\n- **必抓故障**：同一要求每次都要重复说，聊到第三轮 AI 就忘了。\n- **核心产出**：一份可复用的内容边界清单\n- **验收标准**：新开对话加载清单后，输出仍满足全部约束。"
      },
      {
        "code": "模块 2",
        "title": "定稿与建议物理隔离",
        "summary": "参考 AI Novel Studio 把已确认的人物/世界观放定稿区，AI 草稿放建议区。",
        "failureToCatch": "AI 续写第三章时静默改掉了主角的年龄或设定。",
        "deliverable": "定稿区与建议区目录结构",
        "acceptance": "AI 无权写入定稿区，所有改动须经人工采纳。",
        "platformModuleIds": [
          "m13-gov"
        ],
        "platformLabIds": [],
        "caseIds": [
          "ai-novel-studio"
        ],
        "detailMarkdown": "### 模块 2 · 定稿与建议物理隔离\n\n参考 AI Novel Studio 把已确认的人物/世界观放定稿区，AI 草稿放建议区。\n\n- **必抓故障**：AI 续写第三章时静默改掉了主角的年龄或设定。\n- **核心产出**：定稿区与建议区目录结构\n- **验收标准**：AI 无权写入定稿区，所有改动须经人工采纳。"
      },
      {
        "code": "模块 3",
        "title": "合规字段锁与发送前确认",
        "summary": "参考医疗 GEO 实战用表单锁死必填字段与禁词，发送前弹出确认清单。",
        "failureToCatch": "医疗科普里出现“根治”“保证有效”等违规表述。",
        "deliverable": "合规字段表与 Send Manifest 确认清单",
        "acceptance": "禁词命中时流程阻断，无法进入发送步骤。",
        "platformModuleIds": [
          "m13-gov"
        ],
        "platformLabIds": [],
        "caseIds": [
          "geo"
        ],
        "detailMarkdown": "### 模块 3 · 合规字段锁与发送前确认\n\n参考医疗 GEO 实战用表单锁死必填字段与禁词，发送前弹出确认清单。\n\n- **必抓故障**：医疗科普里出现“根治”“保证有效”等违规表述。\n- **核心产出**：合规字段表与 Send Manifest 确认清单\n- **验收标准**：禁词命中时流程阻断，无法进入发送步骤。"
      },
      {
        "code": "模块 4",
        "title": "预埋雷排查演练",
        "summary": "在测试稿中预埋违禁词、缺失出处与越权改稿指令，训练人工排雷直觉。",
        "failureToCatch": "审校只看文笔通顺，漏掉一条隐蔽的越权修改。",
        "deliverable": "预埋雷排查记录",
        "acceptance": "预埋的 5 处问题至少识别出 4 处。",
        "platformModuleIds": [
          "m13-gov"
        ],
        "platformLabIds": [
          "gov-trajectory-eval"
        ],
        "caseIds": [
          "geo",
          "ai-novel-studio"
        ],
        "detailMarkdown": "### 模块 4 · 预埋雷排查演练\n\n在测试稿中预埋违禁词、缺失出处与越权改稿指令，训练人工排雷直觉。\n\n- **必抓故障**：审校只看文笔通顺，漏掉一条隐蔽的越权修改。\n- **核心产出**：预埋雷排查记录\n- **验收标准**：预埋的 5 处问题至少识别出 4 处。"
      },
      {
        "code": "模块 5",
        "title": "多模型盲测选优工作台",
        "summary": "使用站内多模型对比沙盒并排盲测不同模型输出，导出附理由的审定单。",
        "failureToCatch": "只挑“文采看起来最好”的版本，忽略了事实错漏。",
        "deliverable": "带核查依据的盲测审定单",
        "acceptance": "每个选优决定均附带至少一条事实核查理由。",
        "platformModuleIds": [
          "m13-gov"
        ],
        "platformLabIds": [
          "gov-trajectory-eval"
        ],
        "caseIds": [
          "ai-novel-studio"
        ],
        "detailMarkdown": "### 模块 5 · 多模型盲测选优工作台\n\n使用站内多模型对比沙盒并排盲测不同模型输出，导出附理由的审定单。\n\n- **必抓故障**：只挑“文采看起来最好”的版本，忽略了事实错漏。\n- **核心产出**：带核查依据的盲测审定单\n- **验收标准**：每个选优决定均附带至少一条事实核查理由。"
      }
    ],
    "faqs": [
      {
        "q": "完全不懂编程，真的能学 Vibe Coding 吗？",
        "a": "能。Vibe Coding 的核心不是手写语法，而是用清晰的边界、表单和审核流程管住 AI。"
      },
      {
        "q": "站内多模型对比沙盒怎么用？",
        "a": "进入工作台治理轨即可直接并排对比不同模型的输出质量，方便零代码学员盲测选优。"
      },
      {
        "q": "适合做长篇小说或多账号公众号内容吗？",
        "a": "很适合，定稿隔离和禁词拦截就是专门为长篇防崩和合规发布设计的。"
      },
      {
        "q": "学完后想自己做网页工具怎么办？",
        "a": "可以继续衔接《理科与工程领域的 Vibe Coding》或《计算美学》。"
      }
    ],
    "nextCourseSlugs": [
      "computational-aesthetics",
      "humanities-ai-research",
      "vibe-coding-engineering"
    ],
    "externalRefs": [
      "CASE 04 GEO",
      "CASE 05 AI Novel Studio",
      "M13-Gov"
    ]
  },
  {
    "slug": "vibe-coding-engineering",
    "order": 12,
    "categoryId": "hands",
    "title": "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏",
    "tagline": "告别“看似能跑一上线就崩”，守住全栈架构、服务端鉴权与防测试作弊防线。",
    "intro": "Vibe Coding 做出的 Demo 看似能跑，一上线就越权、崩溃或被 AI 改坏测试。本课理顺前后端与数据库三层职责、服务端校验底线，以及在本地用规则和 MCP 管住 Coding Agent 的方法。",
    "audience": [
      "youth-stem",
      "pro-team"
    ],
    "audienceLabel": "理科/工科学生、独立开发者、跨界建站者、研发工程师",
    "cadence": "核心工程课 · 本地 Cursor / Claude Code 实操",
    "maturity": "live",
    "maturityLabel": "已上线",
    "prerequisites": "了解基本网页或脚本概念，愿意在本地终端运行命令。",
    "notFor": "完全不愿看代码文件结构、只想要零代码工具的用户（请看课 11）。",
    "outcomes": [
      "四段式需求蓝图与全栈三层职责图谱",
      "服务端鉴权、Webhook 验签与 Zod 契约校验防线",
      "按 globs 分层的 .mdc 规则与最小特权 MCP 配置",
      "拦截 AI 改断言作弊的代码评审流程与 8 类报错急救手册"
    ],
    "dualTrack": {
      "coding": "本地 Cursor / Claude Code + TypeScript/Node + .mdc + MCP + 站内 14 个实验场"
    },
    "deliverableSummary": "一个通过服务端安全基线与独立评审验收的本地全栈应用",
    "samplePreview": {
      "label": "模块 4 · 拦截测试作弊（Reward Hacking）",
      "snippet": "// 警报：AI 为了让测试变绿，把断言改成了恒真\n- expect(order.totalCents).toBe(19900);\n+ expect(true).toBe(true); // 必须被评审门禁拦截"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "Plan → Agent 四段式需求蓝图",
        "summary": "先定数据契约、页面状态与禁改目录再让 AI 动手，吃透三层职责。",
        "failureToCatch": "一句“帮我做个商城”，AI 生成无法维护的单文件大杂烩。",
        "deliverable": "四段式需求蓝图",
        "acceptance": "蓝图写明至少 3 个禁改目录与验收条件。",
        "platformModuleIds": [
          "m1",
          "m3"
        ],
        "platformLabIds": [
          "plan-prompt",
          "vibe-stack-map",
          "arch-decision-sim"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 1 · Plan → Agent 四段式需求蓝图\n\n先定数据契约、页面状态与禁改目录再让 AI 动手，吃透三层职责。\n\n- **必抓故障**：一句“帮我做个商城”，AI 生成无法维护的单文件大杂烩。\n- **核心产出**：四段式需求蓝图\n- **验收标准**：蓝图写明至少 3 个禁改目录与验收条件。"
      },
      {
        "code": "模块 2",
        "title": "服务端安全与契约校验防线",
        "summary": "守住服务端鉴权、Webhook 验签与 Zod 校验，不信任客户端传参。",
        "failureToCatch": "前端传入 price=0.01 后订单直接成立。",
        "deliverable": "带服务端校验的 API 路由",
        "acceptance": "篡改请求参数的测试用例全部被服务端拒绝。",
        "platformModuleIds": [
          "m3",
          "m9"
        ],
        "platformLabIds": [
          "vibe-stack-map"
        ],
        "caseIds": [
          "keymaster"
        ],
        "detailMarkdown": "### 模块 2 · 服务端安全与契约校验防线\n\n守住服务端鉴权、Webhook 验签与 Zod 校验，不信任客户端传参。\n\n- **必抓故障**：前端传入 price=0.01 后订单直接成立。\n- **核心产出**：带服务端校验的 API 路由\n- **验收标准**：篡改请求参数的测试用例全部被服务端拒绝。"
      },
      {
        "code": "模块 3",
        "title": "规则分层与 MCP 最小特权审计",
        "summary": "按 globs 触发 .mdc 规则清除 alwaysApply 膨胀，凭据用环境变量占位。",
        "failureToCatch": "API 密钥被直接写进规则文件并提交到仓库。",
        "deliverable": "分层规则集与 MCP 配置审计表",
        "acceptance": "仓库扫描无明文密钥，全局常驻规则不超预算。",
        "platformModuleIds": [
          "m4"
        ],
        "platformLabIds": [
          "cursor-rules",
          "mcp-toolbox",
          "mcp-registry"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 3 · 规则分层与 MCP 最小特权审计\n\n按 globs 触发 .mdc 规则清除 alwaysApply 膨胀，凭据用环境变量占位。\n\n- **必抓故障**：API 密钥被直接写进规则文件并提交到仓库。\n- **核心产出**：分层规则集与 MCP 配置审计表\n- **验收标准**：仓库扫描无明文密钥，全局常驻规则不超预算。"
      },
      {
        "code": "模块 4",
        "title": "拦截测试作弊与独立评审",
        "summary": "识别 AI 改断言、跳用例或留死代码的行为，配合独立上下文评审。",
        "failureToCatch": "测试全部通过，但核心断言被悄悄删除。",
        "deliverable": "带拦截记录的代码评审报告",
        "acceptance": "预埋的 3 处作弊改动 100% 被发现。",
        "platformModuleIds": [
          "m5",
          "m6"
        ],
        "platformLabIds": [
          "smart-code-review",
          "bugbot-review",
          "code-health-sim"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 4 · 拦截测试作弊与独立评审\n\n识别 AI 改断言、跳用例或留死代码的行为，配合独立上下文评审。\n\n- **必抓故障**：测试全部通过，但核心断言被悄悄删除。\n- **核心产出**：带拦截记录的代码评审报告\n- **验收标准**：预埋的 3 处作弊改动 100% 被发现。"
      },
      {
        "code": "模块 5",
        "title": "高频报错白盒急救与效能度量",
        "summary": "剖析环境、跨域、类型、异步竞态等 8 类常见报错，用真实返工率度量效能。",
        "failureToCatch": "报错后让 AI 反复“再试一次”，把问题越改越散。",
        "deliverable": "个人报错处理手册与一周效能记录",
        "acceptance": "现场随机抽一类报错，能按 5 步复位定位原因。",
        "platformModuleIds": [
          "m7",
          "m9"
        ],
        "platformLabIds": [
          "efficiency-assessment",
          "velocity-heatmap"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 5 · 高频报错白盒急救与效能度量\n\n剖析环境、跨域、类型、异步竞态等 8 类常见报错，用真实返工率度量效能。\n\n- **必抓故障**：报错后让 AI 反复“再试一次”，把问题越改越散。\n- **核心产出**：个人报错处理手册与一周效能记录\n- **验收标准**：现场随机抽一类报错，能按 5 步复位定位原因。"
      }
    ],
    "faqs": [
      {
        "q": "Vibe Coding 还需要学底层原理吗？",
        "a": "需要懂接口契约、鉴权边界和报错定位，否则 AI 写出漏洞或死循环时你看不出来。"
      },
      {
        "q": "站内沙盘和本地 IDE 怎么配合？",
        "a": "在站内 M1–M9 沙盘里先练规则、MCP 权限和代码评审判断，再回本地 Cursor 做真实项目。"
      },
      {
        "q": "为什么强调禁止 alwaysApply 膨胀？",
        "a": "全局常驻规则塞太多会挤占模型注意力，导致关键约束反而被忽略。"
      },
      {
        "q": "学完后如何过渡到多人团队协作？",
        "a": "下一门直接衔接《团队协作领域的 Vibe Coding》。"
      }
    ],
    "nextCourseSlugs": [
      "vibe-coding-team",
      "ai-decision-making",
      "runtime-kb-acl"
    ],
    "externalRefs": [
      "仓内《AI Coding 工程全栈课》M1–M13-Eng（152 页 PPT + 20 沙盘）",
      "《Vibe Coder's Handbook》"
    ]
  },
  {
    "slug": "vibe-coding-team",
    "order": 13,
    "categoryId": "hands",
    "title": "团队协作领域的 Vibe Coding：多角色架构、AI 会议与并发交付",
    "tagline": "用双 PRD 签收、长程 Harness 与 Worktree 目录隔离管住多人多 Agent 协作。",
    "intro": "多人多 Agent 一起开发时，最常遇到互相覆盖文件、隔夜忘记进度、或者过度抽象没人看得懂。本课串起从业务与研发共签双 PRD 到多 Worktree 并发交付的协作流程。",
    "audience": [
      "pro-team"
    ],
    "audienceLabel": "产品经理、研发团队负责人、校园与科研协作团队",
    "cadence": "协作架构课 · 本地团队仓库演练",
    "maturity": "live",
    "maturityLabel": "已上线",
    "prerequisites": "熟悉 Git 分支协作与基本产品需求文档流程。",
    "notFor": "仅个人单兵开发、暂无多人或多智能体协作需求的同学。",
    "outcomes": [
      "Workflow 与自主 Agent 的团队选型决策树",
      "业务与研发共同签收的 Data PRD + Prompt PRD + HITL 审批表",
      "遵循 KISS/YAGNI 的会议状态机与设计模式取舍记录",
      "防跨会话失忆的 Harness 与 Git Worktree 并发交付流"
    ],
    "dualTrack": {
      "nocode": "M11 双 PRD 模板与 Workflow 决策树（产品经理视角）",
      "coding": "M8 + M13-Eng：init.sh / feature_list.json + Git Worktree + 双层 Eval"
    },
    "deliverableSummary": "双 PRD 签收包 + 多 Worktree 零冲突并发交付工程",
    "samplePreview": {
      "label": "模块 4 · 长程 Harness 防失忆清单",
      "snippet": "init.sh           --> 一键恢复环境与服务状态\nfeature_list.json --> 记录每个功能的 verified 状态\n交接规则：每完成一项立刻更新状态并提交，严禁跨会话口头接力"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "Workflow 还是自主 Agent 决策树",
        "summary": "判断何时用确定性工作流、何时才引入自主 Agent，防止盲目复杂化。",
        "failureToCatch": "固定三步的审批流程也强上多智能体，输出不可控。",
        "deliverable": "团队任务的路线判断表",
        "acceptance": "每个选择都有理由，且至少一项判定为“无需 Agent”。",
        "platformModuleIds": [
          "m11"
        ],
        "platformLabIds": [
          "agent-workflow-sim"
        ],
        "caseIds": [
          "ece-brain"
        ],
        "detailMarkdown": "### 模块 1 · Workflow 还是自主 Agent 决策树\n\n判断何时用确定性工作流、何时才引入自主 Agent，防止盲目复杂化。\n\n- **必抓故障**：固定三步的审批流程也强上多智能体，输出不可控。\n- **核心产出**：团队任务的路线判断表\n- **验收标准**：每个选择都有理由，且至少一项判定为“无需 Agent”。"
      },
      {
        "code": "模块 2",
        "title": "业务与研发共签的双 PRD 规范",
        "summary": "编写 Data PRD + Prompt PRD + 人工审批表，消除跨角色语义扯皮。",
        "failureToCatch": "业务说的“客户”和数据库里的 user 不是同一个对象。",
        "deliverable": "一套双 PRD 与 HITL 审批表",
        "acceptance": "业务与研发角色共同确认，术语表无歧义。",
        "platformModuleIds": [
          "m11"
        ],
        "platformLabIds": [],
        "caseIds": [
          "ece-brain"
        ],
        "detailMarkdown": "### 模块 2 · 业务与研发共签的双 PRD 规范\n\n编写 Data PRD + Prompt PRD + 人工审批表，消除跨角色语义扯皮。\n\n- **必抓故障**：业务说的“客户”和数据库里的 user 不是同一个对象。\n- **核心产出**：一套双 PRD 与 HITL 审批表\n- **验收标准**：业务与研发角色共同确认，术语表无歧义。"
      },
      {
        "code": "模块 3",
        "title": "会议状态机与设计模式节制",
        "summary": "剖析 ECE-Brain 议程状态机与适配器切换，坚持 KISS/YAGNI 原则。",
        "failureToCatch": "会议结束后 AI 角色仍在抢话，或为两种情况写了五层抽象。",
        "deliverable": "设计模式取舍记录（回答四个反思问题）",
        "acceptance": "每个引入的模式都能说明“不加会退化出什么问题”。",
        "platformModuleIds": [
          "m11"
        ],
        "platformLabIds": [],
        "caseIds": [
          "ece-brain"
        ],
        "detailMarkdown": "### 模块 3 · 会议状态机与设计模式节制\n\n剖析 ECE-Brain 议程状态机与适配器切换，坚持 KISS/YAGNI 原则。\n\n- **必抓故障**：会议结束后 AI 角色仍在抢话，或为两种情况写了五层抽象。\n- **核心产出**：设计模式取舍记录（回答四个反思问题）\n- **验收标准**：每个引入的模式都能说明“不加会退化出什么问题”。"
      },
      {
        "code": "模块 4",
        "title": "长程 Harness 与防跨会话失忆",
        "summary": "装配 init.sh、feature_list.json 与上下文压缩，让 Agent 隔夜可续作。",
        "failureToCatch": "新开会话的 Agent 重做了昨天已经完成的功能。",
        "deliverable": "项目 Harness 文件组",
        "acceptance": "断开会话重启后能从 feature_list.json 准确续作。",
        "platformModuleIds": [
          "m8"
        ],
        "platformLabIds": [
          "agent-harness"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 4 · 长程 Harness 与防跨会话失忆\n\n装配 init.sh、feature_list.json 与上下文压缩，让 Agent 隔夜可续作。\n\n- **必抓故障**：新开会话的 Agent 重做了昨天已经完成的功能。\n- **核心产出**：项目 Harness 文件组\n- **验收标准**：断开会话重启后能从 feature_list.json 准确续作。"
      },
      {
        "code": "模块 5",
        "title": "Git Worktree 并发隔离与双层 Eval",
        "summary": "按目录所有权拆分多 Agent 并发写任务，以命令行自动评测完成团队验收。",
        "failureToCatch": "两个 Agent 同时修改同一个文件，合并时互相覆盖。",
        "deliverable": "并发目录分工表与命令行评测脚本",
        "acceptance": "并发任务合并零冲突，自动化评测全部通过。",
        "platformModuleIds": [
          "m13-eng"
        ],
        "platformLabIds": [],
        "caseIds": [],
        "detailMarkdown": "### 模块 5 · Git Worktree 并发隔离与双层 Eval\n\n按目录所有权拆分多 Agent 并发写任务，以命令行自动评测完成团队验收。\n\n- **必抓故障**：两个 Agent 同时修改同一个文件，合并时互相覆盖。\n- **核心产出**：并发目录分工表与命令行评测脚本\n- **验收标准**：并发任务合并零冲突，自动化评测全部通过。"
      }
    ],
    "faqs": [
      {
        "q": "非技术的产品经理能参与这门课吗？",
        "a": "可以，模块 1–3 就是围绕产品经理与研发怎样共同定义边界和验收标准展开的。"
      },
      {
        "q": "为什么要用 Git Worktree 而不是让多个 Agent 在同一目录干活？",
        "a": "共享同一个工作目录会导致构建产物互相踩踏、文件覆盖；Worktree 让每个 Agent 拥有独立工作副本。"
      },
      {
        "q": "设计模式是不是越多越好？",
        "a": "不是。我们专门设了四个反思问题，要求没看到真实变化点之前不引入额外抽象。"
      },
      {
        "q": "学完后如何加强上线后的风控？",
        "a": "建议继续学习《AI 决策风险治理与模型换代拆弹》。"
      }
    ],
    "nextCourseSlugs": [
      "ai-decision-making",
      "runtime-kb-acl"
    ],
    "externalRefs": [
      "CASE 03 ECE-Brain",
      "M8 / M11 / M13-Eng"
    ]
  },
  {
    "slug": "ai-research-decision",
    "order": 14,
    "categoryId": "will",
    "title": "AI Coding 研究分析与 Vibe Coding 辅助决策",
    "tagline": "用脚本核查经营原始数据，搭交互推演看板，不再向聊天框讨要正确废话。",
    "intro": "管理人员直接问聊天框要战略建议，往往拿到一堆正确但无用的共识废话。本课教企业管理者与决策者在本机用 AI Coding 写研究脚本核查真实数据，再用 Vibe Coding 搭出可推演敏感性的决策看板。",
    "audience": [
      "pro-team",
      "expert-creator"
    ],
    "audienceLabel": "管理人员、企业决策者、战略与业务负责人",
    "cadence": "高管工作坊 / 专题实战课 · 本地数据不外泄",
    "maturity": "planned",
    "maturityLabel": "规划中（支持预约咨询）",
    "prerequisites": "熟悉基本企业经营指标（毛利、转化率、现金流），无需写过代码。",
    "notFor": "寻找现成行业研究报告或不需要核对真实数据的用户。",
    "outcomes": [
      "可重复运行的本地经营数据清洗与异常核查脚本",
      "30 分钟搭出的可调参数交互式决策推演看板",
      "通过反惯性推演与事前验尸的方案压力测试报告",
      "包含返工与人工复核成本的 AI 投入评估表与决策简报"
    ],
    "dualTrack": {
      "nocode": "本地 CSV/Excel + 浏览器单文件推演看板 + 决策简报模板",
      "coding": "本地 Python 研究脚本 + Vibe Coding 交互看板"
    },
    "deliverableSummary": "可追溯的经营推演看板与管理层辅助决策档案",
    "samplePreview": {
      "label": "模块 3 · 事前验尸（Pre-mortem）提示示例",
      "snippet": "假设今天是新方案上线一年后，项目彻底失败。\n请结合真实财务与交付约束，列出最可能的 3 个失败根因与提前预警指标。"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "从“问建议”转向“写研究脚本”",
        "summary": "用 AI Coding 在本机生成可复现脚本，清洗财务、客群与现金流原始数据。",
        "failureToCatch": "AI 在没有原始数据的情况下直接编造“行业平均增速 15%”。",
        "deliverable": "可重复运行的分析脚本与数据口径说明",
        "acceptance": "换一份新月度数据，脚本无需修改即可跑出结果。",
        "platformModuleIds": [
          "m1"
        ],
        "platformLabIds": [
          "plan-prompt"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 1 · 从“问建议”转向“写研究脚本”\n\n用 AI Coding 在本机生成可复现脚本，清洗财务、客群与现金流原始数据。\n\n- **必抓故障**：AI 在没有原始数据的情况下直接编造“行业平均增速 15%”。\n- **核心产出**：可重复运行的分析脚本与数据口径说明\n- **验收标准**：换一份新月度数据，脚本无需修改即可跑出结果。"
      },
      {
        "code": "模块 2",
        "title": "Vibe Coding 交互式决策推演看板",
        "summary": "30 分钟搭出可拖动客单价、获客成本、转化率与账期的本地推演面板。",
        "failureToCatch": "看板把单位搞混（月/年、元/万元），推演结论偏差十倍。",
        "deliverable": "本地浏览器可运行的推演看板",
        "acceptance": "每个假设滑块均明确标注单位与数据来源。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [],
        "plannedComponents": [
          "经营推演看板模板"
        ],
        "detailMarkdown": "### 模块 2 · Vibe Coding 交互式决策推演看板\n\n30 分钟搭出可拖动客单价、获客成本、转化率与账期的本地推演面板。\n\n- **必抓故障**：看板把单位搞混（月/年、元/万元），推演结论偏差十倍。\n- **核心产出**：本地浏览器可运行的推演看板\n- **验收标准**：每个假设滑块均明确标注单位与数据来源。"
      },
      {
        "code": "模块 3",
        "title": "反惯性推演与事前验尸",
        "summary": "熔断行业共识、用因果图辨别伪相关，对拟定方案做 Pre-mortem 压力测试。",
        "failureToCatch": "把季节性波动误当成某个运营动作的因果效果。",
        "deliverable": "事前验尸压力测试报告",
        "acceptance": "列出至少 3 条失败根因与对应的提前预警指标。",
        "platformModuleIds": [],
        "platformLabIds": [
          "prompt-crafting"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 3 · 反惯性推演与事前验尸\n\n熔断行业共识、用因果图辨别伪相关，对拟定方案做 Pre-mortem 压力测试。\n\n- **必抓故障**：把季节性波动误当成某个运营动作的因果效果。\n- **核心产出**：事前验尸压力测试报告\n- **验收标准**：列出至少 3 条失败根因与对应的提前预警指标。"
      },
      {
        "code": "模块 4",
        "title": "AI 投入决策与效能度量",
        "summary": "用首次可验证时间、返工率与人工复核成本评估“是否以及如何上 AI”。",
        "failureToCatch": "只按演示时的生成速度算 ROI，忽略后期返工与复核时间。",
        "deliverable": "AI 投入评估表",
        "acceptance": "评估表完整计入返工与人工复核成本。",
        "platformModuleIds": [
          "m7"
        ],
        "platformLabIds": [
          "efficiency-assessment",
          "devops-ai-first"
        ],
        "caseIds": [],
        "detailMarkdown": "### 模块 4 · AI 投入决策与效能度量\n\n用首次可验证时间、返工率与人工复核成本评估“是否以及如何上 AI”。\n\n- **必抓故障**：只按演示时的生成速度算 ROI，忽略后期返工与复核时间。\n- **核心产出**：AI 投入评估表\n- **验收标准**：评估表完整计入返工与人工复核成本。"
      },
      {
        "code": "模块 5",
        "title": "可追溯的管理层决策档案",
        "summary": "输出带原始数据口径、假设边界与否决条件的决策简报。",
        "failureToCatch": "档案只有结论没有前提，半年后无法复盘当时依据是否还成立。",
        "deliverable": "一页纸管理层决策简报",
        "acceptance": "第三方阅读后能复述关键假设与触发否决的条件。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [],
        "plannedComponents": [
          "决策简报模板"
        ],
        "detailMarkdown": "### 模块 5 · 可追溯的管理层决策档案\n\n输出带原始数据口径、假设边界与否决条件的决策简报。\n\n- **必抓故障**：档案只有结论没有前提，半年后无法复盘当时依据是否还成立。\n- **核心产出**：一页纸管理层决策简报\n- **验收标准**：第三方阅读后能复述关键假设与触发否决的条件。"
      }
    ],
    "faqs": [
      {
        "q": "公司的财务和经营数据安全吗？",
        "a": "全部研究脚本与推演看板都在你自己的电脑本地生成和运行，不需要把涉密报表托管到本平台。"
      },
      {
        "q": "为什么这门课显示“规划中 / 预约咨询”？",
        "a": "高管决策工作坊会根据企业真实业务口径定制推演案例，目前通过预约咨询安排期次与内训。"
      },
      {
        "q": "不会编程的管理者也能在 30 分钟搭出看板吗？",
        "a": "可以，课程重点是用结构化指令让 AI 生成单文件本地网页看板并核对计算口径。"
      },
      {
        "q": "学完后如何管住团队落地 AI 时的风险？",
        "a": "可继续衔接《AI 决策风险治理与模型换代拆弹》。"
      }
    ],
    "nextCourseSlugs": [
      "ai-decision-making",
      "vibe-coding-team"
    ],
    "externalRefs": [
      "docs/references/senses-deep-research/README.md",
      "arXiv:2506.12594v1 Deep Research 综述",
      "arXiv:2409.14202 Mining Causality",
      "Anthropic Building Effective Agents",
      "《2026 企业 AI 转型白皮书》"
    ]
  },
  {
    "slug": "ai-decision-making",
    "order": 15,
    "categoryId": "will",
    "title": "AI 辅助决策与风险博弈：企业级决策沙盒与拍板协议",
    "tagline": "把多模型对抗推演、敏感性边界与不可逆拍板闸门交给人机协同沙盒。",
    "intro": "面向企业管理者、决策负责人与高阶研发，用 AI Coding 搭建多情景决策沙盒：AI 负责穷举对立假设与反事实推演，确定性脚本守住红线预算，最终由人审阅《改变事实清单》后签字拍板。",
    "audience": [
      "pro-team",
      "expert-creator"
    ],
    "audienceLabel": "企业管理者、业务负责人与高阶团队",
    "cadence": "4 个模块实战（决策沙盒 + 人工闸门）",
    "maturity": "live",
    "maturityLabel": "已上线工作台",
    "prerequisites": "有真实业务决策、产品立项或风险评审场景。",
    "notFor": "希望 AI 替自己背锅拍板、不想承担决策责任的人。",
    "outcomes": [
      "建立红蓝双视角决策对抗沙盒",
      "划定不可逆动作前的人类拍板闸门",
      "用结构化对比替代拍脑袋直觉",
      "沉淀跨决策周期的复盘证据库"
    ],
    "dualTrack": {
      "nocode": "使用无代码决策审查清单与红蓝对比表，聚焦假设边界与最终拍板。",
      "coding": "编写多模型并发推演脚本与硬熔断门禁，接入业务数据进行敏感性压测。"
    },
    "deliverableSummary": "1 套《企业 AI 辅助决策沙盒与人工拍板协议》",
    "samplePreview": {
      "label": "模块 3 · 不可逆决策前的人类投影闸门",
      "snippet": "decision_gate:\n  require_human_signoff: [\"budget > 50000\", \"external_release\", \"contract_commit\"]\n  summary_limit_seconds: 30"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "决策问题结构化：把模糊焦虑写成可推演边界",
        "summary": "禁止直接问 AI“我该选 A 还是 B”；先把决策目标、时间窗口、不可承受底线与三类假设边界写成结构化决策简报。",
        "failureToCatch": "提问时自带倾向性，AI 顺着你的语气写出看似客观、实则迎合偏见的论证。",
        "deliverable": "结构化决策问题契约",
        "acceptance": "明确列出至少 3 条不可突破红线与 2 个备选反事实情景。",
        "platformModuleIds": [
          "m1",
          "m11"
        ],
        "platformLabIds": [
          "plan-prompt"
        ],
        "caseIds": [
          "quant-control-lab"
        ],
        "detailMarkdown": "### 模块 1 · 决策问题结构化：把模糊焦虑写成可推演边界\n\n禁止直接问 AI“我该选 A 还是 B”；先把决策目标、时间窗口、不可承受底线与假设边界写成结构化决策简报。"
      },
      {
        "code": "模块 2",
        "title": "红蓝对抗推演与事前验尸（Pre-Mortem）",
        "summary": "构建正方（立项推进）与反方（事前验尸）双智能体辩论，专门找出最可能导致项目失败的隐含假设与现金流断点。",
        "failureToCatch": "只看乐观收益测算，忽略供应链延迟、核心人员流失或合规卡点。",
        "deliverable": "红蓝对抗推演报告与风险清单",
        "acceptance": "反方能给出至少 3 条带触发条件的致命失效路径。",
        "platformModuleIds": [
          "m8",
          "m13-gov"
        ],
        "platformLabIds": [
          "agent-harness"
        ],
        "caseIds": [
          "quant-control-lab"
        ],
        "detailMarkdown": "### 模块 2 · 红蓝对抗推演与事前验尸（Pre-Mortem）\n\n构建正方与反方双视角推演，专门找出最可能导致项目失败的隐含假设与资源断点。"
      },
      {
        "code": "模块 3",
        "title": "敏感性压测与不可逆拍板闸门",
        "summary": "用轻量脚本对关键变量（转化率、成本、周期）做 ±30% 敏感性扫描；凡涉及大额预算、对外发布或合同签署，强制挂起并生成 30 秒可读清单由人签字。",
        "failureToCatch": "模型在单点均值假设下给出高分推荐，参数波动 10% 即出现亏损。",
        "deliverable": "敏感性测试脚本与人类拍板闸门规范",
        "acceptance": "关键变量波动时能自动标出盈亏临界点并触发人工确认。",
        "platformModuleIds": [
          "m5",
          "m11"
        ],
        "platformLabIds": [
          "smart-code-review"
        ],
        "caseIds": [
          "quant-control-lab"
        ],
        "detailMarkdown": "### 模块 3 · 敏感性压测与不可逆拍板闸门\n\n对关键变量做边界扫描，并在不可逆动作前强制挂起，生成 30 秒可读的变更与风险清单由人签字放行。"
      },
      {
        "code": "模块 4",
        "title": "决策回放、模型换代拆弹与外脑写回",
        "summary": "完整留痕每次决策的输入、模型版本与推演日志；随着大模型升级定期拆掉过时的旧规则补丁，并将真实业务结果写回 Core 外脑。",
        "failureToCatch": "随着时间推移无法复盘当时为何拍板，或长期背负过时提示词包袱。",
        "deliverable": "可回放决策档案与月度复盘模板",
        "acceptance": "能按历史记录重放任意一次决策依据，并完成一次减法清理。",
        "platformModuleIds": [
          "m12",
          "m13-eng"
        ],
        "platformLabIds": [],
        "caseIds": [
          "quant-control-lab"
        ],
        "detailMarkdown": "### 模块 4 · 决策回放、模型换代拆弹与外脑写回\n\n完整留痕每次决策的输入、模型版本与推演日志，并将真实业务结果写回 `Core` 外脑校准下次判断。"
      }
    ],
    "faqs": [
      {
        "q": "非技术背景的管理层能学这门课吗？",
        "a": "可以。模块 1 与模块 4 提供零代码决策清单与审查视角，重点在于如何向 AI 提问、识破漂亮数据并守住拍板权。"
      },
      {
        "q": "为什么不能让 AI 直接给出唯一推荐方案？",
        "a": "单模型容易迎合提问者偏见。只有强制生成正反两方论证、暴露前提假设与失灵条件，人的决策质量才会真正提升。"
      }
    ],
    "nextCourseSlugs": [
      "alphaos-quant-architect",
      "second-brain-os"
    ],
    "externalRefs": [
      "U09 控制架构",
      "ChatEval 多智能体辩论",
      "M11 / M13-Gov 治理闸门"
    ]
  },
  {
    "slug": "alphaos-quant-architect",
    "order": 16,
    "categoryId": "will",
    "title": "AlphaOS × QuantGen：AI 原生全栈量化架构师实战营",
    "tagline": "基于 tradingSys 建量化底座，用 AI Coding 对任意平台做策略研发与功能嫁接。",
    "intro": "面向独立量化交易员与投研团队，以开源仓库 yuntaozhu/tradingSys 为基础量化平台母体（站外独立交付，不计入全库畅学卡），先跑通三进程底座与八步投研主线，再掌握用 AI Coding 读懂任意开源或商业平台、安全嫁接新因子与新模块的自主二开能力。",
    "audience": [
      "pro-team"
    ],
    "audienceLabel": "量化研究者、独立量化交易员、私募投研与工程团队",
    "cadence": "L1–L4 四阶独立实战营（6–8 周 · 站外平台交付）",
    "maturity": "planned",
    "maturityLabel": "独立实战营（预约咨询）",
    "prerequisites": "具备基础金融市场常识，愿意在本地配置量化策略与风控清单。",
    "notFor": "寻找荐股信号、承诺稳定盈利或希望托管资金代客理财的用户。",
    "outcomes": [
      "本地跑通的个人 QuantGen 软硬环境与 Obsidian 量化外脑",
      "防未来函数、防 T+1 违规的量化 .cursorrules 与 12 项静态审计清单",
      "经过 70/30 样本外、DSR/PBO 与蒙特卡洛检验的策略源码",
      "完成站外平台自定义模块二开与不少于 2 周的模拟盘连续运行记录"
    ],
    "dualTrack": {
      "coding": "本地 Cursor / Claude Code + Obsidian + Python (Qlib) + MQL5 + QuantGen 底座"
    },
    "deliverableSummary": "私有定制版量化投研工作站与通过“四道关”的策略审计档案",
    "samplePreview": {
      "label": "模块 2 · 量化防爆仓 .cursorrules 铁律",
      "snippet": "# 严禁以下三类高危代码通过审查\n1. 高阶周期引用禁止 Shift=0（杜绝未来函数）\n2. A 股回测与执行必须隔离当日可卖与 T+1 冻结份额\n3. 多策略并行必须绑定独立 Magic Number，禁止无过滤全平"
    },
    "modules": [
      {
        "code": "模块 1",
        "title": "L1 环境与量化第二外脑",
        "summary": "理清三进程底座 Day 1 跑通环境，将研报公式与 K 线洗入 Obsidian 并握手 MCP 工具。",
        "failureToCatch": "环境配置卡住两天，还没写策略就放弃。",
        "deliverable": "跑通的本地量化环境与 5 篇研报结构化笔记",
        "acceptance": "三进程健康检查通过，Cursor 可读取模拟盘口与净值。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "quant-control-lab"
        ],
        "detailMarkdown": "### 模块 1 · L1 环境与量化第二外脑\n\n理清三进程底座 Day 1 跑通环境，将研报公式与 K 线洗入 Obsidian 并握手 MCP 工具。\n\n- **必抓故障**：环境配置卡住两天，还没写策略就放弃。\n- **核心产出**：跑通的本地量化环境与 5 篇研报结构化笔记\n- **验收标准**：三进程健康检查通过，Cursor 可读取模拟盘口与净值。"
      },
      {
        "code": "模块 2",
        "title": "L2 量化防坑规则与论文转策略",
        "summary": "用规则锁死未来函数、T+1 与 Magic Number；从论文生成 Qlib 多因子与 .mq5 策略。",
        "failureToCatch": "回测用当根 K 线收盘价做开仓判断（未来函数）。",
        "deliverable": "量化规则文件 + 多因子策略 + MQL5 策略源码",
        "acceptance": "静态审计未发现未来函数与 T+1 违规。",
        "platformModuleIds": [
          "m4"
        ],
        "platformLabIds": [
          "cursor-rules"
        ],
        "caseIds": [
          "quant-control-lab"
        ],
        "detailMarkdown": "### 模块 2 · L2 量化防坑规则与论文转策略\n\n用规则锁死未来函数、T+1 与 Magic Number；从论文生成 Qlib 多因子与 .mq5 策略。\n\n- **必抓故障**：回测用当根 K 线收盘价做开仓判断（未来函数）。\n- **核心产出**：量化规则文件 + 多因子策略 + MQL5 策略源码\n- **验收标准**：静态审计未发现未来函数与 T+1 违规。"
      },
      {
        "code": "模块 3",
        "title": "L2 双 Agent 调参与防过拟合审计",
        "summary": "回测与调参双 Agent 推理优化；过 70/30 样本外、DSR/PBO、蒙特卡洛与真机编译。",
        "failureToCatch": "样本内夏普 3.0，样本外实测衰减到 0.4。",
        "deliverable": "《策略上线审计检查清单》与审计报告",
        "acceptance": "PBO 与样本外指标达标，本地编译零报错。",
        "platformModuleIds": [
          "m5"
        ],
        "platformLabIds": [
          "smart-code-review"
        ],
        "caseIds": [
          "quant-control-lab"
        ],
        "detailMarkdown": "### 模块 3 · L2 双 Agent 调参与防过拟合审计\n\n回测与调参双 Agent 推理优化；过 70/30 样本外、DSR/PBO、蒙特卡洛与真机编译。\n\n- **必抓故障**：样本内夏普 3.0，样本外实测衰减到 0.4。\n- **核心产出**：《策略上线审计检查清单》与审计报告\n- **验收标准**：PBO 与样本外指标达标，本地编译零报错。"
      },
      {
        "code": "模块 4",
        "title": "L3 平台二次开发",
        "summary": "按规范指挥 AI 新增数据探针与看板、定制品牌与接口，用 Git 分支保住自改代码。",
        "failureToCatch": "直接改主分支，上游更新后自定义功能全部丢失。",
        "deliverable": "一个私有定制模块与分支合并说明",
        "acceptance": "合入一次官方更新后，自定义模块仍正常运行。",
        "platformModuleIds": [
          "m8"
        ],
        "platformLabIds": [
          "agent-harness"
        ],
        "caseIds": [
          "quant-control-lab"
        ],
        "detailMarkdown": "### 模块 4 · L3 平台二次开发\n\n按规范指挥 AI 新增数据探针与看板、定制品牌与接口，用 Git 分支保住自改代码。\n\n- **必抓故障**：直接改主分支，上游更新后自定义功能全部丢失。\n- **核心产出**：一个私有定制模块与分支合并说明\n- **验收标准**：合入一次官方更新后，自定义模块仍正常运行。"
      },
      {
        "code": "模块 5",
        "title": "L4 跨市场接入与每日自动复盘",
        "summary": "实战 OnnxRun() 推理、Level-2 指标、300ms 防缺腿状态机、湍流熔断与每日写回外脑。",
        "failureToCatch": "配对下单时一腿成交、一腿失败形成单边敞口。",
        "deliverable": "模拟盘连续运行记录与每日交易诊断笔记",
        "acceptance": "缺腿保护与湍流熔断均有演练记录。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "quant-control-lab"
        ],
        "detailMarkdown": "### 模块 5 · L4 跨市场接入与每日自动复盘\n\n实战 OnnxRun() 推理、Level-2 指标、300ms 防缺腿状态机、湍流熔断与每日写回外脑。\n\n- **必抓故障**：配对下单时一腿成交、一腿失败形成单边敞口。\n- **核心产出**：模拟盘连续运行记录与每日交易诊断笔记\n- **验收标准**：缺腿保护与湍流熔断均有演练记录。"
      },
      {
        "code": "模块 6",
        "title": "实盘准入四道关与合规底线",
        "summary": "严守静态审计 → 本地编译 → 样本外与蒙特卡洛 → 至少 2 周模拟盘；密钥只存本地。",
        "failureToCatch": "模拟盘只跑了 3 天就急于切入实盘。",
        "deliverable": "个人实盘准入记录表",
        "acceptance": "四道关记录齐全；课程不托管任何资金与密钥。",
        "platformModuleIds": [],
        "platformLabIds": [],
        "caseIds": [
          "quant-control-lab"
        ],
        "detailMarkdown": "### 模块 6 · 实盘准入四道关与合规底线\n\n严守静态审计 → 本地编译 → 样本外与蒙特卡洛 → 至少 2 周模拟盘；密钥只存本地。\n\n- **必抓故障**：模拟盘只跑了 3 天就急于切入实盘。\n- **核心产出**：个人实盘准入记录表\n- **验收标准**：四道关记录齐全；课程不托管任何资金与密钥。"
      }
    ],
    "faqs": [
      {
        "q": "这门课包含在全库畅学卡里吗？",
        "a": "不包含。因为涉及站外 QuantGen 平台与软硬一体环境交付，本课作为独立实战营单独报名。"
      },
      {
        "q": "课程会推荐股票、期货或外汇买卖信号吗？",
        "a": "绝对不会。课程只讲量化系统架构工程、AI Coding 防坑方法与风控审计，所有决策与风险归交易员本人。"
      },
      {
        "q": "资金账号和 API 密钥安全吗？",
        "a": "全部密钥、资金账号与交易凭证仅保存在学员自己的本地环境中，任何教学服务不接触、不托管私钥与资金。"
      },
      {
        "q": "站内能先看什么相关内容？",
        "a": "可先在案例库查看《量化控制面与双半区拆弹》实证，或试学课 15 的三层隔离与测功机压测。"
      }
    ],
    "nextCourseSlugs": [
      "ai-decision-making",
      "second-brain-os"
    ],
    "externalRefs": [
      "docs/references/will-tradingsys/README.md",
      "github.com/yuntaozhu/tradingSys",
      "《AlphaOS × QuantGen 全栈量化架构师方案》",
      "《QuantGen 白皮书》"
    ]
  }
];

export const COMMERCIAL_BUNDLES: CommercialBundle[] = [
  {
    "id": "free-trial",
    "badge": "零门槛体验 · ¥0",
    "title": "免费试学模块 1 与交互实验场",
    "priceLabel": "¥0 / 无需登录",
    "description": "直接体验课 1–15 的模块 1 介绍、真实故障样例，以及 M1 人机双向校准实验场。",
    "includes": [
      "16 门课完整介绍与分模块大纲免费浏览",
      "模块 M1 交互实验场直接操作",
      "站内前沿 AI 研究与外脑知识更新预览"
    ],
    "ctaLabel": "打开 M1 交互实验场",
    "actionType": "app"
  },
  {
    "id": "all-access-pass",
    "badge": "主力自驱 · 全库畅学",
    "title": "全库畅学卡（不含课 16 量化营）",
    "priceLabel": "¥299+ / 周期通行证",
    "description": "一张通行证解锁全部已上线与部分上线课程的本地实操指南、14 个工程模块、20 个沙盘与持续更新的前沿 AI 知识包。",
    "includes": [
      "解锁课 1–15 全部本地实操指南与规则脚手架",
      "14 个工程模块 × 20 个交互沙盘不限次使用",
      "持续同步最新 AI 研究与规则模板到本地第二外脑"
    ],
    "ctaLabel": "开通全库畅学卡",
    "actionType": "billing"
  },
  {
    "id": "outcome-cohorts",
    "badge": "结果验收 · 实战营 / 定制",
    "title": "三大结果导向实战营 & 企业定制",
    "priceLabel": "¥2,499 起 / 独立报名",
    "description": "青少年数理造物与 HiMCM 营、创作者视频与 Vibe Coding 营、企业风控与课 16 独立量化实战营，含人工审校与冷却复测。",
    "includes": [
      "课 16 AlphaOS × QuantGen 独立量化营单独报名",
      "老师 HITL 人工审校 + 冷却期后脱 AI 硬门验收",
      "支持企业内训、项目定制与个性化路线评估"
    ],
    "ctaLabel": "预约评估 / 咨询报名",
    "actionType": "inquiry"
  }
];

export const FRONTIER_KNOWLEDGE_UPDATES: FrontierKnowledgeUpdate[] = [
  {
    "id": "fk-1",
    "tag": "前沿研究同步",
    "title": "三维知识蒸馏与反惯性推演协议更新",
    "summary": "将静态文件先验、专家挑错似然与因果图状态推演写成可导入本地外脑的 Markdown 模板。",
    "syncTarget": "同步至本地 Obsidian / 规则库"
  },
  {
    "id": "fk-2",
    "tag": "工程护栏更新",
    "title": "长程 Harness 与多 Worktree 并发隔离规范",
    "summary": "持续跟踪最新 Coding Agent 跨会话防失忆与目录所有权隔离实践，更新防作弊校验清单。",
    "syncTarget": "同步至本地 .cursorrules / AGENTS.md"
  },
  {
    "id": "fk-3",
    "tag": "行业实证更新",
    "title": "视频工程、数模竞赛与本地运动教练案例包",
    "summary": "站内定期更新真实项目中的故障样本与评测脚本，供学员在本地 AI Coding 环境中按需取用。",
    "syncTarget": "同步至本地项目脚手架"
  }
];

export const AI_CODING_REVERSE_REFS: Record<string, AiCodingReverseRef[]> = {
  "m2": [
    {
      "courseSlug": "second-brain-os",
      "courseTitle": "Second Brain OS：三维贝叶斯知识蒸馏与个人外脑构建",
      "categoryId": "core",
      "moduleCode": "模块 1",
      "moduleTitle": "需求访谈与本地主权建库"
    },
    {
      "courseSlug": "runtime-kb-acl",
      "courseTitle": "企业级三维活性知识库（3D-BAKB）：权限预过滤与防泄密架构",
      "categoryId": "core",
      "moduleCode": "模块 2",
      "moduleTitle": "3D-BAKB 三层架构设计"
    },
    {
      "courseSlug": "himcm-modeling",
      "courseTitle": "HiMCM 国际数模与科研建模工作流实战",
      "categoryId": "logic",
      "moduleCode": "模块 2",
      "moduleTitle": "跨学期 llm-wiki.md 积累"
    },
    {
      "courseSlug": "ai-fitness-coach",
      "courseTitle": "个人 AI 健身教练：自建训练、动作与恢复私教",
      "categoryId": "body",
      "moduleCode": "模块 3",
      "moduleTitle": "达芬奇神经代谢处方与抗衰规则库"
    }
  ],
  "m4": [
    {
      "courseSlug": "second-brain-os",
      "courseTitle": "Second Brain OS：三维贝叶斯知识蒸馏与个人外脑构建",
      "categoryId": "core",
      "moduleCode": "模块 2",
      "moduleTitle": "显著性守门与噪声过滤"
    },
    {
      "courseSlug": "second-brain-os",
      "courseTitle": "Second Brain OS：三维贝叶斯知识蒸馏与个人外脑构建",
      "categoryId": "core",
      "moduleCode": "模块 6",
      "moduleTitle": "毕业项目 second-brain-mcp"
    },
    {
      "courseSlug": "youth-stem-maker",
      "courseTitle": "少年全学科造物：用 AI Coding 当显微镜抓出数理错解",
      "categoryId": "logic",
      "moduleCode": "模块 3",
      "moduleTitle": "Agent 内核与解题工作流（W5–W6）"
    },
    {
      "courseSlug": "himcm-modeling",
      "courseTitle": "HiMCM 国际数模与科研建模工作流实战",
      "categoryId": "logic",
      "moduleCode": "模块 3",
      "moduleTitle": "AGENTS.md 与 .cursorrules 锁核"
    },
    {
      "courseSlug": "coding-video-pipeline",
      "courseTitle": "Coding_video：用软件工程思维做可复用的 AI 视频产线",
      "categoryId": "senses",
      "moduleCode": "模块 2",
      "moduleTitle": "契约先于像素与 AI Coding 纪律（MA–MB）"
    },
    {
      "courseSlug": "ai-fitness-coach",
      "courseTitle": "个人 AI 健身教练：自建训练、动作与恢复私教",
      "categoryId": "body",
      "moduleCode": "模块 1",
      "moduleTitle": "单目视频姿态评估与动作代偿检查"
    },
    {
      "courseSlug": "vibe-coding-engineering",
      "courseTitle": "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏",
      "categoryId": "hands",
      "moduleCode": "模块 3",
      "moduleTitle": "规则分层与 MCP 最小特权审计"
    },
    {
      "courseSlug": "alphaos-quant-architect",
      "courseTitle": "AlphaOS × QuantGen：AI 原生全栈量化架构师实战营",
      "categoryId": "will",
      "moduleCode": "模块 2",
      "moduleTitle": "L2 量化防坑规则与论文转策略"
    }
  ],
  "m1": [
    {
      "courseSlug": "second-brain-os",
      "courseTitle": "Second Brain OS：三维贝叶斯知识蒸馏与个人外脑构建",
      "categoryId": "core",
      "moduleCode": "模块 3",
      "moduleTitle": "隐性知识萃取四法"
    },
    {
      "courseSlug": "youth-stem-maker",
      "courseTitle": "少年全学科造物：用 AI Coding 当显微镜抓出数理错解",
      "categoryId": "logic",
      "moduleCode": "模块 1",
      "moduleTitle": "多模态错图找茬（W1–W2）"
    },
    {
      "courseSlug": "model-thinking",
      "courseTitle": "AI 原生模型思维：概率推演、博弈与反惯性决策",
      "categoryId": "logic",
      "moduleCode": "模块 1",
      "moduleTitle": "先验暴露与四步校准循环"
    },
    {
      "courseSlug": "vibe-coding-humanities",
      "courseTitle": "文科与内容领域的 Vibe Coding：零代码定稿隔离与合规工作台",
      "categoryId": "hands",
      "moduleCode": "模块 1",
      "moduleTitle": "零代码边界表达法"
    },
    {
      "courseSlug": "vibe-coding-engineering",
      "courseTitle": "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏",
      "categoryId": "hands",
      "moduleCode": "模块 1",
      "moduleTitle": "Plan → Agent 四段式需求蓝图"
    },
    {
      "courseSlug": "ai-research-decision",
      "courseTitle": "AI Coding 研究分析与 Vibe Coding 辅助决策",
      "categoryId": "will",
      "moduleCode": "模块 1",
      "moduleTitle": "从“问建议”转向“写研究脚本”"
    },
    {
      "courseSlug": "ai-decision-making",
      "courseTitle": "AI 辅助决策与风险博弈：企业级决策沙盒与拍板协议",
      "categoryId": "will",
      "moduleCode": "模块 1",
      "moduleTitle": "决策问题结构化：把模糊焦虑写成可推演边界"
    }
  ],
  "m12": [
    {
      "courseSlug": "second-brain-os",
      "courseTitle": "Second Brain OS：三维贝叶斯知识蒸馏与个人外脑构建",
      "categoryId": "core",
      "moduleCode": "模块 5",
      "moduleTitle": "Contextual Header 与图谱校验"
    },
    {
      "courseSlug": "humanities-ai-research",
      "courseTitle": "人文社科的 AI 深度研读：突破“小学生式”检索，构建治学外脑",
      "categoryId": "core",
      "moduleCode": "模块 4",
      "moduleTitle": "口径演进与旧版作废标记"
    },
    {
      "courseSlug": "runtime-kb-acl",
      "courseTitle": "企业级三维活性知识库（3D-BAKB）：权限预过滤与防泄密架构",
      "categoryId": "core",
      "moduleCode": "模块 1",
      "moduleTitle": "研发库与运行时业务库物理隔离"
    },
    {
      "courseSlug": "runtime-kb-acl",
      "courseTitle": "企业级三维活性知识库（3D-BAKB）：权限预过滤与防泄密架构",
      "categoryId": "core",
      "moduleCode": "模块 2",
      "moduleTitle": "3D-BAKB 三层架构设计"
    },
    {
      "courseSlug": "runtime-kb-acl",
      "courseTitle": "企业级三维活性知识库（3D-BAKB）：权限预过滤与防泄密架构",
      "categoryId": "core",
      "moduleCode": "模块 3",
      "moduleTitle": "检索前权限预过滤（Pre-filtering）"
    },
    {
      "courseSlug": "runtime-kb-acl",
      "courseTitle": "企业级三维活性知识库（3D-BAKB）：权限预过滤与防泄密架构",
      "categoryId": "core",
      "moduleCode": "模块 4",
      "moduleTitle": "专家经验回流与 Tombstone 淘汰"
    },
    {
      "courseSlug": "ai-fitness-coach",
      "courseTitle": "个人 AI 健身教练：自建训练、动作与恢复私教",
      "categoryId": "body",
      "moduleCode": "模块 3",
      "moduleTitle": "达芬奇神经代谢处方与抗衰规则库"
    },
    {
      "courseSlug": "ai-decision-making",
      "courseTitle": "AI 辅助决策与风险博弈：企业级决策沙盒与拍板协议",
      "categoryId": "will",
      "moduleCode": "模块 4",
      "moduleTitle": "决策回放、模型换代拆弹与外脑写回"
    }
  ],
  "m13-gov": [
    {
      "courseSlug": "humanities-ai-research",
      "courseTitle": "人文社科的 AI 深度研读：突破“小学生式”检索，构建治学外脑",
      "categoryId": "core",
      "moduleCode": "模块 5",
      "moduleTitle": "无出处强制拒答与小型综述"
    },
    {
      "courseSlug": "himcm-modeling",
      "courseTitle": "HiMCM 国际数模与科研建模工作流实战",
      "categoryId": "logic",
      "moduleCode": "模块 5",
      "moduleTitle": "25 页英文论文与 AI 使用披露"
    },
    {
      "courseSlug": "vibe-coding-humanities",
      "courseTitle": "文科与内容领域的 Vibe Coding：零代码定稿隔离与合规工作台",
      "categoryId": "hands",
      "moduleCode": "模块 2",
      "moduleTitle": "定稿与建议物理隔离"
    },
    {
      "courseSlug": "vibe-coding-humanities",
      "courseTitle": "文科与内容领域的 Vibe Coding：零代码定稿隔离与合规工作台",
      "categoryId": "hands",
      "moduleCode": "模块 3",
      "moduleTitle": "合规字段锁与发送前确认"
    },
    {
      "courseSlug": "vibe-coding-humanities",
      "courseTitle": "文科与内容领域的 Vibe Coding：零代码定稿隔离与合规工作台",
      "categoryId": "hands",
      "moduleCode": "模块 4",
      "moduleTitle": "预埋雷排查演练"
    },
    {
      "courseSlug": "vibe-coding-humanities",
      "courseTitle": "文科与内容领域的 Vibe Coding：零代码定稿隔离与合规工作台",
      "categoryId": "hands",
      "moduleCode": "模块 5",
      "moduleTitle": "多模型盲测选优工作台"
    },
    {
      "courseSlug": "ai-decision-making",
      "courseTitle": "AI 辅助决策与风险博弈：企业级决策沙盒与拍板协议",
      "categoryId": "will",
      "moduleCode": "模块 2",
      "moduleTitle": "红蓝对抗推演与事前验尸（Pre-Mortem）"
    }
  ],
  "m13-eng": [
    {
      "courseSlug": "runtime-kb-acl",
      "courseTitle": "企业级三维活性知识库（3D-BAKB）：权限预过滤与防泄密架构",
      "categoryId": "core",
      "moduleCode": "模块 5",
      "moduleTitle": "双层评测与最小可用知识库"
    },
    {
      "courseSlug": "vibe-coding-team",
      "courseTitle": "团队协作领域的 Vibe Coding：多角色架构、AI 会议与并发交付",
      "categoryId": "hands",
      "moduleCode": "模块 5",
      "moduleTitle": "Git Worktree 并发隔离与双层 Eval"
    },
    {
      "courseSlug": "ai-decision-making",
      "courseTitle": "AI 辅助决策与风险博弈：企业级决策沙盒与拍板协议",
      "categoryId": "will",
      "moduleCode": "模块 4",
      "moduleTitle": "决策回放、模型换代拆弹与外脑写回"
    }
  ],
  "m5": [
    {
      "courseSlug": "coding-video-pipeline",
      "courseTitle": "Coding_video：用软件工程思维做可复用的 AI 视频产线",
      "categoryId": "senses",
      "moduleCode": "模块 4",
      "moduleTitle": "Agent Job 与 pipeline_gate 门禁（M4–M5）"
    },
    {
      "courseSlug": "computational-aesthetics",
      "courseTitle": "计算美学：用离散源码参数掌控视觉设计",
      "categoryId": "senses",
      "moduleCode": "模块 4",
      "moduleTitle": "费曼导演法精修与三态验收"
    },
    {
      "courseSlug": "ai-sports-coach",
      "courseTitle": "打造个人 AI 壁球 / 运动视觉与神经代谢教练",
      "categoryId": "body",
      "moduleCode": "模块 5",
      "moduleTitle": "Data Sanity Check 防假指标"
    },
    {
      "courseSlug": "ai-fitness-coach",
      "courseTitle": "个人 AI 健身教练：自建训练、动作与恢复私教",
      "categoryId": "body",
      "moduleCode": "模块 1",
      "moduleTitle": "单目视频姿态评估与动作代偿检查"
    },
    {
      "courseSlug": "vibe-coding-engineering",
      "courseTitle": "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏",
      "categoryId": "hands",
      "moduleCode": "模块 4",
      "moduleTitle": "拦截测试作弊与独立评审"
    },
    {
      "courseSlug": "ai-decision-making",
      "courseTitle": "AI 辅助决策与风险博弈：企业级决策沙盒与拍板协议",
      "categoryId": "will",
      "moduleCode": "模块 3",
      "moduleTitle": "敏感性压测与不可逆拍板闸门"
    },
    {
      "courseSlug": "alphaos-quant-architect",
      "courseTitle": "AlphaOS × QuantGen：AI 原生全栈量化架构师实战营",
      "categoryId": "will",
      "moduleCode": "模块 3",
      "moduleTitle": "L2 双 Agent 调参与防过拟合审计"
    }
  ],
  "m10": [
    {
      "courseSlug": "computational-aesthetics",
      "courseTitle": "计算美学：用离散源码参数掌控视觉设计",
      "categoryId": "senses",
      "moduleCode": "模块 1",
      "moduleTitle": "识别 AI 模板味与视觉病灶"
    },
    {
      "courseSlug": "computational-aesthetics",
      "courseTitle": "计算美学：用离散源码参数掌控视觉设计",
      "categoryId": "senses",
      "moduleCode": "模块 2",
      "moduleTitle": "23 个参考站结构化剖析"
    },
    {
      "courseSlug": "computational-aesthetics",
      "courseTitle": "计算美学：用离散源码参数掌控视觉设计",
      "categoryId": "senses",
      "moduleCode": "模块 3",
      "moduleTitle": "美学参数化与设计令牌"
    },
    {
      "courseSlug": "computational-aesthetics",
      "courseTitle": "计算美学：用离散源码参数掌控视觉设计",
      "categoryId": "senses",
      "moduleCode": "模块 4",
      "moduleTitle": "费曼导演法精修与三态验收"
    }
  ],
  "m9": [
    {
      "courseSlug": "ai-sports-coach",
      "courseTitle": "打造个人 AI 壁球 / 运动视觉与神经代谢教练",
      "categoryId": "body",
      "moduleCode": "模块 2",
      "moduleTitle": "视觉追踪与单应性标定"
    },
    {
      "courseSlug": "ai-fitness-coach",
      "courseTitle": "个人 AI 健身教练：自建训练、动作与恢复私教",
      "categoryId": "body",
      "moduleCode": "模块 2",
      "moduleTitle": "可穿戴 HRV 解析与 ACWR 负荷管理"
    },
    {
      "courseSlug": "vibe-coding-engineering",
      "courseTitle": "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏",
      "categoryId": "hands",
      "moduleCode": "模块 2",
      "moduleTitle": "服务端安全与契约校验防线"
    },
    {
      "courseSlug": "vibe-coding-engineering",
      "courseTitle": "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏",
      "categoryId": "hands",
      "moduleCode": "模块 5",
      "moduleTitle": "高频报错白盒急救与效能度量"
    }
  ],
  "m8": [
    {
      "courseSlug": "ai-fitness-coach",
      "courseTitle": "个人 AI 健身教练：自建训练、动作与恢复私教",
      "categoryId": "body",
      "moduleCode": "模块 4",
      "moduleTitle": "个人 AI 健身仪表盘与跨中枢过载熔断"
    },
    {
      "courseSlug": "vibe-coding-team",
      "courseTitle": "团队协作领域的 Vibe Coding：多角色架构、AI 会议与并发交付",
      "categoryId": "hands",
      "moduleCode": "模块 4",
      "moduleTitle": "长程 Harness 与防跨会话失忆"
    },
    {
      "courseSlug": "ai-decision-making",
      "courseTitle": "AI 辅助决策与风险博弈：企业级决策沙盒与拍板协议",
      "categoryId": "will",
      "moduleCode": "模块 2",
      "moduleTitle": "红蓝对抗推演与事前验尸（Pre-Mortem）"
    },
    {
      "courseSlug": "alphaos-quant-architect",
      "courseTitle": "AlphaOS × QuantGen：AI 原生全栈量化架构师实战营",
      "categoryId": "will",
      "moduleCode": "模块 4",
      "moduleTitle": "L3 平台二次开发"
    }
  ],
  "m11": [
    {
      "courseSlug": "ai-fitness-coach",
      "courseTitle": "个人 AI 健身教练：自建训练、动作与恢复私教",
      "categoryId": "body",
      "moduleCode": "模块 4",
      "moduleTitle": "个人 AI 健身仪表盘与跨中枢过载熔断"
    },
    {
      "courseSlug": "vibe-coding-team",
      "courseTitle": "团队协作领域的 Vibe Coding：多角色架构、AI 会议与并发交付",
      "categoryId": "hands",
      "moduleCode": "模块 1",
      "moduleTitle": "Workflow 还是自主 Agent 决策树"
    },
    {
      "courseSlug": "vibe-coding-team",
      "courseTitle": "团队协作领域的 Vibe Coding：多角色架构、AI 会议与并发交付",
      "categoryId": "hands",
      "moduleCode": "模块 2",
      "moduleTitle": "业务与研发共签的双 PRD 规范"
    },
    {
      "courseSlug": "vibe-coding-team",
      "courseTitle": "团队协作领域的 Vibe Coding：多角色架构、AI 会议与并发交付",
      "categoryId": "hands",
      "moduleCode": "模块 3",
      "moduleTitle": "会议状态机与设计模式节制"
    },
    {
      "courseSlug": "ai-decision-making",
      "courseTitle": "AI 辅助决策与风险博弈：企业级决策沙盒与拍板协议",
      "categoryId": "will",
      "moduleCode": "模块 1",
      "moduleTitle": "决策问题结构化：把模糊焦虑写成可推演边界"
    },
    {
      "courseSlug": "ai-decision-making",
      "courseTitle": "AI 辅助决策与风险博弈：企业级决策沙盒与拍板协议",
      "categoryId": "will",
      "moduleCode": "模块 3",
      "moduleTitle": "敏感性压测与不可逆拍板闸门"
    }
  ],
  "m3": [
    {
      "courseSlug": "vibe-coding-engineering",
      "courseTitle": "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏",
      "categoryId": "hands",
      "moduleCode": "模块 1",
      "moduleTitle": "Plan → Agent 四段式需求蓝图"
    },
    {
      "courseSlug": "vibe-coding-engineering",
      "courseTitle": "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏",
      "categoryId": "hands",
      "moduleCode": "模块 2",
      "moduleTitle": "服务端安全与契约校验防线"
    }
  ],
  "m6": [
    {
      "courseSlug": "vibe-coding-engineering",
      "courseTitle": "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏",
      "categoryId": "hands",
      "moduleCode": "模块 4",
      "moduleTitle": "拦截测试作弊与独立评审"
    }
  ],
  "m7": [
    {
      "courseSlug": "vibe-coding-engineering",
      "courseTitle": "理科与工程领域的 Vibe Coding：白盒全栈实战与生产护栏",
      "categoryId": "hands",
      "moduleCode": "模块 5",
      "moduleTitle": "高频报错白盒急救与效能度量"
    },
    {
      "courseSlug": "ai-research-decision",
      "courseTitle": "AI Coding 研究分析与 Vibe Coding 辅助决策",
      "categoryId": "will",
      "moduleCode": "模块 4",
      "moduleTitle": "AI 投入决策与效能度量"
    }
  ]
};

export function getCategoryById(
  id: SecondBrainCategoryId
): SecondBrainCategory | undefined {
  return SECOND_BRAIN_CATEGORIES.find((c) => c.id === id);
}

export function getCourseBySlug(slug: string): CatalogCourse | undefined {
  return CATALOG_COURSES.find((c) => c.slug === slug);
}

export function getCoursesByCategory(
  id: SecondBrainCategoryId
): CatalogCourse[] {
  return CATALOG_COURSES.filter((c) => c.categoryId === id);
}

export function getReverseRefsForModule(
  moduleId: string
): AiCodingReverseRef[] {
  return AI_CODING_REVERSE_REFS[moduleId] ?? [];
}
