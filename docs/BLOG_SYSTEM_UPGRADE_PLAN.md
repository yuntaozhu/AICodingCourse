# Blog 系统升级开发计划（对标 v4.0 研究报告）

本文档结合《AI 时代独立博客研究报告（v4.0）》、本地已归档的开源生态知识库（[BLOG_SYSTEM_KB_INDEX.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/BLOG_SYSTEM_KB_INDEX.md)）与本仓现有博客系统实现，盘点当前能力与差距，并给出可分阶段落地的升级路线图。

---

## 一、现有系统盘点与差距对照

本仓博客已具备较好的机器发现、证据链与交互原语基础，但对照 v4.0 报告提出的「不可压缩的长叙事 + 可挂载的透明经验包注册表 + 过程溯源 + 开放协议」目标，仍存在明确增量空间：

| 维度（对应报告章节） | 本仓现有实现 | 关键差距与待补能力 | 涉及核心文件 |
| :--- | :--- | :--- | :--- |
| **信任基建与过程溯源**（2.1） | `/colophon` 全局声明、`BlogEvidenceChain`、本地归档 `/assets/docs/*.html`、`changelog` | 缺少从 `git log` 自动抽取的思想演化谱系抽屉（`ProvenanceDrawer`）；缺少显式认识论失效边界字段 | `ColophonPage.tsx`、`BlogEvidenceChain.tsx`、`blogPosts.ts` |
| **SEO → GEO → AX 发现**（2.2） | `/robots.txt`、`/sitemap.xml`、`/llms.txt`、`/rss.xml`、`/feed.json`、`/blog/:slug.md`、`buildBlogPostServerHtml` + `og:image`、微信扫码分享 | 缺少 `/concepts/:slug` 原创概念永久锚点与 `DefinedTerm` Schema；RSS 未按体裁/系列分频；缺少 Agent 钻取与爬虫回流统计 | `blogDiscoveryService.ts`、`app.ts`、`blogEventsClient.ts` |
| **抗认知债务与可探索阅读**（1.3, 3.2, 3.3） | 4 个冻结零依赖原语（`InlineVar` / `ParamExplorer` / `CausalGraph` / `DepthLens`）+ 静态快照回退 + SVG 概念图 | 仅旗舰文接入可探索模型；缺少行内术语悬停浮层（绑定概念词库）与「裸跑 vs 挂载」对照组切换 | `src/website/features/blog/explorable/`、`BlogMarkdownRenderer.tsx` |
| **「一文一包」与经验注册表**（3.1, 4.1） | 仓库已有 `.agent/skills/`（如 `blog-authoring-workflow`、`zh-writing-polish`） | 博客前端尚无 `/packs` 分区、`MountBar`（一键安装 + 源码直览 + 体检徽章）及构建期 `/public/r/*.json` 静态注册表 | `BlogHubPage.tsx`、`BlogPostDetailPage.tsx`、新增 `scripts/build-blog-registry.mjs` |
| **开放协议与三层变现**（3.4, 4.2, 4.3） | ActivityPub Actor / Outbox / Inbox 原型、邮件订阅、站内课程与企业咨询表单 | 缺少基于 RSS + Schema.org 的只读 NLWeb / MCP 问答端点；缺少对高价值数据端点与无回报采集爬虫的分层策略 | `activityPubService.ts`、`blogService.ts`、`app.ts` |

---

## 二、核心设计约束（来自研究报告与本仓红线）

1. **交互原语冻结原则**：全站交互组件继续冻结在 `InlineVar`、`ParamExplorer`、`CausalGraph`、`DepthLens` 四个零重型依赖原语内；计算模型保持纯函数并独立于 React 组件，确保构建期自动生成静态文字/表格快照，RSS 与无 JS 端 100% 可读。
2. **过程溯源替代 AI 标签**：单篇文章继续不贴「AI 辅助」角标，改用 `/colophon`、Git 提交演化抽屉与带本地归档的 `evidenceChain` 证明作者在场。
3. **经验包安全门禁**：参照 *SkillsBench* 与 *ToxicSkills* 结论，所有对外分发的经验包必须附带 `Non-goals`（失效边界）、确定性校验脚本与 Golden Fixtures 对抗测试用例，不发泛泛提示词清单。
4. **公域切片三元组**：所有转发到微信群、朋友圈或外部平台的切片（包括「微信扫码分享」与「金句卡片」），继续绑定「作者名（Immanuel）+ 原创概念词 + Canonical URL」。

---

## 三、三阶段升级开发计划

### Phase 1：过程溯源强化、概念永久锚点与分频订阅（第 1–2 周）

**目标**：在不增加复杂后端依赖的前提下，补齐 Git 演化谱系、原创概念实体图谱与多维度 RSS，夯实 AX 可读性与 GEO 实体提及度。

| 序号 | 改造内容 | 涉及文件 / 新增产物 | 验收标准 |
| :--- | :--- | :--- | :--- |
| 1.1 | **Git 演化谱系抽屉**：编写构建脚本读取 `src/data/blogPosts.ts` 与 `src/data/blogSeedFromResource/*.ts` 的 `git log` 提交历史，生成静态 `provenance.json`；在详情页新增可展开 `ProvenanceDrawer` | 新增 `scripts/extract-blog-provenance.mjs`、`src/website/features/blog/trust/ProvenanceDrawer.tsx`，修改 `BlogPostHeader.tsx` | 任意博文可按需展开版本提交时间线与变更摘要，无 Git 环境时优雅回退至 `changelog` |
| 1.2 | **原创概念永久锚点（`/concepts`）**：提炼核心概念词库（如 `Context Engineering`、`ACL Pre-filter`、`RRF`、`Model Collapse`、`Harness Engineering`），提供独立概念页与 `DefinedTerm` JSON-LD，并在正文内支持概念词悬停释义 | 新增 `src/data/blogConcepts.ts`、`src/website/features/blog/concepts/ConceptDetailPage.tsx`，修改 `BlogMarkdownRenderer.tsx`、`routeRegistry.ts` | `/concepts/:slug` 可正常访问并进入 `sitemap.xml` 与 `llms.txt`；正文引用概念支持悬停释义与跳转 |
| 1.3 | **分区视图与分频 RSS**：在 `/blog` 顶部增设体裁快捷过滤（全部 / 一手实证 / 工程笔记 / 常青专题），新增按体裁或系列输出的分频 RSS（`/rss/:channel.xml`） | `BlogHubPage.tsx`、`blogDiscoveryService.ts`、`app.ts` | 读者可单独订阅工程实证或常青专题 RSS，所有 Feed 严格过滤 `draft` 与 `preview` |

---

### Phase 2：「一文一包」注册表（`/packs`）与可探索阅读扩展（第 3–5 周）

**目标**：把 `.agent/skills/` 与课程/专栏中验证过的工程方法论转化为可直接挂载的透明经验包，并扩大 4 个可探索原语在重点技术文章中的覆盖率。

| 序号 | 改造内容 | 涉及文件 / 新增产物 | 验收标准 |
| :--- | :--- | :--- | :--- |
| 2.1 | **静态经验包注册表（兼容 `agentskills.io` 与 `shadcn` Registry Schema）**：按 [agentskills-spec.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/agentskills-spec.md) 校验 `.agent/skills/`（`name` 限 1–64 位 `a-z0-9-` 且与目录同名、`description` ≤ 1024 字），并与配套博文绑定，构建期输出静态 `/public/r/<slug>.json` | 新增 `src/data/blogPacks.ts`、`scripts/build-blog-registry.mjs`、输出目录 `public/r/` | 访问 `/r/<slug>.json` 返回合法 Registry JSON，含版本号、兼容宿主、`Non-goals`、Golden Fixtures 与完整透明源码 |
| 2.2 | **`/packs` 专栏分区与 `MountBar` 组件**：在博客详情页（关联了经验包的文章）顶部/底部渲染 `MountBar`，提供一键安装命令复制、源码直览标签页与 Golden Fixtures 体检徽章 | 新增 `src/website/features/blog/packs/MountBar.tsx`，修改 `BlogPostDetailPage.tsx`、`BlogHubPage.tsx` | 读者无需离开页面即可审查经验包源码、失败边界与测试用例，并复制安装指令 |
| 2.3 | **核心长文可探索化扩展**：为《企业级 RAG 全栈解法》《AI 智能体执行平台》《20 步构建 AI Agent》等高阅读文章接入 `ParamExplorer`（如分块重叠率与 RRF `k` 值对比）与 `CausalGraph` | `src/website/features/blog/explorable/`、`src/data/blogSeedFromResource/*.ts` | 交互模型零第三方依赖；`buildBlogPostServerHtml` 与 `.md` 镜像自动附带默认参数静态快照 |

---

### Phase 3：只读 NLWeb / MCP 端点、AX 可观测与三层变现（第 6–8 周）

**目标**：把独立博客升级为「可被人类精读、可被外部 Agent 按协议实时调用」的双模知识节点，并把精准流量承接到课程与企业服务。

| 序号 | 改造内容 | 涉及文件 / 新增产物 | 验收标准 |
| :--- | :--- | :--- | :--- |
| 3.1 | **只读 NLWeb / MCP 问答端点**：参照 [microsoft-nlweb.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/blog-system-kb/microsoft-nlweb.md) 的 `ask` 协议思路，复用已发布博文、`/concepts`、`Schema.org` 与 `evidenceChain` 暴露只读 `/api/blog/ask` 与 MCP Tool 清单 | 新增 `src/server/services/blogMcpService.ts`，修改 `app.ts` | 仅检索 `published` 内容；每条返回遵循 Schema.org 结构并必带 `canonicalUrl` 与 `evidenceChain`，无匹配时诚实返回未命中 |
| 3.2 | **AX 钻取与转化可观测看板**：扩展现有 `blog_events`，区分普通浏览、`share_copy`、微信扫码（`utm_medium=qr`）、`.md` / `?ax=1` Agent 钻取与经验包安装点击，在讲师后台展示文章级转化漏斗 | `blogEngagementService.ts`、`InstructorCockpit` 相关报表组件、`app.ts` | 讲师后台可查看每篇文章的「机器钻取次数 / 经验包安装 / 课程与咨询线索转化」 |
| 3.3 | **爬虫分层与高价值端点计费预留**：在 `robots.txt` 与中间件层区分良性实时引用 Agent 与高频无回报批量采集；为高价值结构化数据集/MCP 端点预留 `HTTP 402`（`x402`）按次计费扩展口 | `blogDiscoveryService.ts`、新增策略中间件 | 不影响正常人类读者与主流问答引擎抓取，为后续按调用收费留好清晰接口 |

---

## 四、统一验收门禁

每个 Phase 合并前必须同时通过以下五项检查：

1. **工程构建与类型安全**：`npm run build`（含 `public/assets/` 与 `public/r/` 静态产物）与相关模块 TypeScript 检查通过。
2. **自动化测试**：`npm test`（含 `blogAndVault.test.ts`、`blogActivityPubInbox.test.ts`、`blogExplorableLab.test.ts` 及新增注册表/MCP 单测）全量通过。
3. **SEO / GEO / AX 发布门禁**：`auditBlogSeoAndGeo` 全部 `readyForPublish: true`，所有 `wikilinks` 无断链，`/blog/:slug.md` 与 `?ax=1` 返回完整正文与静态快照。
4. **中文表达规范**：`python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py` 扫描新增或修改文件保持 `0 ERROR(s)`。
5. **公开文案红线**：`npm run check:copy` 通过，不泄漏草稿或内部未公开信息。

---

## 五、阶段落地状态（2026-12-19 已完成）

| 阶段 | 已落地核心能力 | 核心产物 |
| :--- | :--- | :--- |
| **Phase 1** | Git 演化谱系抽屉、`/concepts` 与 `/concepts/:slug` 永久锚点（含 `DefinedTerm` JSON-LD、正文悬停释义、`sitemap.xml` / `llms.txt` 收录）、体裁过滤与 `/rss/:channel.xml` | `scripts/extract-blog-provenance.mjs`、`ProvenanceDrawer.tsx`、`blogConcepts.ts`、`ConceptsIndexPage.tsx`、`BlogMarkdownRenderer.tsx` |
| **Phase 2** | 静态 `/public/r/*.json` 透明经验包注册表、`/packs` 与 `/packs/:slug` 专栏页、`MountBar` 与 Hub 徽章、三篇旗舰长文零依赖交互扩展（`CausalGraph` / `DepthLens`） | `blogPacks.ts`、`scripts/build-blog-registry.mjs`、`PacksIndexPage.tsx`、`MountBar.tsx`、`src/data/blogSeedFromResource/*.ts` |
| **Phase 3** | 只读 NLWeb `/api/blog/ask` 与 MCP Tool 清单、`ax_fetch` / `pack_mount` 归因漏斗与讲师端看板、爬虫分层与 `HTTP 402 (x402)` 计费预留策略 | `blogMcpService.ts`、`axAccessPolicy.ts`、`blogEngagementService.ts`、`InstructorCockpit.tsx`、`tests/blogMcpAsk.test.ts`、`tests/blogAxPolicy.test.ts` |
