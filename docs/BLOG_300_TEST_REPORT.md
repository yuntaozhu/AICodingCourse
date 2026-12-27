# 博客系统 300 项自动化测试报告与改进建议

- **测试套件**：[blog300Suite.test.ts](file:///g:/antiproject/AICodingCourse/tests/blog300Suite.test.ts)
- **执行命令**：`npx tsx --test tests/blog300Suite.test.ts`
- **执行结论**：共运行 **300** 项测试用例，**297** 项通过（**99.0%**），**3** 项失败（**1.0%**）。

---

## 一、分组测试结果总览

| 分组 | 测试范围与验证目标 | 用例数 | 通过 | 失败 |
| :--- | :--- | :---: | :---: | :---: |
| **G1** | 45 篇已发布文章 SEO/GEO 评分门禁与视觉结构检查 | 45 | 45 | 0 |
| **G2** | 45 篇已发布文章 `.md` 孪生输出、Server HTML 与 Share HTML | 45 | 45 | 0 |
| **G3** | 45 篇已发布文章静态资源（`/assets/`）存在性与 `wikilink` 完整性 | 45 | 45 | 0 |
| **G4** | 15 份 `.ontology.yaml` 解析、Schema 校验与图结构 Linter | 15 | 15 | 0 |
| **G5** | 15 份 Ontology 向 Mermaid、AI Markdown 与 JSON-LD 编译 | 15 | 15 | 0 |
| **G6** | 15 份 Ontology 一源五出预编译产物（`.slides.md` / `.mdc` / `.ai.md`）一致性 | 15 | 15 | 0 |
| **G7** | 15 份 Ontology 边引用完整性、`scrollytelling` 锚点与 `boundaries` 检查 | 15 | 15 | 0 |
| **G8** | 23 个核心概念词条完整性与 `getConceptBoundariesMcp` 检索 | 23 | 23 | 0 |
| **G9** | 24 项中英文自然语言检索、空查询与 XSS 输入防御 | 24 | 24 | 0 |
| **G10** | 16 项 MCP 工具清单、失败场景检索与 `.mdc` 规则导出 | 16 | 16 | 0 |
| **G11** | 14 项发现协议（`robots.txt`、`llms.txt`、`sitemap.xml`、`rss.xml`、`feed.json`、OG SVG、安全 HTML） | 14 | 12 | 2 |
| **G12** | 14 项 AI 协读输入护栏、`intentMode` 路由与 Schema 防伪科学校验 | 14 | 14 | 0 |
| **G13** | 14 项生成索引一致性、回链计算、目录提取、Token 估算与跨篇冲突检测 | 14 | 13 | 1 |
| **合计** | **全量博客数据、Ontology、编译管线、MCP 与发现协议** | **300** | **297** | **3** |

---

## 二、3 项失败用例根因分析

### 1. `[G11-2] llms.txt lists published articles`
- **现象**：测试断言 `llms.txt` 匹配 `/CodingEverything/`，实际输出标题为 `# Coding Everything`（中间含空格）。
- **根因**：全站不同模块对品牌名写法存在「`CodingEverything`」与「`Coding Everything`」两种拼写混用。
- **改进建议**：统一由单一配置常量导出品牌名，或在生成 `llms.txt` 与 `/api/blog/mcp/tools` 时保留标准别名，避免外部爬虫或断言匹配不一致。

### 2. `[G11-9] markdownToSafeHtml blocks javascript: links`
- **现象**：输入 `[click](javascript:alert(1))` 后，`markdownToSafeHtml` 没有生成 `<a href="javascript:...">` 标签（安全性未被绕过），但保留了转义后的纯文本 `[click](javascript:alert(1))`，导致断言 `html.includes("javascript:") === false` 失败。
- **根因**：[blogDiscoveryService.ts](file:///g:/antiproject/AICodingCourse/src/server/services/blogDiscoveryService.ts) 仅用正则白名单匹配 `https?:` 与 `/blog|/courses|/cases`，未对恶意协议链接做文本降级清洗。
- **改进建议**：在 `inlineFormat` 中补充一条显式规则，将 `[label](javascript:...)` / `[label](data:...)` 直接降级渲染为纯文本 `label`，既防止生成危险链接，也清除页面上的混淆协议字符串。

### 3. `[G13-3] computeBlogBacklinks finds incoming links for hub article`
- **现象**：对枢纽文章 `why-ai-coding-stalls-at-70-percent` 调用 `computeBlogBacklinks` 后，返回结果少于 5 条。
- **根因**：[blogSeoAndImport.ts](file:///g:/antiproject/AICodingCourse/src/data/blogSeoAndImport.ts) 中的 `computeBlogBacklinks` 仅统计目标文章自身 `relatedSlugs` 或正文显式 `[[slug]]` 语法中的特定匹配方式；而部分种子文章只在元数据中关联或以 Markdown 相对链接引用，未被计入反向链接统计。
- **改进建议**：扩展 `computeBlogBacklinks`，同时扫描正文里的 `/blog/<slug>` 链接与 `.ontology.yaml` 的 `supersedes` / `canonicalConceptId` 跨篇引用，让枢纽文章的回链网络更完整。

---

## 三、用于后续开发改进的 4 条高价值行动项

1. **修复 `markdownToSafeHtml` 非法协议文本降级**：将 `[text](javascript:...)` / `vbscript:` / `data:` 清洗为纯文本 `text`，提升 Bot 与无脚本阅读页（`?ax=1`）的输出洁净度。
2. **增强 `computeBlogBacklinks` 跨篇回链召回**：把 `/blog/:slug` 内链与 Ontology `canonicalConceptId` 共同纳入反向链接图谱，避免枢纽文章在阅读页底部显示过少的“被引用文章”。
3. **补齐 HTTP 路由集成测试与浏览器 E2E 测试**：当前 300 项测试覆盖了数据、编译、MCP、SEO/GEO 与服务层函数（99.0% 通过），下一步建议补充 Supertest 路由集成测试（验证 `/api/blog/ask-ontology` SSE 流、`/api/blog/telemetry` 与 `/api/instructor/blog-ontology-telemetry` 鉴权）以及 Playwright 浏览器端到端测试（验证桌面抽屉滑出、划词浮层与移动端单手底栏）。
4. **把 `tests/blog300Suite.test.ts` 纳入 CI 门禁**：在 `package.json` 的 `verify` 脚本中加入该套件，确保后续新增任何博客文章或 `.ontology.yaml` 时自动守住 300 项基线。

---

## 四、第二轮扩展测试（新增 200 项，累计 500 项）

- **扩展测试套件**：[blogExtended200Suite.test.ts](file:///g:/antiproject/AICodingCourse/tests/blogExtended200Suite.test.ts)
- **执行命令**：`npx tsx --test tests/blogExtended200Suite.test.ts`
- **第二轮实测结果**：共运行 **200** 项测试，**182** 项通过（**91.0%**），**18** 项失败（其中 15 项为同一加载器机制差异）。两轮累计 **500** 项测试，通过 **479** 项（**95.8%**）。

| 分组 | 测试范围与验证目标 | 用例数 | 通过 | 失败 |
| :--- | :--- | :---: | :---: | :---: |
| **G14** | 45 篇已发布文章目录提取、阅读时长与 Share HTML 安全检查 | 45 | 45 | 0 |
| **G15** | 45 篇已发布文章 Markdown Frontmatter 导出与解析往返一致性 | 45 | 45 | 0 |
| **G16** | 45 篇已发布文章 OG 矢量卡片（SVG）与规范引用格式 | 45 | 45 | 0 |
| **G17** | 15 份 Ontology 浏览器加载器一致性与 JSON-LD 词条数 | 15 | 0 | 15 |
| **G18** | `BLOG_PACKS` 经验包完整性（7 项）与 `markdownToSafeHtml` XSS 模糊测试（13 项） | 20 | 19 | 1 |
| **G19** | Express HTTP API 实机集成测试（含 30 个端点断言：MCP、SSE 流、遥测、Feed、鉴权） | 30（子断言） / 1 套件 | 29 断言通过 | 1 断言失败 |

### 新增发现的 3 个真实工程问题
1. **真实断链 Bug（`[G18-6]`）**：[blogPacks.ts](file:///g:/antiproject/AICodingCourse/src/data/blogPacks.ts) 中的 `karpathy-3layer-kb-starter` 经验包在 `linkedPostSlugs` 里引用了不存在的 slug `durable-ai-kb-markdown-git`（实际文章 slug 应为 `durable-ai-knowledge-base-markdown-and-git`），导致文章页挂载条无法命中该经验包。
2. **浏览器与 Node 环境加载器差异（`[G17-1..15]`）**：[loader.ts](file:///g:/antiproject/AICodingCourse/src/data/ontology/loader.ts) 依赖 Vite 构建期宏 `import.meta.glob`，在直接 Node/`tsx` 环境下会返回空数组 `[]`；建议在 `loader.ts` 中当 `import.meta.glob` 不可用时自动降级或提示调用 `nodeLoader.ts`，避免同构测试误判。
3. **Express 实机接口验证与 `/r/index.json`（`[G19]`）**：29/30 个 HTTP 断言一次通过（含 `/api/blog/ask-ontology` SSE 流式返回、`/api/blog/telemetry` 计数、`/api/instructor/blog-ontology-telemetry` 401 拦截、`/api/blog/mcp/*` 与 `/blog/:slug.md`）；仅 `/r/index.json` 在未执行 `build:registry` 且未挂载 `public/` 静态目录的裸 Express 实例下返回 404，建议在开发与测试入口确认静态资源目录或 `build:registry` 前置步骤。

