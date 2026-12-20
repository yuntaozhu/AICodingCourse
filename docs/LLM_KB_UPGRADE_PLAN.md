# 基于 `awesome-llm-knowledge-bases` 的知识库系统升级开发计划

本文档分析 [SingggggYee/awesome-llm-knowledge-bases](https://github.com/SingggggYee/awesome-llm-knowledge-bases) 生态的核心工作流与工具体系，并对照 AICodingCourse 现有个人知识库（Vault）、教师知识库与课程模块，形成可落地的分阶段开发计划。

---

## 一、目标仓库核心分析：Karpathy LLM 知识库工作流

`awesome-llm-knowledge-bases` 围绕 Andrej Karpathy 提出的 **LLM Knowledge Base** 范式展开，核心流程是 **Ingest（采集）→ Compile（编译）→ Lint（体检）→ View（查看）→ Query（问答）→ Enhance（增强）→ Repeat（循环）**，其中最值得借鉴的四类能力如下：

| 环节 | 代表项目 / 模式 | 核心价值 | 本系统现状对照 |
| :--- | :--- | :--- | :--- |
| **1. Ingest（多源采集）** | `Jina Reader`、`MarkItDown`、`Docling`、`Obsidian Web Clipper` | 把网页、PDF、PPTX 等异构资料一键转为干净 Markdown | 仅博客端有 URL 爬虫，个人 Vault 缺少“URL 一键剪藏入库” |
| **2. Compile（Wiki 编译）** | `wiki-compiler`、`karpathy-kb-template` | 把零散原始碎片自动编译为带 `INDEX.md` 与双向链接的结构化 Wiki | `vaultService` 仅有单条组织提案，缺少批量编译与标准模板导出 |
| **3. Lint（知识库体检）** | `kb-lint`、`markdown-link-check` | 确定性检查断链、孤岛页面、术语冲突与覆盖缺口 | **当前完全缺失**：Vault 尚无断链与孤岛页体检功能 |
| **4. View & Query（图谱与检索）** | `Obsidian Graph`、`Markmap`、`Mermaid`、`RAGFlow` | 双链关系图谱可视化、思维导图导出与带引用的检索问答 | 已有 `[[wikilink]]` 提取与 `CLAUDE.md` 导出，缺少双链关系图谱与思维导图视图 |

---

## 二、系统融合与功能规划

将上述工作流融入本系统的 **「我的知识库（Vault）」**、**「教师知识库」** 与 **《第二外脑操作系统》/ M2** 课程中：

### Phase 1：确定性知识库体检器（`kb-lint` 能力内置 · 零 LLM 成本）
- **核心能力**：在纯 TypeScript 中实现确定性 `lintPersonalVault(items)` 引擎，并在 [PersonalVaultWorkspace.tsx](file:///g:/antiproject/AICodingCourse/src/components/course/PersonalVaultWorkspace.tsx) 增加 **「知识库体检」** 面板：
  1. **断链检测（Broken Wikilinks）**：扫描每条笔记中的 `[[目标标题]]`，标出未匹配任何现有笔记的悬空链接，支持一键新建对应笔记。
  2. **孤岛页检测（Orphan Pages）**：找出既没有引用其他笔记、也未被任何笔记引用的孤立条目，提示关联建议。
  3. **术语与重复标题检查**：检测同名或高度相似标题的笔记，防止知识碎片重复分散。
  4. **上游更新与标签完整度检查**：汇总 `hasSourceUpdate` 待确认条目与缺少 `moduleCode` / `tags` 的笔记。
- **涉及文件**：新增 `src/data/kbLint.ts`、更新 `PersonalVaultWorkspace.tsx`、补充单元测试 `tests/kbLint.test.ts`。

### Phase 2：URL 网页剪藏入库（将 `Ingest` 能力接入 Vault）
- **核心能力**：复用服务端已有的 SSRF 守卫爬虫（[blogCrawlerService.ts](file:///g:/antiproject/AICodingCourse/src/server/services/blogCrawlerService.ts)），在 Vault 新增 `POST /api/vault/clip-url` 接口与前端「网页剪藏」弹窗：
  - 输入任意公开 `http(s)` 文章或文档 URL，服务端抓取正文并转换为干净 Markdown，自动附带 `sourceUrl`、`sourceSnapshot` 与抽取标签后存入个人 Vault。
  - 严格复用现有 SSRF 防护（拦截内网 IP、回环地址与元数据端点），仅保存公开资料。
- **涉及文件**：`src/server/services/blogCrawlerService.ts`、`src/server/app.ts`、`src/components/course/PersonalVaultWorkspace.tsx`。

### Phase 3：Wiki 编译器与标准 Karpathy KB 模板导出（`Compile` 能力升级）
- **核心能力**：升级 `vaultService.ts` 与前端导出菜单：
  1. **一键编译 `INDEX.md` 索引页**：按模块（`M1`~`M13`）与分类（概念 / 踩坑 / 问答 / 剪藏）自动生成带双链目录的 `INDEX.md` 总览页。
  2. **导出 Karpathy 风格本地仓库包（JSON / Markdown Bundle）**：按 `raw/`（原始剪藏快照）、`wiki/`（个人结构化笔记 + `INDEX.md`）、`CLAUDE.md`（Agent 操作规则）三层目录导出，方便学员直接在本地 Obsidian、Claude Code 或 Cursor 中继续使用。
- **涉及文件**：`src/data/personalVaultStore.ts`、`src/server/services/vaultService.ts`、`src/components/course/PersonalVaultWorkspace.tsx`。

### Phase 4：双链关系图谱与大纲视图（`View` 能力升级）
- **核心能力**：利用仓库已安装的 `d3` 依赖，在 Vault「空间画布」中升级交互式双链图谱：
  - 节点按模块或笔记类型着色，连线展示 `[[wikilink]]` 引用关系；
  - 孤岛节点与断链目标以醒目样式标出，点击节点即可在右侧编辑器打开对应笔记。
- **涉及文件**：新增 `src/components/course/VaultKnowledgeGraph.tsx`、集成至 `PersonalVaultWorkspace.tsx`。

### Phase 5：课程与实验联动（写入《第二外脑操作系统》与 M2）
- **核心能力**：把 **Ingest → Compile → Lint → View → Query → Enhance** 6 步工作流纳入 [01-second-brain-os](file:///g:/antiproject/AICodingCourse/content/courses/01-second-brain-os/00-course.md) 与 **M2 上下文与知识库治理** 讲义及实操任务中，让学员学完即可用自己的 Vault 跑通全流程并过 `kb-lint` 体检。

---

## 三、实施优先级与验收标准

| 阶段 | 优先级 | 核心交付物 | 验收标准 |
| :--- | :--- | :--- | :--- |
| **Phase 1（KB Lint）** | **P0** | `kbLint.ts` + Vault 体检面板 | 能准确检出断链、孤岛页与重复标题，纯函数单测 100% 通过 |
| **Phase 2（URL 剪藏）** | **P1** | `POST /api/vault/clip-url` + 剪藏入口 | 合法 URL 成功转 Markdown 入库，内网/回环地址 100% 被 SSRF 拦截 |
| **Phase 3（Wiki 编译导出）** | **P1** | `INDEX.md` 编译 + `raw/wiki/CLAUDE.md` 导出 | 导出结构与 Obsidian 双向链接兼容，不覆盖用户手写 `personalNotes` |
| **Phase 4（D3 知识图谱）** | **P2** | `VaultKnowledgeGraph.tsx` | 节点点击联动打开笔记，空库与超百条笔记渲染无卡顿 |
| **Phase 5（课程融入）** | **P2** | 课程 01 与 M2 讲义更新 | `npm run build:courses` 与 `npm run verify` 全量通过 |
