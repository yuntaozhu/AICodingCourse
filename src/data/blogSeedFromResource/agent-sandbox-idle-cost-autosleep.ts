import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M7/M12：长跑 Agent 的沙盒账单，关键在「醒着等」而不是峰值算力 */
export const AGENT_SANDBOX_IDLE_COST_AUTOSLEEP_POST: BlogPostRecord = {
  slug: "agent-sandbox-idle-cost-autosleep-binpack",
  title: "Agent 沙盒账单：你付的多半是「醒着等」，不是峰值算力",
  subtitle: "多轮 Agent 大部分时间在等推理与工具；不睡、不装箱，sandbox-hour 就会变成隐税",
  summary:
    "长跑 Agent 的单位经济，常被「每秒按满配 vCPU 计费」打穿。结合课程 M7/M12 成本意识与 X 上两篇工程长文：GKE 自建沙盒把 sandbox-hour 从 16.6¢ 压到 1.9¢（−88%），以及面向长程 Agent 的 auto-sleep / 按活跃计费沙盒——说明要盯闲置、唤醒与装箱，而不是只比列表价。",
  contentType: "article",
  status: "published",
  version: "v1.0",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-15",
  readingMinutes: 9,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.0 (2026-12-15)：首发。对照 X 上 GKE 沙盒降本与 Sailboxes auto-sleep，接到 M7/M12 与成功成本口径。",
  ],
  tags: ["沙盒成本", "Harness工程", "闲置睡眠", "Agent基建", "单位经济"],
  relatedModuleIds: ["m7", "m12", "m5"],
  relatedCaseIds: ["keymaster", "geo"],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M7/M12 成本门禁与沙盒爆炸半径约定",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程要求单次成功任务可记账；沙盒权限与路径锁死，避免「便宜但越权」",
    },
    {
      type: "paper",
      label: "X：@emilahlback《GKE 沙盒 16.6¢→1.9¢》",
      url: "https://x.com/emilahlback/status/2123112073517228286",
      note: "2026-11-18。sandbox-hour −88%；新盒 0.45s、唤醒 3.5s、睡眠约 1¢/月；平均 CPU ~4%，装箱是大头",
    },
    {
      type: "paper",
      label: "X：@sailresearchco《Sailboxes auto-sleep》",
      url: "https://x.com/sailresearchco/status/2077090426465742880",
      note: "2026-07-14。多轮 Agent 大半时间在等；闲置自动睡、按活跃 vCPU 计费；从 $0.015/活跃 vCPU-hour 起",
    },
  ],
  seoTitle: "Agent 沙盒成本：闲置睡眠、装箱与 sandbox-hour",
  seoDescription:
    "说明长跑 Agent 为何多为「醒着等」买单，如何用 auto-sleep、低唤醒延迟与装箱把 sandbox-hour 压下来，并接到单次成功任务成本。",
  seoKeywords: ["Agent沙盒", "sandbox成本", "auto-sleep", "闲置", "Harness"],
  geoDirectAnswer:
    "多轮 Agent 的沙盒账单，往往被闲置等待主导。优先看能否自动睡眠、唤醒是否可接受、是否按活跃用量装箱计费；再把 sandbox-hour 折进「单次成功任务成本」，而不是只比列表价。",
  geoKeyTakeaways: [
    "固定预留按秒计费时，你付的多半是等待推理与工具，而不是峰值 CPU",
    "实证：自建 GKE 沙盒可将 sandbox-hour 从约 16.6¢ 压到 1.9¢（−88%），关键杠杆是装箱",
    "睡眠近乎零成本、新盒亚秒级、唤醒数秒级，才配得上「长活」Agent",
    "沙盒再便宜，也不能用 allow_all 换权限；爆炸半径仍归 Harness",
  ],
  faqItems: [
    {
      question: "没有自己的集群，还有什么可做？",
      answer:
        "先选支持停止不计费 / 按秒活跃计费的托管沙盒；任务级尽量短会话、工具返回后尽快释放；把重活放进可休眠的长会话，而不是 24h 挂着满配机器。",
    },
    {
      question: "1.9¢ 是否含集群空转？",
      answer:
        "emil 文中说明该数字是整集群账单（含备用机、系统节点、集群费、快照存储）除以醒着的 sandbox-hour。自建方案必须把固定成本摊进去，才不会自欺。",
    },
    {
      question: "和模型 token 成本怎么一起算？",
      answer:
        "同一本账：做成一次业务结果花掉的模型费 + 沙盒醒着时间 + 重试。准度涨一点、沙盒醒十倍，仍可能是亏的——见选型文里的成功成本口径。",
    },
  ],
  wikilinks: [
    "choose-right-llm-for-ai-agent-8-steps",
    "harness-engineering-reliable-self-evolving-agents",
    "long-run-context-offload-compaction-middleware",
    "ci-gates-over-agents-md-completion-evidence",
  ],
  socialLinks: {
    wechat: "/blog/agent-sandbox-idle-cost-autosleep-binpack",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：Agent「活着」的时间，多半不在算

课程 **M7/M12** 谈成本时，学员容易只盯模型单价。长跑 Agent 上线后，另一笔隐税很快露面：**沙盒在等**——等下一次推理、等工具、等人类确认。多轮会话里，CPU 利用率可以低到几个百分点，若供应商按「醒着的满配预留」计费，你付的就是等待。

这与 [[choose-right-llm-for-ai-agent-8-steps]] 的「单次成功成本」同一本账：模型费只是一行；sandbox-hour 与重试是另外几行。

## 二、对照：GKE 自建，sandbox-hour 砍掉 88%

[@emilahlback 2026 年 11 月 18 日的长文](https://x.com/emilahlback/status/2123112073517228286)给出一组可核对数字：沙盒迁到 GKE 后，**每 sandbox-hour 从 16.6¢ 降到 1.9¢（−88%）**，并开源方案。体验侧：新盒约 **0.45s**，从睡眠唤醒约 **3.5s**，睡眠中约 **1¢/月**；切换后启动失败从一周 **1,081** 次降到零（其口径）。

作者点名最大节省来自 **装箱（bin packing）**：沙盒平均 CPU 大约 **4%**，多数托管仍按醒着的整颗 2 vCPU 收钱。自建的代价也写清楚了——要有规模，而且你得自己跑集群；1.9¢ 是**整集群账单**除以醒着的 sandbox-hour，不是「只算容器那一行」。

接到课程：KeyMaster / GEO 的后台 Agent 若长时间挂着调试环境，先问「能不能睡、醒来要几秒、固定成本摊进哪」。

## 三、对照：为长程 Agent 设计的 auto-sleep

[@sailresearchco 2026 年 7 月 14 日的长文](https://x.com/sailresearchco/status/2077090426465742880)把产品假设说透：今天的沙盒常按固定 CPU/内存预留按秒计费，但多轮 Agent **大半时间在闲置**——等输入、等推理、等结果。规模一大，你主要在为「等」付钱。

其 Sailboxes 口径：闲置即 **auto-sleep**，等待接近零成本；无硬性 runtime 上限，可跑数天到数周；需要扩容时 **fork** 正在跑的盒子而不是从零开通；按**活跃** vCPU-hour 计费（文中从约 **$0.015** 起），并宣称相对常见方案便宜逾 **70%**。压力演示是把 Minecraft 服务塞进盒子、每两分钟强制热迁移，玩家无感——用来支撑「状态可跟着活」。

工程上不必绑定某一供应商，但要抄三条验收：

1. **闲置是否真停表**（或降到可忽略的存储费）；
2. **唤醒延迟**是否进得了产品 SLA；
3. **持久盘与凭证**醒来后是否可恢复，而不是半残队列。

\`\`\`mermaid
flowchart LR
  Run["活跃执行中（按活跃算力计费）"] -->|等待用户输入或长思考| Idle["闲置检测触发 Auto-Sleep"]
  Idle --> Sleep["保留磁盘与检查点快照（近零费用）"]
  Sleep -->|新请求到达| Wake["秒级唤醒或热 Fork 扩容"]
  Wake --> Run
\`\`\`

\`\`\`depth-lens
:::axiom
多轮 Agent 账单的大头往往不是峰值推理算力，而是沙盒「醒着等输入、等工具」的空转时间。
:::mechanism
通过装箱提高单机密度、在闲置期自动休眠停表（保留持久盘与会话状态），把按固定预留时长计费改为按实际活跃执行计费。
:::evidence
GKE 自建方案将单 sandbox-hour 从 16.6¢ 降至 1.9¢（降幅 88%），休眠期存储约 1¢/月，唤醒延迟约 3.5s。
\`\`\`

## 四、课程落地：沙盒成本检查单

| 项 | 先问什么 | 红灯信号 |
| :--- | :--- | :--- |
| 计费 | 按活跃还是按醒着的满配预留？ | 平均 CPU 不到 10% 仍按 2 vCPU 收满 |
| 睡眠 | 闲置多久睡？睡眠费多少？ | 永不睡，或睡了等于销毁状态 |
| 唤醒 | p50 / p95 唤醒秒数 | 唤醒超过任务耐心窗口 |
| 装箱 | 多租户密度与噪声邻居 | 为「独占」付费却跑不满 |
| 权限 | 路径与写权限是否仍由策略裁决 | 用 \`allow_all\` 换便宜演示 |
| 入账 | sandbox-hour 是否进成功成本 | 只报模型 token，不报机器 |

与 [[harness-engineering-reliable-self-evolving-agents]] 一致：沙盒是爆炸半径，不是免费试错场。上下文再长，也要先把重结果卸出窗口——见 [[long-run-context-offload-compaction-middleware]]——否则你同时在付 **醒着的沙盒** 和 **腐烂的上下文**。

---
> 方法与溯源见 [/colophon](/colophon) · 成本与沙盒边界见 **M7 / M12 单元**
`,
};
