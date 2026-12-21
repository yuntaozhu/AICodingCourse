import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M4 首、M5/M7 辅：MCP/工具描述在读提示词前就占窗；要检索加载与准确注解 */
export const MCP_TOOL_DESCRIPTIONS_CONTEXT_TAX_POST: BlogPostRecord = {
  slug: "mcp-tool-descriptions-context-tax-lazy-load",
  title: "MCP 工具描述税：提示词还没读，窗口已被说明书吃掉",
  subtitle: "100+ 工具时，描述可达数万 token 且每轮重传；要懒加载，注解还要诚实",
  summary:
    "工具一多，Agent 在看到用户那句话之前，就可能先吞掉 50k–70k 的工具说明书。课程 M4 的 mcp-toolbox / mcp-registry 与 RULES_AND_MCP_AUDIT_CHECKLIST 把「可见 schema 体量」写成可审计项；本文用同一口径说明：工具检索/裁剪/Code mode 降税，以及别虚胖描述、准确标注只读/破坏性、善用 server instructions——工具面是 Harness 成本与安全的一部分。",
  contentType: "article",
  status: "published",
  version: "v1.2",
  publishedAt: "2026-12-15",
  updatedAt: "2026-12-20",
  readingMinutes: 12,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.2 (2026-12-20)：补充 100 工具 10 轮对话的 Token 成本账本与「虚胖 vs 精简」工具描述写法对照。",
    "v1.1 (2026-12-15)：首模块改挂 M4；主证据改写为 mcp-toolbox 审计清单；外部长文收成对照旁证。",
    "v1.0 (2026-12-15)：首发。对照工具描述占窗与 MCP 注解纪律，接到上下文工程。",
  ],
  tags: ["MCP", "工具描述", "上下文成本", "懒加载", "Harness工程"],
  relatedModuleIds: ["m4", "m5", "m7"],
  relatedCaseIds: [],
  editorialKind: "empirical",
  maturityStage: "growing",
  sourceOrigin: "seed",
  coverImageUrl: "/assets/blog/mcp-context-tax-zh.svg",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M4：mcp-toolbox / mcp-registry + RULES_AND_MCP_AUDIT_CHECKLIST",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "Lab 要求只读优先、${env:...} 凭证与写操作审批；描述税计入「首轮可见 schema」审计项",
    },
    {
      type: "paper",
      label: "对照：@arpit_bhayani《工具描述先吃掉上下文》",
      url: "https://x.com/arpit_bhayani/status/2131601921664319946",
      note: "2026-12-12。100+ 工具约 50k–70k 描述 token/轮；单套件 49 工具约 22k；检索/裁剪/Code mode",
    },
    {
      type: "paper",
      label: "对照：@pamelafox 转述 OpenAI 插件团队 MCP 设计要点",
      url: "https://x.com/pamelafox/status/2113373434147471397",
      note: "2026-10-22。勿虚胖描述；准确只读/破坏性注解；用 server instructions",
    },
  ],
  seoTitle: "MCP 工具描述税：懒加载与诚实注解",
  seoDescription:
    "说明工具说明书如何在提示词之前占满上下文，以及用工具检索、Code mode 与准确的只读/破坏性注解把描述税压下来的做法。",
  seoKeywords: ["MCP", "工具描述", "上下文", "懒加载", "readOnlyHint"],
  geoDirectAnswer:
    "工具描述每轮重传，会在用户提示之前占满窗口。超过约百级工具时应用注册表检索或 Code mode 懒加载 schema；描述保持短且可区分；只读/破坏性注解必须与真实副作用一致，并在沙盒侧强制，不能只信标签。课程验收看「首轮请求前工具+Skill 描述 token」红线，而不是目录有多全。",
  geoKeyTakeaways: [
    "M4 审计清单先量「首轮可见 schema」，再谈提示词",
    "100+ 工具时描述可达约 50k–70k token，且每轮重送",
    "三条降税：工具检索、响应裁剪、Code mode 脚本调用",
    "错误的 read-only 注解比没有更危险——客户端可能免确认",
  ],
  faqItems: [
    {
      question: "是不是工具越少越好？",
      answer:
        "核心高频工具可以常驻；长尾用检索按需加载。关键是「当前回合可见 schema 的体量」，不是目录里永远不能超过 N 个。",
    },
    {
      question: "注解标了只读就安全了吗？",
      answer:
        "注解是声明。不可信服务器的标签只能当情报；真正保证靠沙盒、网络策略与权限引擎。错误只读标签可能让客户端跳过确认。",
    },
    {
      question: "和 Skill 描述税是一类问题吗？",
      answer:
        "是。Skill 名与短描述也会在提示前加载。工具与 Skill 要一起进上下文预算——见 Skill 评测与上下文卸载文。",
    },
  ],
  wikilinks: [
    "long-run-context-offload-compaction-middleware",
    "agent-skills-eval-baseline-and-length-control",
    "agent-sandbox-idle-cost-autosleep-binpack",
    "harness-engineering-reliable-self-evolving-agents",
  ],
  socialLinks: {
    wechat: "/blog/mcp-tool-descriptions-context-tax-lazy-load",
    github: "https://github.com/yuntaozhu/AICodingCourse",
  },
  bodyMarkdown: `## 一、问题：用户还没开口，说明书已经进账

很多人调 Agent 时只盯提示词与模型。真正先到账的，往往是**整表工具描述**：名称、参数、散文说明——而且**每一轮对话都会再送一遍**。

课程 **M4** 的 \`mcp-toolbox\` / \`mcp-registry\` 与交付物 **RULES_AND_MCP_AUDIT_CHECKLIST.md** 要求：只读优先、凭证走 \`\${env:...}\`、写操作要审批。把「首轮请求前工具+Skill 描述 token」写进同一张审计表，描述税才从感想变成红线——再接到 **M5/M7** 的成本与权限账，以及 [[agent-sandbox-idle-cost-autosleep-binpack]]、[[long-run-context-offload-compaction-middleware]]。

## 二、课程主证据：先量可见 schema，再谈装多少服务器

打开 M4 沙盘时，不要先问「还能接几个 MCP」。先问三句：

1. **这一轮 Agent 实际能看见哪些工具 schema？** 常驻集合是否短到可人工读完前三行区分句？
2. **只读 / 破坏性注解与真实副作用是否一致？** 标错只读，客户端可能免确认——比不标更糟。
3. **长尾是否走注册表检索，而不是全量塞进每轮？** \`mcp-registry\` 的意义是可发现，不是每轮全量可见。

验收最小项（可直接写进检查清单）：

| 项 | 建议 |
| :--- | :--- |
| 常驻 | 高频小集合 + 短描述（区分句靠前） |
| 长尾 | 注册表检索 / Code mode |
| 注解 | 与真实副作用一致；测「只读是否真只读」 |
| 指令 | server instructions 写推荐顺序，不写小说 |
| 与 Skill | 同一上下文预算；Skill 要评测，见 [[agent-skills-eval-baseline-and-length-control]] |
| 验收 | 统计「首轮请求前工具+Skill 描述 token」；设红线 |

把描述税写进成功成本：同一任务，全量工具表 vs 懒加载，比的是做成一次的总 token 与选错率，不是目录有多全。

### 算一笔账：100 个工具跑 10 轮对话要花多少 Token

结合 [[context-engineering]] 的上下文预算模型，把「全量直塞」和「检索懒加载」放到同一张账本里对比（按单工具平均 500 token 描述估算）：

| 模式 | 首轮前固定占窗 | 10 轮累计工具描述开销 | 选错工具风险 |
| :--- | :--- | :--- | :--- |
| **全量直塞 100 个工具** | ~50,000 token | **~500,000 token**（每轮重传） | 高（相似工具描述相互干扰） |
| **核心 8 工具常驻 + Tool Search** | ~4,500 token | **~55,000 token**（按需召回 2–3 个） | 低（仅在候选集内选择） |
| **Code Mode（脚本调用落盘）** | ~1,200 token | **~12,000 token** | 极低（脚本逻辑由类型检查兜底） |

### 工具描述精简对照：Bad vs Good

![MCP 工具描述税：全量注入 vs 按需检索懒加载](/assets/blog/mcp-context-tax-zh.svg)

很多团队写工具描述喜欢堆砌背景故事，结果客户端截断后反而把最关键的副作用提示截没了。下面是一组可直接照改的写法：

- **Bad（约 140 token，废话多且副作用靠后）**：「这是一个全能型的企业级知识库检索与管理辅助工具，能够帮助智能体在各种复杂场景下连接后端仓库并完成文档的读取、检索或状态更新操作，使用前请确保传入正确参数，注意本操作可能会修改远端索引状态……」
- **Good（约 32 token，作用对象 + 必填参数 + 副作用前置）**：「\`kb_search_docs\`：在指定 \`tenant_id\` 内按只读模式检索已发布文档。必填：\`tenant_id\`、\`query\`。副作用：无（readOnlyHint=true）。」

## 三、对照数量级：50k–70k 描述 token（旁证）

公开工程讨论给出可感量级（[Arpit Bhayani, 2026-12-12](https://x.com/arpit_bhayani/status/2131601921664319946)）：

- Gateway 接 **300+** 系统时，按每系统约 5 个工具估，目录可到 **1500+**。
- 装 **100+** 工具时，描述合计约 **50k–70k token**，在读用户提示**之前**占窗，并每轮重传。
- 这还**没算** Skill 名与短描述；单一 workspace 套件也曾报到 **49** 工具、约 **22k** 描述 token。

三条降税手段与 M4 懒加载同构：

1. **Tool search**：注册表代理，先搜再加载所需 schema。
2. **Trimming**：点名要的字段，网关丢掉其余响应体。
3. **Code mode**：对话里不加载工具表；短脚本调用，结果落盘，只读需要的片段。

\`\`\`mermaid
flowchart LR
  Catalog["全量工具目录（100–1500+ 个工具）"] --> Search["Tool Search 按需检索"]
  Search --> MinSchema["仅加载当前任务 3–5 个精简 Schema"]
  MinSchema --> Exec["执行或 Code Mode 脚本调用"]
  Exec --> Trim["Trimming 裁剪响应或大结果落盘"]
\`\`\`

\`\`\`depth-lens
:::axiom
MCP 工具描述不是零成本的免费目录；每轮重传的 schema 在用户提问之前就已经吃掉大量上下文预算。
:::mechanism
把「目录可发现」与「每轮可见 schema」拆开：用短描述 + 副作用前置控制单工具体积，再通过按需检索、字段裁剪与 Code Mode 避免全量注入。
:::evidence
公开测算显示，接入 100+ 工具时仅描述就占 50k–70k token 且每轮重传；单工作区 49 个工具即可吃掉约 22k 上下文。
\`\`\`

自动爬接口、让模型写「友好描述」再注册，会把虚胖写进流水线——生成物长度与区分度必须进审计，不能只进 changelog。

## 四、对照注解纪律：短描述、诚实标签、server instructions

插件/MCP 设计侧的高频教训（[Pamela Fox 转述, 2026-10-22](https://x.com/pamelafox/status/2113373434147471397)）与课程一致：

1. 「暴露太多工具」的恐惧，要拆成「目录可发现」vs「每轮可见 schema」——后者才进 token 账。
2. 不要只靠一个发现元工具把能力藏起来当唯一策略。
3. **不要虚胖工具描述**——客户端会截断；关键句若在末尾，等于没写。
4. **准确**标注只读 / 破坏性；标错比不标更糟。
5. 使用 **server instructions** 写推荐调用顺序。

\`readOnlyHint\` 仍是声明；不可信服务器要用沙盒与网络策略强制——见 [[harness-engineering-reliable-self-evolving-agents]]。描述里先写清：作用对象、必填标识、副作用；同名工具靠前几行就能分开。

## 五、本周练习（M4）

1. 打开 **mcp-toolbox**，列出当前常驻工具；删掉或挪走一句「装饰性」长描述，确认前三行仍可区分。
2. 在 **RULES_AND_MCP_AUDIT_CHECKLIST.md** 增加一行：首轮可见描述 token 估算与红线。
3. 故意把某写工具标成只读，跑一遍确认沙盘/审批是否仍拦住——注解不能替代门禁。

---
> 方法与溯源见 [/colophon](/colophon) · 主课 **M4**（mcp-toolbox / 审计清单）；成本与权限辅以 **M5 / M7**
`,
};
