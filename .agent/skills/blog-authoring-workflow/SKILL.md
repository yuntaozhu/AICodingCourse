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

## 阶段三：用 SVG 图文与 CSS 样式解释概念

遇到架构分层、循环状态机、并行分流、逐轮精炼或升级路线等抽象概念时，优先自绘 SVG 图示并嵌入正文：

1. **输出路径与引用**：SVG 存放于 `public/assets/blog/<diagram-name>.svg`，在 `bodyMarkdown` 中以 `![图注](/assets/blog/<diagram-name>.svg)` 引用（渲染安全规则由 [safeMarkdownUrl.ts](../../../../src/lib/safeMarkdownUrl.ts) 放行）。
2. **SVG 制图规范**：
   - 使用 `viewBox` 自适应宽度（建议宽 `820`–`860`），`width="100%"`，并填写 `role="img"` 与 `aria-label`。
   - 采用统一亮色编辑风格：`#f8fafc` 底板、`#0f172a` 主标题、`#0284c7` / `#059669` 高亮关键节点、内嵌 `<defs><marker>` 箭头，并在图底保留一行「原则 / 退出条件」总结条。
   - 中文字体栈统一为 `-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif`。
3. **HTML/CSS 视觉配套**：归档页 HTML 与微信/爬虫直出页（[blogDiscoveryService.ts](../../../../src/server/services/blogDiscoveryService.ts)）统一使用响应式图片（`max-width: 100%; height: auto`）、清晰表格边框与代码块样式。

## 阶段四：逻辑核查与四道门禁验证

1. **逻辑通读**：检查各节标题与正文清单编号是否一一对应、节间过渡是否自然、原则框是否与正文结论一致。
2. **运行四项校验**：
   ```bash
   python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py src/data/blogSeedFromResource/<slug>.ts
   npx tsx -e "import { BLOG_POSTS } from './src/data/blogPosts'; import { auditBlogSeoAndGeo } from './src/data/blogSeoAndImport'; console.log(auditBlogSeoAndGeo(BLOG_POSTS.find(p => p.slug === '<slug>')!));"
   npx tsx --test tests/blogActivityPubInbox.test.ts tests/blogExplorableLab.test.ts
   npm run build
   ```
   - 中文规范脚本须为 `0 ERROR(s)`；
   - `auditBlogSeoAndGeo` 须返回 `readyForPublish: true`；
   - 博客单元测试与生产构建全部通过。
