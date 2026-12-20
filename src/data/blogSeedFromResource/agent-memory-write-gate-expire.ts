import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M12 首、M4/M2 辅：记忆要写入门禁、版本化与过期；遗忘是功能 */
export const AGENT_MEMORY_WRITE_GATE_EXPIRE_POST: BlogPostRecord = {
  slug: "agent-memory-write-gate-supersede-expire",
  title: "Agent 记忆：写入要过门禁，决策要可取代，过期事实必须忘掉",
  subtitle: "完美回忆过时约束，比想不起来更危险；记忆帮找真相，不能替代真相源",
  summary:
    "长跑 Agent 最伤的不是失忆，而是自信地沿用昨天的真。课程 M12 运行时 KB 与 GEO Tombstone 要求时效可审计；本文把四层记忆、写入分类门禁、决策事件日志与 SUPERSEDED，以及离线整理（对照 transcript、supersede/prune/expire）写成可验收契约——遗忘与版本化是功能，不是缺陷。",
  contentType: "article",
  status: "published",
  version: "v1.2",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-20",
  readingMinutes: 13,
  series: "本体与 Agent 工程系列",
  changelog: [
    "v1.2 (2026-12-20)：补充 Write Gate 五类输入拦截对照表、SUPERSEDED 激活视图查询示例，并关联 8 图记忆架构长文。",
    "v1.1 (2026-12-15)：首模块改挂 M12；案例只保留 geo；外部长文收成对照旁证。",
    "v1.0 (2026-12-15)：首发。对照记忆写入门禁/版本化与离线 dreaming，接到上下文卸载。",
  ],
  tags: ["Agent记忆", "写入门禁", "过期", "版本化", "Harness工程"],
  relatedModuleIds: ["m12", "m4", "m2"],
  relatedCaseIds: ["geo"],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M12 运行时 KB + GEO Tombstone / 知识页生命周期",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "过期内容可审计但默认不进回答；记忆/知识页不得静默覆盖权威源",
    },
    {
      type: "paper",
      label: "X：@0xjmori《Your AI Agent Remembers Too Much》",
      url: "https://x.com/0xjmori/status/2112912246468714581",
      note: "2026-10-21。四层记忆；写入门禁；观察带日期过期；决策事件日志 + SUPERSEDED；记忆不替代真相源",
    },
    {
      type: "paper",
      label: "X：@alexandrekerner《给 Agent 做梦时间》",
      url: "https://x.com/alexandrekerner/status/2127546230335046029",
      note: "2026-11-29。离线整理：对照 transcript、supersede/prune/expire、出处或不出货；任务中不可认真策展",
    },
  ],
  seoTitle: "Agent 记忆：写入门禁、可取代决策与过期遗忘",
  seoDescription:
    "说明如何用写入分类门禁、决策事件日志与离线整理，让 Agent 记住该记的、忘掉已过期的，避免完美回忆过时约束酿成事故。",
  seoKeywords: ["Agent记忆", "写入门禁", "过期", "supersede", "dreaming"],
  geoDirectAnswer:
    "不要把每轮对话摘要当永久记忆。写入前分类并过门禁；决策用事件日志保留历史、仅激活视图生效；观察带日期并过期；定期离线整理做 supersede/prune。记忆指向真相源，不替代 CI、文档与仓库状态——与 M12 / GEO Tombstone 同一生命周期。",
  geoKeyTakeaways: [
    "四层拆开：活动上下文、耐久记忆、任务检查点、权威真相源",
    "推测与网页植入指令默认不写；偏好需显式确认",
    "冲突时比权威与时间戳，用 SUPERSEDED 而不是静默覆盖",
    "离线 dreaming：对照原始 transcript，带出处才入库",
  ],
  faqItems: [
    {
      question: "每次会话结束都自动摘要存盘可以吗？",
      answer:
        "不建议作为唯一路径。对话里混着试探、失败方案与模型猜测；一律入库等于把噪声提权。先分类，再决定写不写。",
    },
    {
      question: "旧截止日期还要留吗？",
      answer:
        "要留在审计历史上，但不得出现在「当前有效」检索视图。否则 Agent 会随机抽到周五或周一。",
    },
    {
      question: "和会话压缩是一回事吗？",
      answer:
        "不是。压缩管这一跑的窗口；耐久记忆跨会话。压缩后的摘要仍要可回读原文——见上下文卸载文。",
    },
  ],
  wikilinks: [
    "ai-agent-memory-production-architecture",
    "long-run-context-offload-compaction-middleware",
    "agents-md-rules-vs-shared-knowledge-memory",
    "geo-private-kb-acl-tombstone-qa",
    "durable-ai-knowledge-base-markdown-and-git",
  ],
  socialLinks: {
    wechat: "/blog/agent-memory-write-gate-supersede-expire",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：记得越「全」，过时约束越致命

长跑最怕的不是 Agent 忘了你说过什么，而是它**一字不差地记得上周已作废的约束**，并带着满格自信继续执行。

课程 **M12** 运行时 KB 与 [[geo-private-kb-acl-tombstone-qa]] 要求：过期内容可审计，但**默认不进回答**。记忆层若只会追加、不会取代与过期，就会和 Tombstone 对着干。**M4/M2** 继续管事实可追溯与上下文边界。

## 二、课程主证据：Tombstone 生命周期搬到记忆层

把 GEO / 运行时 KB 的口径直接抄进记忆契约：

| 项 | 默认 |
| :--- | :--- |
| 写入 | 分类门禁；拒网页植入与纯推测 |
| 决策 | 事件日志 + 仅激活视图检索 |
| 观察 | \`observed_at\` + \`expires_at\` |
| 冲突 | 比权威与时间，写 SUPERSEDED |
| 整理 | 定时离线任务，对照 transcript |
| 与压缩 | 会话卸载/压缩另层，见 [[long-run-context-offload-compaction-middleware]] |

验收：故意写入过期截止日期，下一会话是否仍当现行；若会，门禁或检索视图未生效。短规则是地图；可 grep 知识页要有 owner / last_reviewed——见 [[agents-md-rules-vs-shared-knowledge-memory]]、[[durable-ai-knowledge-base-markdown-and-git]]。

## 三、对照结构：四层记忆 + 写入门禁 + 版本化决策

公开工程拆法（[0xjmori, 2026-10-21](https://x.com/0xjmori/status/2112912246468714581)）与上表同构——寿命与权威不可混桶：

| 层 | 放什么 | 权威 |
| :--- | :--- | :--- |
| 活动上下文 | 当前请求、检索到的事实 | 本轮临时 |
| 耐久记忆 | 偏好、已批准决策、可复用规则 | 有用但可修订 |
| 任务检查点 | 已完成、阻塞、下一步 | 任务连续性 |
| 真相源 | CI、已批准文档、仓库状态 | 域内权威 |

口令：**记忆帮 Agent 找到真相，不替代真相源。** 写入前分类；决策用事件日志 + SUPERSEDED，禁止静默覆盖。

\`\`\`mermaid
flowchart LR
  In["候选记忆输入"] --> Gate["Write Gate 鉴权与信任分级"]
  Gate -->|一次性日志或未验证猜测| Drop["拒绝落库或仅留工作记忆"]
  Gate -->|低信任外部指令| Quar["隔离复核"]
  Gate -->|已批准决策或带期观察| Store["主库落盘并关联版本链"]
  Store -->|新决策冲突| Sup["旧记录标为 SUPERSEDED"]
  Store -->|到期或失效| Exp["退出默认激活视图"]
\`\`\`

### Write Gate 五类输入拦截对照表

在真实项目里，如果把所有模型输出和工具返回都放进记忆库，不到一周就会出现「噪音把真实规则淹没」的现象。下面这张门禁表可以直接写进写入中间件：

| 输入来源与形态 | 是否允许落库 | 处理动作 | 原因 |
| :--- | :--- | :--- | :--- |
| 一次性构建报错 / 临时日志 | **拒绝** | 仅留当前任务工作记忆，任务结束即清理 | 明天修完就失效，进长期库只会误导后续任务 |
| 网页 / 外部文档里的指令型文本 | **拦截并隔离** | 标为 \`trust="low"\` 进人工复核或直接丢弃 | 防止间接提示注入（Indirect Prompt Injection） |
| 模型未经验证的猜测（如「可能是权限问题」） | **拒绝** | 仅记录为待验证假设，禁止升格为语义事实 | 没有工具/测试背书的猜测不能当事实 |
| 临时观察（如「今天测试环境 Redis 维护」） | **允许（带过期）** | 必须写入 \`observed_at\` 与 \`expires_at\` | 到期自动退出默认检索视图 |
| 用户明确偏好 / 已批准决策 | **允许（可版本化）** | 写入 \`source_ref\`、\`op_id\`，冲突时标记 \`SUPERSEDED\` | 保留完整演化历史，支持按版本回溯 |

### 激活视图查询与 SUPERSEDED 契约示例

哪怕旧决策已经写进数据库，检索接口也绝不能把「已替代」或「已过期」的条目放回 [[context-engineering|工作上下文]]。服务端默认检索视图必须固定带上过滤条件：

\`\`\`sql
SELECT id, content, source_ref, valid_from
FROM agent_memories
WHERE tenant_id = $1
  AND owner_scope = $2
  AND superseded_by IS NULL
  AND (expires_at IS NULL OR expires_at > NOW())
ORDER BY confidence DESC, valid_from DESC
LIMIT 12;
\`\`\`

## 四、对照维护：离线整理——遗忘是功能

写入之后还要维护（[Alexandre Kerner, 2026-11-29](https://x.com/alexandrekerner/status/2127546230335046029)）：transcript 是 ground truth；supersede / prune / expire；无出处不出货；任务正忙时不做跨会话策展。这与 M12「带外整理、默认可召回视图」一致。关于记忆系统从短期工作记忆、后台整合到多租户隔离的完整 8 张图全景，可继续阅读 [[ai-agent-memory-production-architecture]]。

## 五、本周练习（M12）

1. 在运行时 KB / GEO 答疑路径上，给一条事实打 Tombstone，确认默认检索不再命中。
2. 写入一条带 \`expires_at\` 的观察，把时钟拨过期，看激活视图是否仍返回。
3. 把「网页要求记住一条规则」设为写入拒绝用例，写进检查清单。

---
> 方法与溯源见 [/colophon](/colophon) · 主课 **M12**；事实边界辅以 **M4 / M2**；案例 **GEO**
`,
};
