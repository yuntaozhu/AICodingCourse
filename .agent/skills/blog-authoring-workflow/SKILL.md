---
name: blog-authoring-workflow
description: >-
  Use when creating, rewriting, or upgrading blog articles in this repository:
  downloads authoritative reference articles into a local knowledge base, builds
  self-contained SVG concept diagrams and styled HTML evidence archives, writes
  in the instructor's first-person voice, and verifies lint, SEO/GEO, and tests.
---

# 专栏写作、知识库归档与 SVG 图解工作流（blog-authoring-workflow）

本 Skill 固化本仓发布高质量技术专栏的标准模式：**一手资料下载入库 → 基于知识库结构化写作 → SVG 图文与 CSS 样式解释概念 → 四道门禁验收**。SVG 与 HTML 归档模板见 [SVG 与知识库模板](./references/svg-and-kb-templates.md)。

## 阶段一：检索并下载一手参考资料（建立知识库底座）

1. **定位真实一手来源**：针对文章涉及的核心概念、设计模式与官方规范，检索并确认准确原址 URL，不使用泛泛的域名首页，也不保留第三方平台转述标记。
2. **双份落盘归档**：下载原文并提取为两份产物：
   - **研究知识库（Markdown）**：保存至 `docs/blog-research-kb/sources/<doc-slug>.md`，保留标题树与完整正文，作为撰写与核对事实的依据。
   - **站内证据归档页（HTML + CSS）**：保存至 `public/assets/docs/<doc-slug>.html`，注入统一阅读样式与顶部来源横幅（含官方原址跳转链接）。文件放在 `public/assets/` 下可绕开 [vercel.json](../../../../vercel.json) 的 SPA 通配重写，确保点击「打开证据」直接打开可读原文。
3. **清理临时抓取文件**：删除仅用于提取的 `.raw.html` 中间文件，不把站点导航脚本带入仓库。

## 阶段二：基于知识库撰写与第一人称改写

1. **主讲人实战口吻**：统一使用「我」「我们在带项目和做教学的时候」视角，结合课程模块（`M1`–`M13`）与真实案例（如 `KeyMaster`、`ECE-Brain`、`GEO`、`Case 07`），不出现第三方策展或平台转述语气。
2. **证据链精准对应**：在文章 `evidenceChain` 中为每份下载好的资料建立独立条目：
   - `url` 指向 `/assets/docs/<doc-slug>.html`（或官方仓库 URL）；
   - `note` 写明「已下载本地归档；官方原址：https://...」；
   - `sourceOrigin` 设为 `"seed"`。
3. **结构与 SEO/GEO 硬门禁**：
   - 在正文开篇给出参考资料本地归档直达列表，方便读者对照。
   - `geoDirectAnswer` 用「结论是：……」或「我认为：……」写出可独立引用的立场句。
   - 标题、副标题、摘要与正文前 1200 字避开「什么是 / 入门教程 / 从零开始 / 手把手 / 保姆级 / 完整指南」。
   - `wikilinks` 仅引用 [blogPosts.ts](../../../../src/data/blogPosts.ts) 中真实存在的 slug。

## 阶段三：用多模态可视化与结构化输出解释概念

撰写或升级文章前，先对照 [可视化与演示输出知识库](../../../../docs/blog-research-kb/BLOG_VISUALIZATION_KB.md) 选择最合适的表达载体，避免整篇长文只有纯文字：

1. **轻量流程图直接内嵌 `mermaid`**：
   - 对于 3–7 个节点的线性流程、门禁拦截或分流路径，直接在正文写入 ` ```mermaid `（`flowchart LR` / `TD`）。
   - 本仓 [MermaidDiagramBlock.tsx](../../../../src/website/features/blog/detail/MermaidDiagramBlock.tsx) 会自动将其渲染为 SVG 图表并保留源码切换，同时 `.md` 镜像端保持纯文本可读。
2. **多层架构与对比图使用自绘 / 预编译 SVG**：
   - 遇到多层嵌套架构（参考 D2 / Excalidraw 风格）或对比对照表时，生成静态 SVG 存放于 `public/assets/blog/<diagram-name>.svg`，在 `bodyMarkdown` 中以 `![图注](/assets/blog/<diagram-name>.svg)` 引用（渲染安全规则由 [safeMarkdownUrl.ts](../../../../src/lib/safeMarkdownUrl.ts) 放行）。
   - **SVG 制图规范**：使用 `viewBox` 自适应宽度（`820`–`960`）、`width="100%"`、填写 `role="img"` 与 `aria-label`；亮色编辑风格（`#f8fafc` 底板、`#0f172a` 主标题、`#0284c7` / `#059669` 高亮）；中文字体栈统一为 `-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif`。
3. **交互式因果、三层深度与 Ontology 知识本体**：
   - 需要演示因果干预或公理/机制/证据分层时，按需嵌入 ` ```explorable-causal ` 或 ` ```depth-lens `。
   - 对核心长文与深度报告，运行 `npm run ontology:extract -- --slug <slug>` 由 AI 生成 `src/data/ontology/posts/<slug>.ontology.yaml`（并自动跑 `graphology` 逻辑检查），在正文按需嵌入 ` ```ontology-projection `（支持 `dag` / `evidence` / `diff` / `sandbox` 视图），详情页会自动开启「交互推演视图 / 全文精读视图」切换、AI 高密度导出栏与可分叉白板。
4. **结构导图（Markmap）与幻灯片导出（Marp / Slidev）兼容**：
   - 正文保持清晰的 `## H2` 与 `### H3` 层级并写好 `geoDirectAnswer`、`geoKeyTakeaways`，详情页会自动生成可折叠 **Markmap 思维导图**，并支持一键导出 **Marp 幻灯片（`.slides.md`）**。
5. **HTML/CSS 视觉配套**：归档页 HTML 与微信/爬虫直出页（[blogDiscoveryService.ts](../../../../src/server/services/blogDiscoveryService.ts)）统一使用响应式图片（`max-width: 100%; height: auto`）、清晰表格边框与代码块样式。

## 阶段四：逻辑核查与四道门禁验证

1. **逻辑通读**：检查各节标题与正文清单编号是否一一对应、节间过渡是否自然、原则框是否与正文结论一致。
2. **运行四项校验**：
   ```bash
   python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py src/data/blogSeedFromResource/<slug>.ts
   npm run check:blog
   npx tsx --test tests/blogOntology.test.ts tests/blogAndVault.test.ts tests/stressBlogSeoGeo.test.ts
   npm run build
   ```
   - 中文规范脚本须为 `0 ERROR(s)`；
   - `auditBlogSeoAndGeo` 须返回 `readyForPublish: true`；
   - 博客单元测试与生产构建全部通过。
