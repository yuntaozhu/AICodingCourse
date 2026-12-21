import type { BlogPostRecord } from "../blogPosts";

/** 结合课程 M1/M4/M7 与多客户端切换实战总结的 Coding Agent 客户端架构与选型 */
export const AI_CODING_AGENT_CLIENTS_POST: BlogPostRecord = {
  slug: "ai-coding-agent-clients-architecture-overview",
  title: "AI Coding Agent 客户端架构与选型：T3 Code、Orca、Paseo 与 Vibex 横向剖析",
  subtitle: "拆清 Client、Agent、Harness 与 ADE 的边界，从接入协议、远程守护进程与配置继承挑选真正顺手的客户端",
  summary:
    "当开发者开始在 Codex、Claude Code、OpenCode 等多个 Agent 之间频繁切换，原生桌面客户端往往显得受限。结合我在课程 M1/M4/M7 的外层控制面实践，本文梳理 Client、Agent、Inner/Outer Harness、AI IDE 与 ADE 五组概念，对比 PTY 包装、Native RPC 与 ACP 协议，并横向评测 T3 Code、Orca、Paseo 与 Vibex 四款客户端。",
  contentType: "article",
  status: "published",
  version: "v1.2",
  publishedAt: "2026-12-14",
  updatedAt: "2026-12-14",
  readingMinutes: 14,
  series: "Agent Harness 与工程门禁",
  changelog: [
    "v1.2 (2026-12-14)：补入 X 上的上下文文件评测：模型代写的 AGENTS.md 会伤成功率并抬成本；人手写短文件只写模型看不见的约定。",
    "v1.1 (2026-12-14)：结合课程 Outer Harness 规范与多客户端实测重写，去除外部平台标记。",
    "v1.0 (2026-12-14)：首发 AI Coding Agent 客户端架构与选型对照。",
  ],
  tags: ["Agent客户端", "ADE", "ACP协议", "T3 Code", "Orca"],
  relatedModuleIds: ["m1", "m4", "m7"],
  relatedCaseIds: ["keymaster"],
  editorialKind: "curated_til",
  maturityStage: "growing",
  sourceOrigin: "seed",
  evidenceChain: [
    {
      type: "repo",
      label: "本仓 M1 / M4 / M7 Outer Harness 规范（AGENTS.md / Skills / MCP）",
      url: "https://github.com/yuntaozhu/AICodingCourse",
      note: "课程要求将核心规范写入仓库级 Outer Harness 中，不绑定单一桌面客户端",
    },
    {
      type: "repo",
      label: "Hugging Face：agent-glossary.md",
      url: "https://github.com/huggingface/blog/blob/main/agent-glossary.md#agent",
      note: "Agent / Harness 术语边界对照参考",
    },
    {
      type: "paper",
      label: "X：@sermakarevich《How to make an AI agent do what you asked》",
      url: "https://x.com/sermakarevich/status/2108240312325865561",
      note: "2026-10-17。转述 Gloaguen 等 2026：模型写的仓级上下文文件成功率约 −0.5% 到 −2%、成本高 20% 以上；人手写约 +4%",
    },
    {
      type: "paper",
      label: "X：@sermakarevich《Where we waste AI tokens》",
      url: "https://x.com/sermakarevich/status/2107491665975885972",
      note: "2026-10-06。CLAUDE.md / AGENTS.md 宜短，厂商建议约 200 行以内；任务专用说明挪到按需技能，Agent 每一轮都读整份文件",
    },
  ],
  seoTitle: "AI Coding Agent 客户端架构：ACP 协议、ADE 与四款客户端对比",
  seoDescription:
    "厘清 Client、Agent、Inner/Outer Harness 与 ADE 概念，解析 PTY 包装、RPC 与 ACP 集成差异及配置继承机制，对比 T3 Code、Orca、Paseo 与 Vibex。",
  seoKeywords: ["Coding Agent客户端", "ACP协议", "T3 Code", "Orca", "Paseo"],
  geoDirectAnswer:
    "挑选 Coding Agent 客户端不能只看分屏和皮肤，关键在于它如何集成 Agent（Terminal Wrapper / Native RPC / ACP / Built-in Harness）、是否沿用系统既有 ~/.codex 或 ~/.claude 配置，以及关闭 GUI 后守护进程能否继续提供远程会话访问。",
  geoKeyTakeaways: [
    "区分 Inner Harness（Agent 内置循环与工具）与 Outer Harness（用户通过 AGENTS.md、Skills、Hooks 与 MCP 施加的外层控制）",
    "ACP（Agent Client Protocol）管客户端连接 Agent，不要与跨 Agent 通信协议 A2A 混淆",
    "Managed Agent 会把 Agent 装进客户端私有目录，可能绕开你在本机 ~/.claude 或 ~/.codex 配好的规则与 MCP",
    "客户端正从本地单机走向 Client-Server 守护进程模式，支持关掉桌面端后用手机或另一台电脑经 SSH / Tailscale 续接会话",
  ],
  faqItems: [
    {
      question: "ACP（Agent Client Protocol）和 A2A（Agent2Agent）有什么区别？",
      answer:
        "ACP 标准化的是「客户端如何接入不同 Coding Agent」，让 T3 Code、Paseo 或 Zed 等客户端不必为每个 Agent 单独对接一套 API。A2A 则是「独立部署的 Agent 之间互相通信协作」的协议，两者处于不同边界。",
    },
    {
      question: "为什么切换客户端时，我配好的 Skills 和 CLAUDE.md 有时不生效？",
      answer:
        "这取决于客户端调用的是哪一个 Agent 实例：Built-in Agent（如 Zed Agent）用自己的配置；Managed Agent 会把 Agent 下载到客户端私有目录；只有调用 System-installed Agent 且不覆写配置时，才会默认读取 ~/.codex/AGENTS.md 或 ~/.claude/CLAUDE.md。",
    },
    {
      question: "AI IDE 和 ADE（Agentic Development Environment）差在哪里？",
      answer:
        "AI IDE（如 Zed、Cursor / Grok Build、Windsurf / Devin Desktop）是在传统代码编辑器里增强 AI 能力。ADE（如 T3 Code、Orca、Paseo、Vibex）则围绕多 Agent 会话调度、Git worktree 并行与远程守护进程来组织工作区。",
    },
  ],
  wikilinks: [
    "16-ai-coding-tools-workflows-2027",
    "harness-engineering-nextjs-nestjs-repo-practice",
    "harness-engineering-reliable-self-evolving-agents",
    "why-ai-coding-stalls-at-70-percent",
  ],
  bodyMarkdown: `## 一、为什么越来越多人跳出原生客户端

过去半年里，很多开发者习惯直接使用 Codex 或 Claude Code 的原生桌面端。但当需要在不同模型（例如 GPT 6.2、Sonnet 5.5、Kimi 3.1）之间频繁切换，或者需要同时推进多个独立任务时，原生应用在多 Agent 并行、跨设备续接和扩展性上的限制就开始显现。

在比较具体软件之前，先把圈子里经常混用的五组核心概念划清边界：

- **Agent Client（客户端）**：人直接交互的界面（GUI、TUI、CLI 或 Web UI）。分为原生客户端（Codex CLI/Desktop、Claude Code CLI、OpenCode、Gemini CLI）与第三方客户端（T3 Code、Orca、Paseo、Vibex）。
- **Coding Agent**：专攻编程的 AI Agent，负责规划、写代码并跑测试。它可以嵌在 IDE 里，也可以作为独立进程或后台守护进程运行。
- **Agent Harness（内层 vs 外层）**：负责实现循环、调用 \`read_file\` 等工具、压缩上下文与管理权限。**Built-in / Inner Harness** 由 Agent 开发者内置（如 Claude Code、Codex、Cursor Agent）；**Custom / Outer Harness** 则是开发者自己通过 \`CLAUDE.md\`、\`AGENTS.md\`、Skills、Hooks 与 MCP 搭建的外层控制面（相关配置方法见 [[harness-engineering-nextjs-nestjs-repo-practice]]）。
- **LLM / Model**：接收上下文并给出推理与动作建议的模型本体。
- **AI IDE vs ADE**：**AI IDE**（Zed、Cursor / Grok Build、Windsurf / Devin Desktop）是在传统编辑器上叠加 AI；**ADE（Agentic Development Environment）**（T3 Code、Orca、Paseo、Vibex）则把“多 Agent 会话调度、Git worktree 并行与任务编排”当成工作区核心。

## 二、选型必看的三个底层维度

### 1. Agent 集成方式与配置实例归属
表面上看各家客户端都有聊天框和 diff 视图，真正决定迁移成本的是**它如何接 Agent**，以及**它到底在跑哪个实例**：

| 集成方式 | 工作原理 | 代表实现 |
| :--- | :--- | :--- |
| **Terminal Wrapper（PTY）** | 在内置终端里直接跑外部 CLI/TUI Agent | Orca、Vibex（Native TUI 模式）、Warp |
| **Native API / RPC** | 通过 Agent 专有进程协议通信 | T3 Code（接 Codex App Server）、OpenChamber |
| **ACP（Agent Client Protocol）** | 用统一客户端协议接入多家 Agent（注意：**ACP 不是跨 Agent 通信协议 A2A**） | Vibex、Paseo、Zed Editor |
| **Built-in Harness** | 客户端自带 Harness 直接调 LLM | Cline、Pi TUI、Cursor Agent |

同一个工具也可能兼备多条路径——例如 Zed Editor 既能在 Threads 侧边栏用 PTY 跑 Codex/Claude，也能通过 ACP 接外部 Agent，还自带一套 Zed Agent。

**最容易踩的坑是实例归属**：如果客户端用的是 **Built-in Agent** 或下载到私有目录的 **Managed Agent**（例如 Vibex 会装到 \`~/.vibex/.../acp-agents/\`），它未必会读取你原本配好的全局规则。只有调用 **System-installed Agent** 且未被客户端覆写配置时，才会默认沿用 \`~/.codex/AGENTS.md\` 或 \`~/.claude/CLAUDE.md\`、MCP 服务和凭据。

### 2. 架构与远程续接（Local-only vs Client-Server）
纯本地客户端（如 Cline IDE 扩展）离开当前电脑就断了。支持 **Client-Server 守护进程** 的客户端（如 T3 Code Server、Orca \`orcad\`、Paseo Daemon、Vibex \`vibex-server\`）允许你在公司笔记本开启任务，晚上回家用手机或另一台电脑通过 SSH、Tailscale 或端到端中继续接同一个活跃会话。选型时要确认两件事：远程端能否看到 Agent 原生会话，以及关闭桌面 GUI 后后台守护进程是否继续存活。

### 3. 可定制性与插件生态
主题和字体各家基本都支持，但很多客户端的面板布局是写死的。插件市场之外，Paseo 已经支持 **AI 生成插件**——直接用自然语言让它“加一个待我审阅 PR 的侧边栏面板”。

## 三、四款代表性多 Agent 客户端横向对比

以下对比基于实际工程切换体验与 2026 年 12 月采集的 GitHub 仓库活跃度（用来判断开源项目是否可持续维护）：

| 客户端 | GitHub 活跃度（2026-12） | 架构与集成方式 | 突出特性与适用场景 |
| :--- | :--- | :--- | :--- |
| **T3 Code**（\`pingdotgg/t3code\`） | 87k stars · 902 releases · ~1500 贡献者 | Client-Server；API/SDK + ACP（无自有 Harness） | 支持同会话内切换 Agent 与模型、内置 Orchestrator MCP 委派任务、支持 System 与 Managed 双模式、T3 Connect/Tailscale 跨端共享会话（分屏限左右双栏） |
| **Orca**（\`stablyai/orca\`） | 150.9k stars · 1044 releases · ~1200 贡献者 | Client-Server（\`orca serve\`）；PTY + 原生 Chat UI | 多方向嵌套分屏且按 Git worktree 保存布局、Chat UI 与原生 CLI 无缝切换、同厂商多账号热切换（Account Hot-swap）、Orca CLI 自控与 Cloud VM |
| **Paseo**（\`getpaseo/paseo\`） | 26.7k stars · ~235 releases · ~450 贡献者 | 独立 Paseo Daemon；API/SDK + ACP | 750+ 插件市场且支持 AI 生成插件、Cron 定时任务与 Heartbeats、Paseo Hub 响应 GitHub/Linear/Slack 事件、语音控制与 TypeScript SDK |
| **Vibex**（\`vibex-ai/vibex\`） | 343 stars · 24 releases · 4 贡献者（发布仅 3 周） | Rust + GPUI；ACP + PTY | 跨主机克隆会话（Session Cloning）、本地 LLM 网关（转换 OpenAI/Anthropic/Gemini 协议并故障转移）、Computer Use 与 Telegram 远程管理（Beta） |

## 四、结合课程实践的选型底线：先保住 Outer Harness

我在课程 **M1 / M4** 里一直强调：客户端层可以随时换，但你围绕仓库建好的 **Outer Harness**（\`AGENTS.md\`、目录权限、验收测试与 MCP 工具链）不应该每次跟着重写。像我们在做 **KeyMaster** 和 **本课程工作台** 时，规则和门禁脚本都留在仓库里，换用任何终端或 ADE 客户端都能直接继承。

选型时按三条硬标准过一遍即可：
1. **能否直接复用你的 System-installed Agent 与仓内规则**，不把配置锁死在客户端私有目录；
2. **是否需要跨主机/后台守护进程续接长任务**；
3. **工具链本身是否稳定可审计**（结合 GitHub 活跃度与多模型切换成本评估，详见 [[16-ai-coding-tools-workflows-2027]]）。

\`\`\`mermaid
flowchart LR
  Client["多 Agent 客户端层（T3 Code / Orca / Paseo / Vibex）"] -->|ACP / PTY / SDK| Harness["仓级 Outer Harness（人手写短 AGENTS.md）"]
  Harness --> Gates["确定性门禁（单测 / 类型 / 路径白名单）"]
  Gates --> Repo["代码仓库与真实构建产物"]
\`\`\`

\`\`\`depth-lens
:::axiom
客户端界面与托管模式可以随时切换，但仓根的 Outer Harness（规则、目录权限、验收测试）必须留在仓库里并由人手写保持精简。
:::mechanism
优先选择支持 System-installed Agent 与 ACP/PTY 接入的客户端，把项目约定、构建陷阱和禁区写进 200 行以内的仓根文件，任务专用说明按需加载。
:::evidence
Gloaguen 等人在 12 个仓库与 SWE-bench Lite 的对照评测显示，模型自动生成的上下文文件使成功率下降 0.5%–2% 且成本上升超 20%，而人手写的短文件可将成功率提升约 4%。
\`\`\`

## 五、对照：把 Outer Harness 写成「谁写、写多长」

第四节能保住 \`AGENTS.md\`，还不够。客户端换得再快，窗口里先被读进的那份仓级文件，仍然决定这一轮有没有余量。[Sergii Makarevych 2026 年 10 月 17 日的长文](https://x.com/sermakarevich/status/2108240312325865561)把作者身份写成可核对的杠杆，并转述 Gloaguen 等人 2026 年的评测：在 12 个带开发者提交上下文文件的 Python 仓、138 道题，加上 SWE-bench Lite，以及 Claude Code、Codex、Qwen Code 等 Agent 上，**模型生成的**仓级上下文文件把成功率压低约 **0.5% 到 2%**，推理成本抬高 **20% 以上**；**人手写的**文件大约抬高成功率 **4%**，成本最多大约多 **19%**。有任何上下文文件时，推理令牌大约再多 **14% 到 22%**——Agent 确实在读，也在跟。生成文件写的是模型自己打开仓库也能看见的东西，花钱买不到新信息。人手写文件写的是模型看不见的东西：团队口径、读者是谁、构建里的陷阱、哪条路径不许动。

[同作者 10 月 6 日谈令牌浪费的长文](https://x.com/sermakarevich/status/2107491665975885972)把长度钉死：一份 \`CLAUDE.md\` / \`AGENTS.md\` 宜短，厂商对记忆文件的建议大约是 **200 行**以内；任务专用说明挪到按需加载的技能或配方。Agent 每一轮都读整份文件，加长不是帮忙。选型底线因此多半句：客户端可以 Managed，也可以 ACP，但仓根那份 Outer Harness 要人手写、写短，并且只写换客户端也带不走的约定。详细接线见 [[harness-engineering-nextjs-nestjs-repo-practice]]。

---
> 方法与溯源见 [/colophon](/colophon) · 课程 Outer Harness 规范见 **M1 / M4 单元**
`,
};
