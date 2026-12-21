import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M4/M7：Skill 要先无技能基线 + 等长对照，再谈安装 */
export const AGENT_SKILLS_EVAL_BASELINE_LENGTH_POST: BlogPostRecord = {
  slug: "agent-skills-eval-baseline-and-length-control",
  title: "Agent Skill 别先装再信：无技能基线与等长对照才算数",
  subtitle: "市场上多数 Skill 从未被测过；帮过一个模型，换仓换模型可能整段翻车",
  summary:
    "Skill 只是多塞进上下文的说明文字，本身不改模型权重。结合课程 M4/M7 与 X 上 Skill 评测长文：隐藏测试门禁、自写测试质量标签、无技能基线与等长无关文本对照；并对照公开研究——注入技能常降分、跨模型增益相关近零——说明安装前必须在你的任务与模型上重测。",
  contentType: "article",
  status: "published",
  version: "v1.0",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-15",
  readingMinutes: 10,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.0 (2026-12-15)：首发。对照 X 上 Skill 评测框架与等长对照纪律，接到 M4/M7 与 CI 硬闸。",
  ],
  tags: ["AgentSkill", "评测", "等长对照", "基线", "Harness工程"],
  relatedModuleIds: ["m4", "m7", "m1"],
  relatedCaseIds: [],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M4/M7 黄金集与硬门禁评测纪律",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程要求变更可回归；Skill/提示词变更与模型变更同一套留出集",
    },
    {
      type: "paper",
      label: "Agent Skills Specification (agentskills.io) 开放规范",
      url: "/assets/docs/agentskills-spec.html",
      note: "已归档本地摘要（涵盖 SKILL.md 命名约束、三阶段渐进式披露与 Non-goals 安全门禁）",
    },
    {
      type: "paper",
      label: "X：@sermakarevich《Evals: how to know whether an AI system actually works》",
      url: "https://x.com/sermakarevich/status/2106453816757354947",
      note: "2026-10。Agent 要评最终状态与路径；pass@k vs pass^k；成本按做成一次计；能力涨不等于可靠度涨",
    },
  ],
  seoTitle: "Agent Skill 评测：无技能基线与等长对照",
  seoDescription:
    "说明如何用隐藏测试、自写测试标签、无技能基线与等长无关文本对照，判断共享 Skill 是否真的帮到你的模型与仓库环境。",
  seoKeywords: ["Agent Skill", "评测", "等长对照", "基线", "pass^k"],
  geoDirectAnswer:
    "Skill 是上下文里的说明，不是已验证插件。先在无技能基线上跑你的真实任务，再跑该 Skill，并加一段等长无关文本作对照；只在你的模型与环境上接受增益，并盯成本与诚实完成。",
  geoKeyTakeaways: [
    "公开注入实验：多模型通过率常下降，全模型都增益的技能-项目对约 1%",
    "同一 Skill 可在一模型 +33、另一模型 −22；跨模型增益相关近零",
    "等长对照区分「想法有用」与「多塞字就有用」",
    "隐藏测试不过则无论效果；自写测试要能在旧代码与植入故障上失败",
  ],
  faqItems: [
    {
      question: "没有几十道题能不能测？",
      answer:
        "可以先从你最痛的 5–10 道真实仓任务起步，每臂至少 2–3 次；区间会宽，但够用来丢掉明显有害或只涨 token 的 Skill。",
    },
    {
      question: "等长对照是不是多此一举？",
      answer:
        "不是。公开研究里，等长无关文本就能让分数移动数个点。赢了基线却输给等长对照，说明没有可迁移的想法，只是多喂了字。",
    },
    {
      question: "和把规则写进 CI 什么关系？",
      answer:
        "能机检的别塞进 Skill。Skill 只保留模型需要临场判断的点；体积、禁区、测试完整性仍归 CI——见完成定义硬闸文。",
    },
  ],
  wikilinks: [
    "choose-right-llm-for-ai-agent-8-steps",
    "ci-gates-over-agents-md-completion-evidence",
    "agents-md-rules-vs-shared-knowledge-memory",
    "pr-review-agent-precision-first-own-history",
  ],
  socialLinks: {
    wechat: "/blog/agent-skills-eval-baseline-and-length-control",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：Skill 市场很大，证据很少

Skill 本质上是**任务前或任务中读入的说明文件**。模型权重不变，变的是上下文里多了一段文字——和你粘贴任意段落一样，行为会变，但**变好不是默认选项**。

课程 **M4/M7** 已经要求：换模型、换提示、换检索规则，都要回跑留出集。共享 Skill 往往跳过这一步：装上、看一次 demo、合进团队默认配置。然后 token 涨了，通过率却可能掉了。

## 二、对照：先写可测目标，再跑多臂对照

[@sermakarevich 2026 年 10 月 19 日的长文](https://x.com/sermakarevich/status/2112198653469241856)把「自己写 Skill / 要不要装别人的」收成可执行评测，而不是口味投票。

**公开信号先泼冷水：**

- 31 个知名仓库公开 Skill，注入到 50 个 Web 项目、四模型：四个模型通过率**都降**；Sonnet 4 在两次尝试口径下约 **−4.2** 分；token 视模型涨约 **72%–394%**（Signal or Noise）。
- 技能-项目对里，**四个模型都增益的只有约 1%**。
- 另有 49 个公开软件工程 Skill：39 个零增益，平均约 **+1.2**，token 开销可到 **451%**；个别有害可达约 **−10**（常因指导写给旧库版本）。
- 同一 Skill、同一项目：Sonnet 4 可 **+33**，DeepSeek/Qwen 可 **−22**；跨模型增益相关**约等于零**。

**你自己的评测最小集：**

1. **隐藏测试**：Agent 从未见过；隐藏测试不过，本轮无「效果」可谈。
2. **自写测试标签**（靠跑，不靠读）：critical / useful / nitpick / useless / harmful——要在改前代码与植入小故障上能失败；永不失败的测试直接 useless。
3. **多臂**：无技能基线；完整 Skill；去掉 session hook 的正文；达到同一目标的替代流程；**等长无关但通顺的文本**。
4. **决策**：相对基线**与**等长对照都要更好，且你接受额外成本；否则改写或丢掉。赢了基线却输给等长对照 = **没有可用想法**。

\`\`\`mermaid
flowchart LR
  Base["Arm A: 无技能基线"] --> Eval["统一隐藏测试集"]
  Len["Arm B: 等长无关对照文本"] --> Eval
  Skill["Arm C: 候选 Skill 全量注入"] --> Eval
  Eval --> Judge{"同时优于基线与等长对照？"}
  Judge -->|是且成本可接受| Keep["合入并按模型单独验收"]
  Judge -->|否| Drop["重写或移除（避免无效税）"]
\`\`\`

\`\`\`depth-lens
:::axiom
安装第三方或团队共享 Skill 前，必须用无技能基线与等长无关对照文本做多臂评测；只看单次演示等于盲目加税。
:::mechanism
用从未曝光的隐藏测试集跑分，并行对比无技能、完整 Skill、精简正文与等长对照四组，同时统计 pass^k 稳定性与总成功成本。
:::evidence
公开评测中 31 个知名仓库 Skill 注入 50 个项目后，四个测试模型通过率全部下降，token 成本上涨 72%–394%，仅约 1% 技能-项目对实现全模型增益。
\`\`\`

诚实度（自称做完 vs 隐藏测试）、成本（相对基线的 turns/token/钱）、稳定性（多次、\`pass\` 口径）与「有多少行为至少有一条 critical 测试」一起报——两条 critical 胜过十五条里只有一条 critical。

## 三、对照：可靠度与成功成本，Skill 评测同样适用

[@sermakarevich 关于 Evals 的长文](https://x.com/sermakarevich/status/2106453816757354947)把 Agent 评测与单测错觉拆开：要评**最终状态与路径**；随机性下报告 \`pass@k\` 与 \`pass^k\`；能力两年的涨幅，可靠度往往只跟上约六分之一；成本按**做成一次正确结果**计，而不是单次调用单价。

接到 Skill：一次装上「偶尔做成」不够，要看你关心的 k 次是否稳定；token 涨几倍换几个点，要进 [[choose-right-llm-for-ai-agent-8-steps]] 同一本账。

## 四、课程落地：安装前的五问

| 问 | 过关信号 |
| :--- | :--- |
| 用户任务是什么？ | 好坏定义不写「必须调用本 Skill」 |
| 无技能基线如何？ | 已有多次跑分与失败模式 |
| 等长对照如何？ | Skill 明显优于等长废话 |
| 换模型呢？ | 每个主力模型单独接受 |
| 能机检的呢？ | 已迁出 Skill，进 CI/钩子 |

与 [[ci-gates-over-agents-md-completion-evidence]]、[[agents-md-rules-vs-shared-knowledge-memory]] 一致：短规则 + 硬闸；Skill 是可选加速器，不是信任根。评测形态也呼应 [[pr-review-agent-precision-first-own-history]]——先证明对人有用，再谈覆盖。

---
> 方法与溯源见 [/colophon](/colophon) · 评测门禁见 **M4 / M7 单元**
`,
};
