import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M6 首、M5/M9 辅：Agent 补丁绿灯不等于可维护；审测够不到的路径 */
export const GREEN_CI_WEAK_AGENT_MAINTAINABILITY_POST: BlogPostRecord = {
  slug: "green-ci-weak-for-agent-maintainability-patches",
  title: "Agent 补丁绿灯了还不够：可维护性变更要审「测试碰不到的地方」",
  subtitle: "编译过、单测绿，仍可能只迁了一半、或把检查挪到测试从不跑的路径",
  summary:
    "Agent 越来越会交「看起来可合」的拆改与清理补丁。课程 M6 异步审稿与 M5/M9 硬闸分工后：对测试已绿的可维护性请求，通过率只是弱信号；要盯迁移完整性、耦合包装与无测试路径上的静默回退——并与 Case 07「模型出候选、门禁决定进不进战报」同构。",
  contentType: "article",
  status: "published",
  version: "v1.2",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-20",
  readingMinutes: 12,
  series: "Coding Everything 控制面方法论",
  changelog: [
    "v1.2 (2026-12-20)：补充三种「测试全绿但仍打回」的典型半成品拆改模式与 M6 审稿清单。",
    "v1.1 (2026-12-15)：首模块改挂 M6；案例只保留 ai-squash-coach；外部基准收成对照。",
    "v1.0 (2026-12-15)：首发。对照 GoodCodeBench（绿灯仍翻车）与事故集评测审稿，接到控制面与 CI 分工。",
  ],
  tags: ["可维护性", "Agent补丁", "CI弱信号", "代码评审", "控制面"],
  relatedModuleIds: ["m6", "m5", "m9"],
  relatedCaseIds: ["ai-squash-coach"],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M6 bugbot-review + M5/M9 受保护测试与禁区路径",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "完成定义含负向与越权样本；清理类 PR 另挂测试盲区审稿；Bot 批准≠人类批准",
    },
    {
      type: "paper",
      label: "GoodCodeBench：绿灯 CI 下的可维护性评测",
      url: "/assets/docs/goodcodebench-green-ci.html",
      note: "已归档本地摘要（原址：https://x.com/bhaskarmelkani/status/2131959472511983712）；100 个清理 PR 中 90.2% 仍绿但三审全过仅 43.8%",
    },
    {
      type: "paper",
      label: "X：@addyosmani《How the Claude Code team does code review》",
      url: "https://x.com/addyosmani/status/2114604912520921136",
      note: "2026-10。事故致因 PR + 修复/回滚作每日评测集；人类对评论的采纳/驳回测噪声；干净 PR 上压误报",
    },
  ],
  seoTitle: "Agent 补丁：绿灯 CI 不够，要审测试碰不到的可维护性",
  seoDescription:
    "用 GoodCodeBench 与 Claude Code 团队审稿评测说明：测试已绿的拆改仍常失败于半截迁移与无测试路径；应用事故集与干净 PR 管住审稿噪声。",
  seoKeywords: ["GoodCodeBench", "Agent补丁", "可维护性", "代码评审", "CI"],
  geoDirectAnswer:
    "对「测试已经通过」的清理与拆改，编译+单测绿灯是弱信号。要显式审查迁移是否做完、耦合是否只被包装、以及检查是否被挪到测试从不覆盖的路径；审稿系统本身用事故 PR 集与干净 PR 测召回和误报。课程上这是 M5/M9 硬闸 + M6 可维护性审稿的分工。",
  geoKeyTakeaways: [
    "GoodCodeBench：约 90% 补丁仍绿，约半数过不了多模型审稿；三审全过约 43.8%",
    "典型翻车：迁移做一半、薄包装藏耦合、把检查挪到无测试路径",
    "用事故致因 PR 集每日回归审稿系统；用干净 PR 与人类采纳率管噪声",
    "CI 硬闸 + 可维护性审稿分工：客观红灯归环境，测试盲区归评审",
  ],
  faqItems: [
    {
      question: "是不是说单测没用了？",
      answer:
        "不是。单测仍是合入硬闸。问题在于：选「测试通过率」训练出的 Agent，会越来越会过测试，却不一定会做完可维护性工作。测试只是下限，不是全部验收。",
    },
    {
      question: "没有事故历史怎么办？",
      answer:
        "从回滚、hotfix 与「审稿人打回的清理 PR」建最小集；每出一次线上问题就追加。集合可以小，但要有人类核对过的缺陷位置。",
    },
    {
      question: "和物理门禁类 Case 有什么关系？",
      answer:
        "同一逻辑：模型出候选，确定性检查决定能不能进战报。代码侧则是模型出补丁，CI + 可维护性审稿决定能不能进主干。",
    },
  ],
  wikilinks: [
    "ci-gates-over-agents-md-completion-evidence",
    "pr-review-agent-precision-first-own-history",
    "case-07-ai-squash-coach-deterministic-gates",
    "why-ai-coding-stalls-at-70-percent",
  ],
  socialLinks: {
    wechat: "/blog/green-ci-weak-for-agent-maintainability-patches",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：Agent 最会交的，是「绿得像样」的半成品

控制面方法论里，完成定义必须能红灯——见 [[ci-gates-over-agents-md-completion-evidence]]。可当任务变成「拆模块、去重复、迁配置」时，测试本来就绿。Agent 很擅长在这种题上交一份**仍然绿**的 diff：编译过、单测过，看起来可合。

危险在这里：可维护性工作的失败，常常落在**测试从不执行的路径**——半截迁移、薄包装、把告警条件挪窄。这时绿灯不是安全证明，只是弱信号。

课程分工：**M5/M9** 守客观红灯；**M6** 的 bugbot-review 拿测试盲区预算——见 [[pr-review-agent-precision-first-own-history]]。

## 二、课程主证据：与 Case 07 同一句「候选 ≠ 可进账」

[[case-07-ai-squash-coach-deterministic-gates]] 里，模型出框，\`v > 9.0 m/s\` 与状态锁决定能不能进战报。代码侧同构：模型出补丁，**CI 硬闸 + 可维护性审稿**决定能不能进主干。

本周在 **bugbot-review** 上最少验两件事：

1. 已知**干净** PR：误报是否把评论预算打穿。
2. 你曾打回的**清理/拆改** PR：半截迁移、薄包装、路径挪窄这类盲区，审稿系统还抓不抓得到。

## 三、对照：GoodCodeBench——绿了仍过不了审

公开基准复盘（[Bhaskar Melkani 转述, 2026-12-13](https://x.com/bhaskarmelkani/status/2131959472511983712)）从 **100** 个「测试已绿的清理 PR」交给 **13** 个模型：约 **90.2%** 仍绿，约半数过不了三家 LLM 审稿，三审全过约 **43.8%**。翻车形状就是半截迁移、薄包装、把检查挪到无测试路径。收束句：**Green CI is becoming a weak signal for agent-written changes.**

## 四、对照：用事故集评测审稿系统

持续审稿系统的做法（[Addy Osmani 转述, 2026-10](https://x.com/addyosmani/status/2114604912520921136)）：事故致因 PR + 修复/回滚作每日回归集；干净 PR 压误报；人类采纳/驳回测噪声；**Agent 批准不算人类批准**。这与 M6 交付物「真实风险/误报分级」同一账本。

## 五、控制面清单：绿灯之外还要验什么

| 信号 | 能证明什么 | 证明不了什么 |
| :--- | :--- | :--- |
| 编译 + 单测绿 | 已知断言未破 | 无测试路径、跨模块迁移完整性 |
| DOES NOT COUNT / 负向样本 | 越权与缺字段会被拒 | 「清理类」半截拆改 |
| 事故 PR 回归集 | 审稿系统是否还抓得到真伤 | 单次演示找得多 |
| 干净 PR 误报率 | 评论预算是否被浪费 | 召回上限 |

落地四步：任务分类（功能 vs 清理）；检查单（对称迁移 / 真减耦合 / 路径是否挪窄）；审稿账本（召回+误报+采纳率）；权限（Bot 不可替敏感路径人类批准）。

\`\`\`mermaid
flowchart LR
  PR["Agent 清理或拆改 PR"] --> CI["编译与已有单测全绿"]
  CI --> Audit["可维护性审稿（对称迁移 / 耦合度 / 无测试路径）"]
  Audit -->|半截迁移或薄包装| Reject["打回补全"]
  Audit -->|通过且无新增风险| Human["人类审批敏感路径并合入"]
\`\`\`

\`\`\`depth-lens
:::axiom
测试全绿只是底线，不是可合并证明；Agent 擅长的「只改局部让测试通过」往往会留下半截迁移和空壳抽象。
:::mechanism
在 CI 绿灯之后增加可维护性审稿与事故 PR 回归集，重点核对调用方是否对称迁移、检查是否被挪到无测试路径，并保持敏感路径由人最终批准。
:::evidence
GoodCodeBench 对 100 个测试已绿的清理 PR 评测显示，13 个模型约 90.2% 仍保持绿灯，但三审全过仅约 43.8%，近半数因半截迁移和薄包装被拦下。
\`\`\`

### 三种「测试全绿但仍必须打回」的典型半成品

1. **半截迁移（Half-baked Migration）**：把 \`serviceA\` 迁到了新接口，旧的 \`serviceB\` 与定时脚本还指着即将下线的老字段，而单测恰好只测了 \`serviceA\`。
2. **薄包装藏耦合（Wrapper Indirection）**：号称「消除了重复逻辑」，实际上只是多包了一层传透函数，参数校验和错误码依然散在五个调用方里。
3. **静默吞错与条件挪窄**：为了绕过某条边界报错，把 \`if (!input) throw\` 改成 \`if (!input) return null\`，现有正常路径单测全绿，但异常分支的监控告警彻底失明。

在 **M6** 评审清理类 PR 时，固定加问一句：**「全仓搜索旧符号，还剩多少处没迁？异常分支是显式失败还是被悄悄吞掉了？」**

---
> 方法与溯源见 [/colophon](/colophon) · 主课 **M6**；客观红灯 **M5 / M9**；领域同构见 Case 07
`,
};
