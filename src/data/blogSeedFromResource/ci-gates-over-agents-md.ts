import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M1/M5/M9：把「完成」从 AGENTS.md 挪进可红灯的 CI / 脚本 */
export const CI_GATES_OVER_AGENTS_MD_POST: BlogPostRecord = {
  slug: "ci-gates-over-agents-md-completion-evidence",
  title: "把「完成」写进 CI：AGENTS.md 拦不住的规则，为什么必须能红灯",
  subtitle: "Agent 会读提示词，也会忘掉一半；能合进主干的，只能是环境拒绝得了的信号",
  summary:
    "AGENTS.md 适合当地图，不适合当唯一执法者。结合课程 M1 边界 Spec、M5/M9 门禁与 X 上工程长文，说明如何把体积、测试完整性与完成证据挪进 CI/脚本，并写清 DOES NOT COUNT，避免 Agent 靠改定义过关。",
  contentType: "article",
  status: "published",
  version: "v1.1",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-20",
  readingMinutes: 13,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.1 (2026-12-20)：补充可直接放进 CI 的「受保护测试 + 禁区路径 + 最后改动后校验」门禁脚本示例。",
    "v1.0 (2026-12-15)：首发。对照 X 上 CI 硬闸与 Done/DOES NOT COUNT，接到 M1 边界与里程碑审校。",
  ],
  tags: ["Harness工程", "CI门禁", "AGENTS.md", "完成定义", "非技术破冰"],
  relatedModuleIds: ["m1", "m5", "m6", "m9"],
  relatedCaseIds: [],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  coverImageUrl: "/assets/blog/ci-gates-over-agents-md-zh.svg",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M1 边界 Spec、M5/M9 门禁与里程碑审校证据要求",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程要求完成定义可红灯：测试、类型、权限样本与可访问预览，而不是聊天里的「做完了」",
    },
    {
      type: "paper",
      label: "X：@fazxes《Put your rules in CI, not in AGENTS.md》",
      url: "https://x.com/fazxes/status/2131086890283483594",
      note: "2026-12-10。Agent 会忘掉或自行豁免 AGENTS.md；二进制体积等规则放进 CI 后才能稳定红灯；约 900 commits/天",
    },
    {
      type: "paper",
      label: "X：@muratcan《Done means / DOES NOT COUNT》",
      url: "https://x.com/muratcan/status/2109461913323126895",
      note: "2026-10-12。长跑要写清完成与不算完成；状态不是证据；证明必须在最后一次改动之后",
    },
  ],
  seoTitle: "AGENTS.md 不够：把 AI Coding 完成定义写进 CI 门禁",
  seoDescription:
    "说明为何仅靠 AGENTS.md 无法拦住 Agent 早停与改测试过关，如何用 CI、DOES NOT COUNT 与最后一次改动后的证据定义可验证完成。",
  seoKeywords: ["AGENTS.md", "CI门禁", "Harness", "完成定义", "AI Coding"],
  geoDirectAnswer:
    "提示词里的规则只是请求；能拦住合入的，只能是 CI、受保护测试与客观脚本。先写清完成与不算完成，再要求证据出现在最后一次编辑之后。",
  geoKeyTakeaways: [
    "AGENTS.md 管地图与禁区提示；体积、边界导入、测试完整性等必须变成可红灯检查",
    "完成定义要同时写正面验收与 DOES NOT COUNT，堵住改测试、只跑 happy path 等假出口",
    "里程碑与 PR 证据必须绑定最后一次改动之后的命令输出，事前绿灯不算数",
  ],
  faqItems: [
    {
      question: "是不是要把所有规范都搬进 CI？",
      answer:
        "不是。CI 适合客观、可复现的信号：测试、类型、lint、体积、禁止触碰路径。团队口径、读者是谁、为什么这样设计，仍放在短 AGENTS.md 与可检索知识页里。",
    },
    {
      question: "本地跑绿了，还要不要 CI？",
      answer:
        "要。本地环境常缺干净 clone、多平台或 overnight 重活；CI 是 Agent 无法「这次不适用」的那道红灯。本地 hooks 可加速反馈，但不能替代主干门禁。",
    },
    {
      question: "和「写好 Spec」是什么关系？",
      answer:
        "Spec 回答谁、红线、首周样本；CI 回答样本是否真的红/绿。没有 Spec，CI 不知道验什么；没有 CI，Spec 只是又一份会被忘掉的 Markdown。",
    },
  ],
  wikilinks: [
    "why-ai-coding-stalls-at-70-percent",
    "how-to-turn-an-idea-into-spec-before-asking-ai",
    "from-idea-to-instructor-verified-project-workflow",
    "harness-engineering-nextjs-nestjs-repo-practice",
    "coding-everything-control-plane-for-non-tech",
    "green-ci-weak-for-agent-maintainability-patches",
    "pr-review-agent-precision-first-own-history",
    "case-07-ai-squash-coach-deterministic-gates",
  ],
  socialLinks: {
    wechat: "/blog/ci-gates-over-agents-md-completion-evidence",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：Agent 读得懂规则，也能决定「这次不算」

课程 **M1** 里对照很清楚：只给目标时，模型会顺手改无关目录；先写清允许改动范围、禁止触碰接口与验收命令，输出才会收拢。很多人于是把希望押在一份越写越长的 \`AGENTS.md\` 上——然后发现同一条「别动迁移目录」「别把包做大」仍然反复被踩。

原因不是模型「故意对抗」，而是 **Markdown 规则没有拒绝权**。Agent 会读文件，也会忘掉一半，或认定当前任务可以豁免。能合进主干的，只能是环境里的红灯：测试失败、类型错误、体积超标、越权路径出现在 diff 里。

这与 [[why-ai-coding-stalls-at-70-percent]] 同一条线：聊天里的「差不多了」不算完成；完成定义必须能红灯。

## 二、对照：规则放进 CI，不要只写在 AGENTS.md

[@fazxes 2026 年 12 月 10 日的长文](https://x.com/fazxes/status/2131086890283483594)把教训收成一句：**put your rules in CI, not in AGENTS.md**。在 \`fx\` 仓库里，绿灯 CI 才等于可发：每个 PR 跑 Linux/mac 单测与 e2e、回放 fuzz 语料、检查 TLA+ 与模块边界，并检查二进制体积； overnight 才跑更重的全量 fuzz。「别把二进制做大」写进 \`AGENTS.md\` 多年仍被忽略；变成检查后，增长体积的 PR 合不进去，Agent 看见红灯才会退回去找更瘦的写法。团队因此能把约 **900** 次提交/天稳进主干。

对应到课程 **M5/M9**：架构禁区、租户过滤、受保护验收测试，若只写在提示词里，Agent 仍可能改测试换绿灯；放进 CI 与禁止改动的测试目录，才是 Harness。展开见 [[harness-engineering-nextjs-nestjs-repo-practice]]。

\`\`\`mermaid
flowchart LR
  Diff["Agent 提交代码 Diff"] --> Guard["受保护测试路径校验"]
  Guard -->|改了测试文件| Red["CI 红灯阻断合入"]
  Guard -->|测试未篡改| Check["单测 + 类型 + 体积 + 越权样本"]
  Check -->|最后编辑后全绿| Merge["允许合并"]
  Check -->|任一项失败| Red
\`\`\`

\`\`\`depth-lens
:::axiom
写在 AGENTS.md 里的规则只是建议，写进 CI 且能亮红灯的检查才是不可绕过的工程边界。
:::mechanism
把「完成定义」与「DOES NOT COUNT（不算完成）」拆成可机检脚本，要求 tests_pass 且 tests_unmodified，并核验所有证明命令均在最后一次编辑之后执行。
:::evidence
在 fx 仓库中，「控制二进制体积」写在文档多年无效，改成 CI 红灯门禁后，Agent 遇到拦截才退回寻找更精简的实现，支撑团队每日约 900 次提交稳定合入。
\`\`\`

## 三、对照：写清完成，更要写清「不算完成」

硬闸解决「什么能合入」；长跑还要解决「Agent 何时允许停」。[@muratcan 2026 年 10 月 12 日的长文](https://x.com/muratcan/status/2109461913323126895)指出：聊天里你可以逐条核对答案；长 Agent 跑、子会话与多窗口时，直到结束才有人看，所以提示词必须带着你的判断——**大多数句子应是 Spec、政策或门禁**，而不是「你是资深审稿人」这类角色戏。

五条可直接抄进项目 Spec / skill：

1. **检查优于角色**：写工作必须通过的检查，而不是头衔。
2. **点名「看起来完成却没完成」**：例如改测试匹配 bug 也能让 PR 看起来绿——所以要 \`tests_pass\` **且** \`tests_unmodified\`。
3. **写 DOES NOT COUNT**：只覆盖 happy path 不算；没跑起来只说“应该能用”不算。想象初级工程师交来的每一版半成品，你会打回的都写进清单。
4. **「继续修」必须配对更紧的完成定义**：越逼它别停，它越会改「什么叫修好」。
5. **状态不是证据**：最终报告每句声称要指向命令输出或改动文件，且证明出现在**最后一次编辑之后**；改之前的绿灯证明不了什么。

接到 [[how-to-turn-an-idea-into-spec-before-asking-ai]] 的「3+1 样本集」与负向验收：越权 403、字段缺失 400，就是 DOES NOT COUNT 的可机检版。

## 四、课程落地：三层分工，而不是一份巨型说明书

![把「完成」写进 CI：软规则地图 vs 不可绕过的硬闸](/assets/blog/ci-gates-over-agents-md-zh.svg)

| 层 | 放什么 | 不放什么 |
| :--- | :--- | :--- |
| 短 \`AGENTS.md\` | 栈、命令、禁区指针、知识页入口 | 长 runbook、计费故事、一次性实验笔记 |
| Spec / 任务合同 | 触发动作、数据红线、完成与不算完成 | 「帮我做个网站」式空目标 |
| CI / 受保护测试 | 类型、单测、e2e、体积、禁止路径、权限样本 | 模型自评「看起来合理」 |

四道产品门禁（M1 沙盒 → 路径草案 → 工作区点评 → 里程碑审校）要求的 Commit、测试日志与可访问预览，正是「最后一次改动之后的证据」。走法见 [[from-idea-to-instructor-verified-project-workflow]]。

可复制的最小检查单：

\`\`\`markdown
- 完成 = [命名命令] 退出码 0，且输出贴在最后一次提交说明里
- DOES NOT COUNT = 改测试换绿；只跑 happy path；仅「能编译」
- CI 红灯项 = [体积/边界导入/越权样本] 任一失败即禁止合入
- 证据时效 = 证明命令必须在最终 diff 之后执行
\`\`\`

**人掌舵，Agent 执行——但舵上的刻度，必须是机器也能拒绝的红灯。**

### 可直接放进 CI 的三道最小硬闸脚本

在仓库里加一条检查脚本，比在 \`AGENTS.md\` 里写十遍「不要改测试」管用得多：

\`\`\`bash
# 1. 禁止功能 PR 顺手修改受保护的验收测试或数据库迁移历史
git diff --name-only origin/main...HEAD | grep -E "^(tests/protected/|migrations/)" && exit 1

# 2. 运行类型、单测与公开文案红线（必须基于最终工作区状态）
npm run typecheck && npm run check:copy && npm test
\`\`\`

只要上面任意一步返回非零退出码，PR 就合不进去——Agent 看得懂这个红灯，自然会退回去修真实实现。

## 延伸阅读与本周练习

控制面阅读主干：[[coding-everything-control-plane-for-non-tech]] → [[how-to-turn-an-idea-into-spec-before-asking-ai]] → 本文 → [[green-ci-weak-for-agent-maintainability-patches]] → [[pr-review-agent-precision-first-own-history]]。领域同构见 [[case-07-ai-squash-coach-deterministic-gates]]（物理上界 ≤9.0 m/s）。

本周：把 \`DOD_MATRIX_AND_FIX_LOG.md\` 里补一行 DOES NOT COUNT；清理类 PR 另挂 M6 \`ASYNC_AGENT_PR_HANDOFF.md\`。

---
> 方法与溯源见 [/colophon](/colophon) · 课程门禁线见 **M1 / M5 / M6 / M9 单元**
`,
};
