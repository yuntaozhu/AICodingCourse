# 专栏可视化与演示输出知识库（BLOG_VISUALIZATION_KB）

本知识库梳理适用于技术博客与知识库的 **13 类可视化与输出工具**，并明确它们在本仓（`AICodingCourse`）中的落地方式与选型规则，供后续撰写或升级专栏文章时直接调用。

---

## 一、工具全景分类与定位

| 类别 | 工具 / 项目 | 核心能力 | 本仓现状与落地方式 |
| :--- | :--- | :--- | :--- |
| **文本绘图（Diagram-as-Code）** | **Mermaid** (`mermaid-js/mermaid`) | Markdown 原生流程图、时序图、状态机；GitHub 原生支持 | **已内置**：[MermaidDiagramBlock.tsx](file:///g:/antiproject/AICodingCourse/src/website/features/blog/detail/MermaidDiagramBlock.tsx) 零依赖渲染 `flowchart` / `graph`，支持源码切换与复制 |
| **文本绘图（复杂系统架构）** | **D2** (`terrastruct/d2`) | 专为软件架构设计，支持容器嵌套、ELK/TALA 自动布局与手绘（Sketch）风格，需编译为 SVG | 适合多层嵌套系统图；构建期或本地导出为静态 SVG 存入 `public/assets/blog/` |
| **文本绘图（统一编译网关）** | **Kroki** (`yuzutech/kroki`) | 统一 API 将 Mermaid、D2、PlantUML、Vega-Lite、Excalidraw 转为静态 SVG/PNG | 适合离线/CI 批量预渲染复杂图示为静态 SVG，避免浏览器端引入重型依赖 |
| **声明式统计图表** | **Vega-Lite** | JSON 声明式统计图（分箱、回归、多视图分面对比），可序列化 | 适合基准评测柱状图/散点图，或经 Kroki / 构建脚本输出静态 SVG |
| **声明式统计图表** | **Observable Plot** | JS 原生轻量统计绘图语法，适合探索式数据分析 | 适合配合前端交互分析模块做轻量数据呈现 |
| **数据驱动交互可视化** | **D3.js** (`d3/d3`) | 底层数据驱动 SVG/Canvas 渲染，可定制力导向图与复杂分布 | **已安装**（`package.json`），适合知识图谱与复杂多维分布视图 |
| **离线科学绘图** | **Matplotlib** | Python 离线基准脚本生成高分辨率统计图（`pass^k` 曲线、P95 延迟分布） | 跑完实验后导出 PNG/SVG 归档至 `public/assets/blog/` |
| **手绘白板与概念图** | **Excalidraw** | 手绘风格系统全景图与白板草图，已集成 Obsidian | 多篇专栏架构全景图采用此风格导出静态图嵌入 |
| **结构导图** | **Markmap** | 把 Markdown `H2/H3` 标题树可视化为可折叠思维导图 | **已内置**：[BlogArticleMindmap.tsx](file:///g:/antiproject/AICodingCourse/src/website/features/blog/detail/BlogArticleMindmap.tsx) 自动解析目录并支持点击跳转 |
| **可探索交互原语** | **Explorable 4 原语** | `ParamExplorer`、`CausalGraph`、`DepthLens`、`InlineVar` | **已冻结**：零第三方依赖，且 `.md` / RSS 端自动附带静态文字快照 |
| **演示文稿（Markdown）** | **Marp** (`marp-team/marp`) | Markdown 加 `---` 分页直接转 PPTX / PDF / HTML 幻灯片 | **已内置**：详情页「导出幻灯片」一键生成 `.slides.md`（含 `marp: true`） |
| **演示文稿（开发者交互）** | **Slidev** | 面向开发者的 Markdown + Vue 组件幻灯片 | 导出的 `.slides.md` 分页结构可直接迁移至 Slidev |
| **演示文稿（Web 框架）** | **reveal.js** | 支持 Markdown 的 HTML 演示框架，插件生态丰富 | **已安装**（课程 `#/` 幻灯片主引擎） |

---

## 二、写作场景 → 工具选型速查（写文章时按表选）

1. **线性流程、门禁拦截、状态跃迁（3–7 个节点）**  
   → 直接在正文写 ` ```mermaid `（`flowchart LR` / `TD`）。好处：GitHub、Obsidian、本仓网页端、`*.md` 镜像端全部原生可读，无需额外图片文件。
2. **多层嵌套架构、双栏对比、带原理总结条的概念图**  
   → 自绘静态 SVG（或由 D2 / Excalidraw 导出 SVG）存入 `public/assets/blog/<name>.svg`。好处：中文排版清晰、零布局错位、微信与爬虫直出 HTML 100% 兼容。
3. **因果干预演示或三层抽象（公理 / 机制 / 证据）**  
   → 使用本仓冻结原语 ` ```explorable-causal ` 或 ` ```depth-lens `，让读者可点击切换因果边或展开深度。
4. **实验基准数据（如 `pass@k` vs `pass^k`、延迟分布、Token 账本）**  
   → 简单对比直接用 Markdown 表格；复杂曲线由 Matplotlib / Vega-Lite 离线导出静态图，或接入纯函数参数沙盘（`ParamExplorer`）。
5. **让长文结构一目了然 + 一键转成讲义 PPT**  
   → 保持清晰的 `## H2` 与 `### H3` 标题树，并写好 `geoDirectAnswer` 与 `geoKeyTakeaways`，网页端自动激活 **Markmap 文章导图** 与 **Marp 幻灯片导出**。

---

## 三、D2 vs Mermaid 关键工程取舍

| 对比项 | Mermaid | D2 (Terrastruct) |
| :--- | :--- | :--- |
| **GitHub / Markdown 原生支持** | 原生支持，开箱即用 | 需 CLI 或 CI 预编译为 SVG |
| **复杂嵌套与连线避让** | 默认 Dagre 布局，节点多时易交叉 | ELK / TALA 引擎，嵌套与走线明显更整洁 |
| **本仓推荐用法** | 正文轻量流程图直接内嵌 ` ```mermaid ` | 复杂系统架构先编译为静态 SVG 再放入 `public/assets/blog/` |
