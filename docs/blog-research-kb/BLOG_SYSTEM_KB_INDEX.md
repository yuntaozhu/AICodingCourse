# Blog 系统开发知识库索引（Blog System KB）

本知识库收录了《未来博客研究：核心参考文献与开源项目完整索引指南》中对应的开源仓库文档与协议规范，作为本仓博客系统演进的直接工程参考。所有原始文件存放在 [sources/blog-system-kb](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb)。

---

## 一、经验包与开放源码注册表

| 项目 / 规范 | 本地存档 | 提炼的关键工程模式 | 本仓复用位置 |
| :--- | :--- | :--- | :--- |
| **`agentskills.io` 规范** | [agentskills-spec.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/agentskills-spec.md) | 最小目录 `SKILL.md` + `scripts/` + `references/` + `assets/`；`name` 限 `a-z0-9-`（1–64 字符且与父目录同名），`description` 限 1024 字符 | `scripts/build-blog-registry.mjs` 校验与打包 `.agent/skills/` |
| **`obra/superpowers`** | [obra-superpowers.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/obra-superpowers.md) | 把意图澄清、排错、TDD 与核查做成透明可组合的纯文本方法论 Skill 集合 | `/packs` 专区内容结构（动机、对照组、失效边界、核查脚本） |
| **`anthropics/skills`** | [anthropics-skills.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/anthropics-skills.md) | 渐进式披露指令 + 确定性辅助脚本 + 跨宿主兼容结构 | 与 `agentskills.io` 保持兼容，支持多客户端复用 |
| **`shadcn/ui` Registry** | [shadcn-registry-docs.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/shadcn-registry-docs.md) / [shadcn-ui.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/shadcn-ui.md) | 静态 `/r/*.json` 清单 + 透明源码交付（不打包黑盒依赖），天然契合大模型上下文局部性 | 编译输出 `/public/r/<pack>.json` 与详情页 `MountBar` |

---

## 二、数字花园、可探索文档与过程溯源

| 项目 / 文献 | 本地存档 | 提炼的关键工程模式 | 本仓复用位置 |
| :--- | :--- | :--- | :--- |
| **Digital Garden 史与伦理** | [maggie-digital-garden.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/maggie-digital-garden.md) | 区分时间流博客与常青花园，使用 `seedling → budding/growing → evergreen` 表达成熟度，公开修订演化 | `BlogMaturityStage`、`ProvenanceDrawer` 与 `/concepts` 词条页 |
| **`Quartz` v4/v5** | [quartz-v4-v5.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/quartz-v4-v5.md) | 双向引用（Backlinks）、悬停卡片预览与轻量图谱组织 | `/concepts/:slug`、正文概念悬停浮层与 `wikilinks` 双向导航 |
| **`marimo`** | [marimo.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/marimo.md) | 响应式 DAG 内核 + 纯函数隔离 + 浏览器无服务器计算，同时兼顾静态快照可读性 | 冻结的 4 个可探索原语（`InlineVar` / `ParamExplorer` / `CausalGraph` / `DepthLens`） |

---

## 三、开放社交、对话端点与代理微支付

| 项目 / 协议 | 本地存档 | 提炼的关键工程模式 | 本仓复用位置 |
| :--- | :--- | :--- | :--- |
| **`microsoft/NLWeb`** | [microsoft-nlweb.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/microsoft-nlweb.md) | 复用现有 RSS 与 `Schema.org` 数据，暴露标准 `ask` 自然语言端点并原生充当只读 MCP Server | Phase 3 `/api/blog/ask` 与只读 MCP Tool 清单（基于 `BlogPosting` / `FAQPage`） |
| **`TryGhost/ActivityPub`** | [ghost-activitypub.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/ghost-activitypub.md) | 基于联邦协议的 Actor / Outbox / Inbox，让独立博客直接与 Mastodon/Threads 互通并回收回复 | `activityPubService.ts` 与已有的 Inbox/Outbox 回归测试 |
| **`coinbase/x402`** | [x402.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/x402.md) | HTTP `402 Payment Required` 开放协议，支持机器按次微支付调用数据集与 API 端点 | Phase 3 高价值 MCP / 数据端点按次计费预留策略 |
