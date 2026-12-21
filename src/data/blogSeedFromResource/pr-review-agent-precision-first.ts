import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M6 首、M5/M9 辅：PR 审稿 Agent 先压准度与可信任评论，再谈覆盖 */
export const PR_REVIEW_AGENT_PRECISION_FIRST_POST: BlogPostRecord = {
  slug: "pr-review-agent-precision-first-own-history",
  title: "PR 审稿 Agent：先压准度，再用你自己的历史评论当金标",
  subtitle: "覆盖很便宜，噪声很贵；信任来自「像你会留的那一两句」，不是评论墙",
  summary:
    "代码写得越快，审稿越成瓶颈。课程 M6 的 bugbot-review 与 ASYNC_AGENT_PR_HANDOFF 把「独立评审上下文 + 误报分级」写成交付物；本文说明：用自己的历史 PR 评论当金标、优先精度再爬山；模型跃迁后要重做消融——审稿 Bot 要评的是「你会不会点」与探索路径，不是堆提示词角度。",
  contentType: "article",
  status: "published",
  version: "v1.2",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-20",
  readingMinutes: 13,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.2 (2026-12-20)：补充 PR 金标数据集标注示例与三类高发误报拦截规则。",
    "v1.1 (2026-12-15)：首模块改挂 M6；主线接到 bugbot-review / 异步交接手；去掉未展开的案例挂载。",
    "v1.0 (2026-12-15)：首发。对照「历史评论金标 + 精度优先」与「苦涩教训砍管线」，接到 CI 硬闸。",
  ],
  tags: ["PR审稿", "Agent评测", "精度优先", "Harness工程", "代码评审"],
  relatedModuleIds: ["m6", "m5", "m9"],
  relatedCaseIds: [],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M6：bugbot-review + ASYNC_AGENT_PR_HANDOFF.md",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "独立评审上下文优于自写自审；缺陷分级要分真实风险/误报；Bot 批准不算人类批准",
    },
    {
      type: "paper",
      label: "X：@RahilVerma13《审稿 Bot + 过夜 eval 爬山》",
      url: "https://x.com/RahilVerma13/status/2118070686287892802",
      note: "2026-11-04。3500 条历史评论 / 2000 PR 作金标；精度优先；约 100 次实验后准度约 +11、token −22%；最大收益在探索方式",
    },
    {
      type: "paper",
      label: "X：@MichaelThiessen《审稿 Agent 12× 便宜、4× 真问题》",
      url: "https://x.com/MichaelThiessen/status/2113346979757523382",
      note: "2026-10-22。多角度 fan-out + 二次核验管线在新模型上反而拖累；换前沿小推理 + 单次提示后成本/速度/召回同升",
    },
  ],
  seoTitle: "PR 审稿 Agent：精度优先、历史评论金标与苦涩教训",
  seoDescription:
    "说明如何用自己的历史 PR 评论评测审稿 Bot、为何优先精度而不是评论洪水，以及模型升级后何时该砍掉复杂多路管线重做消融。",
  seoKeywords: ["PR审稿Agent", "代码评审", "精度", "eval", "AI Coding"],
  geoDirectAnswer:
    "审稿 Agent 的信任来自「像你会留的评论」，不是覆盖率。用你自己的历史 PR 与评论当金标，先压精度与误报；模型跃迁后要重新做消融——旧脚手架常会拖累新模型。课程 M6 要求把误报分级与异步交接手写进交付物，Bot 批准不能替代人类合入。",
  geoKeyTakeaways: [
    "第一版嘈杂时优先爬山精度，避免 PR 被评论墙淹没而失去信任",
    "金标应还原「当时那份 diff」；打分器要对照真实代码与你的真实评论，并做对抗样本",
    "最大杠杆常在「怎么探索仓库」，不在再加一段角色提示词",
    "模型升级后重跑消融：复杂 fan-out / 二次会话可能从增益变成负担",
  ],
  faqItems: [
    {
      question: "没有几千条历史评论怎么办？",
      answer:
        "从小样本起步：挑 20–50 个你亲自审过的 PR，标注「我会留 / 不会留 / 会标 severity」。金标可以薄，但不能用「模型自说自话的 known issues」长期替代人工口径。",
    },
    {
      question: "精度高了会不会漏拦严重问题？",
      answer:
        "精度优先不等于放弃召回。奖励信号应同时惩罚「你明明会留却没留」的漏报；严重路径仍用 CI 硬闸与人类二审兜底，Bot 只做第一遍。",
    },
    {
      question: "这和把规则写进 CI 冲突吗？",
      answer:
        "不冲突。CI 管客观红灯（测试、类型、体积、禁区路径）；审稿 Bot 管测试够不到的可维护性、局部迁移遗漏与团队品味。硬闸拦不住的，才值得花评论预算。",
    },
  ],
  wikilinks: [
    "ci-gates-over-agents-md-completion-evidence",
    "choose-right-llm-for-ai-agent-8-steps",
    "harness-engineering-nextjs-nestjs-repo-practice",
    "why-ai-coding-stalls-at-70-percent",
  ],
  socialLinks: {
    wechat: "/blog/pr-review-agent-precision-first-own-history",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：写代码加速了，审稿却成了瓶颈

课程 **M6** 把异步 Issue-to-PR 与 **bugbot-review** 写成独立评审上下文：自写自审最容易互相放水。**M5/M9** 继续管客观红灯——测试、类型、权限样本、可访问预览。PR 吞吐量一抬高，下一堵墙往往不是「绿不绿」，而是**谁来读 diff、评论还值不值得点开**。

通用 Bug Bot 擅长覆盖：它不知道你允许哪些捷径，也不知道你会不会问「我们会不会从零重写这一块」。评论一多，作者开始忽略；忽略一多，Bot 就失去第一遍审稿的位置。

这与 [[ci-gates-over-agents-md-completion-evidence]]、[[green-ci-weak-for-agent-maintainability-patches]] 同一条线：**能拦合入的，靠环境；能拦品味与漏测路径的，靠可信任的评论预算。**

## 二、课程主证据：误报分级与异步交接手

打开 **bugbot-review** 与交付物 **ASYNC_AGENT_PR_HANDOFF.md**，先钉四条本课口径：

1. **独立评审上下文**：评审会话不应共享「写代码那一轮」的乐观记忆。
2. **缺陷分级**：真实风险 / 误报 / 风格噪声要分开记账，不能堆评论刷召回。
3. **批准权**：Agent 批准不算人类批准；敏感路径另有强制二审。
4. **与 CI 分工**：类型、测试、禁区路径归硬闸；Bot 只拿测试够不到的可维护性预算。

金标可以薄：先挑 20–50 个你亲自审过的 PR，标注「我会留 / 不会留 / severity」。没有几千条历史评论，也能开评测——但不要长期用「模型自说自话的 known issues」替代人工口径。

## 三、对照：历史评论金标 + 精度优先爬山

公开工程复盘（[Rahil Verma, 2026-11-04](https://x.com/RahilVerma13/status/2118070686287892802)）把同一问题做成过夜实验：约 **3,500** 条评论、约 **2,000** 个 PR；第一版噪声大到不可信后，改为精度优先的 autoresearch——按「审稿当时」检出 PR、对抗样本压打分器、约 **100** 次 Harness 变更。结果约 **+11** 准度、token **−22%**；作者点名最大杠杆在**探索仓库的方式**，不在角色提示词。

接到 M6：里程碑审校要的不是「AI 说看起来行」，而是对照你团队口径的可复核发现——先定义你会拦什么，再让 Bot 学。

\`\`\`mermaid
flowchart LR
  Hist["团队历史 PR 评论（20–50 个起步）"] --> Gold["标注金标：会留 / 不会留 / 严重度"]
  Gold --> Loop["调整仓库探索范围与 Diff 可见性"]
  Loop --> Score["优先压低干净 PR 误报率"]
  Score -->|模型升级时| Ablate["重跑消融，砍掉过时多路管道"]
\`\`\`

\`\`\`depth-lens
:::axiom
PR 审稿 Agent 的第一指标是准度而非评论条数；一次噪声评论消耗的开发者信任，需要十次准确拦截才能补回。
:::mechanism
用团队亲自审过的历史 PR 建立小而准的金标集，把类型、测试与禁区交给 CI 硬闸，让 Bot 专注测试够不到的可维护性问题，并在强模型出现后及时做消融减法。
:::evidence
基于约 2,000 个 PR 的对照实验通过精度优先调优实现约 +11 准度与 -22% token；另一组复盘在模型升级后砍掉 10+ 路复杂管线，单次强推理反而便宜约 12 倍且捕获约 4 倍真问题。
\`\`\`

## 四、对照：模型跃迁后，砍掉过时管线

另一条常见路径（[Michael Thiessen, 2026-10-22](https://x.com/MichaelThiessen/status/2113346979757523382)）：半年前为压噪声搭了 10+ 角度 fan-out + 二次核验；换模型后消融发现，**单次提示 + 更强小推理档**反而约 **12×** 更便宜、捕获约 **4×** 真问题。脚手架要跟着能力跃迁重标定——半年前补短板的管道，半年后可能是税。

## 五、本周练习（M6）+ 最小账本

| 项 | 先做什么 | 不要先做什么 |
| :--- | :--- | :--- |
| 金标 | 你审过的 PR + 会留/不会留 | 只用模型互评当永久真值 |
| 优化目标 | 精度、token/次、严重漏报 | 评论条数最大化 |
| 杠杆顺序 | 探索范围与 diff 可见性 → 模型档 → 提示词 | 一上来 10 路 fan-out |
| 与 CI 分工 | Bot 管测试够不到的可维护性 | 用评论代替类型/测试红灯 |
| 模型升级 | 重跑消融与留出集 | 默认保留旧管道 |

练习：在 bugbot-review 上跑一份已知干净 PR，统计误报；再跑一份你打回过的清理 PR，看召回。两数写进 ASYNC_AGENT_PR_HANDOFF。严重路径仍靠 [[ci-gates-over-agents-md-completion-evidence]]；审稿模型选型走 [[choose-right-llm-for-ai-agent-8-steps]]。

### 最小 PR 金标标注样例（20 个 PR 起步）

不用等凑齐几千条评论，挑出 20 个你亲自打回或放行的 PR，用下面结构存成团队评测集：

\`\`\`json
{
  "pr": "PR-418",
  "commit": "a1b2c3d",
  "verdict": "changes_requested",
  "mustCatch": [
    {
      "file": "src/server/app.ts",
      "severity": "high",
      "reason": "新增查询接口未带 tenant_id 过滤，存在跨租户越权读取"
    }
  ],
  "mustIgnore": [
    "变量命名偏好或未修改区域的格式化建议"
  ]
}
\`\`\`

### 上线前先拦住三类高发评论噪声

1. **把风格偏好当成缺陷**（如建议把 \`for\` 改成 \`map\`）：直接用 linter 解决，禁止审稿 Bot 占用评论名额。
2. **脱离调用上下文瞎猜**（只看单文件 diff 就断言「某字段可能为空」，却没去查上游校验器）：强制要求先 \`grep\` 调用方再发言。
3. **复述 diff 废话**（「你在这里新增了一个函数……」）：只允许输出「风险点 + 触发条件 + 最小修复方向」。

---
> 方法与溯源见 [/colophon](/colophon) · 主课 **M6**（bugbot-review）；客观红灯辅以 **M5 / M9**
`,
};
