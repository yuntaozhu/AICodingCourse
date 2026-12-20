# 知识库可视化与演示库深度分析及开发计划

本文深入分析 **Marp、Mermaid、D3.js、Markmap、Matplotlib、Excalidraw、Slidev、reveal.js** 八个开源生态库的技术架构、打包体积与 AX（Agent Experience）兼容性，并结合本仓 React 19 + Vite + Express 技术栈与课程体系，制定分阶段开发计划。

---

## 一、八个库的技术解剖与适配结论

### 1. 图表与拓扑类（Mermaid / Markmap / D3.js / Excalidraw）

| 工具 | 核心机制 | 打包与运行时代价 | AX / RSS 可读性 | 本仓适配策略 |
| :--- | :--- | :--- | :--- | :--- |
| **Mermaid** | 类 Markdown DSL 解析生成流程图、时序图、状态机 SVG | 完整官方包体积较大（含布局引擎与多种图类型，约 1MB+） | 原文即文本 DSL，Agent 可直接读懂 | **分层接入**：常用 `flowchart` 走轻量原生 SVG 解析器（已落地 [MermaidFlowPreview.tsx](file:///g:/antiproject/AICodingCourse/src/website/features/blog/visuals/MermaidFlowPreview.tsx)），复杂状态机在构建期转静态 SVG |
| **Markmap** | 解析 Markdown 标题与列表树，用 D3 渲染思维导图 | 依赖 `d3`（本仓已安装 `d3@^7.9.2`），自研树布局增量几乎为零 | 源文本就是标准 Markdown 大纲，天然 AX 友好 | **原生接入**：基于已安装的 `d3.hierarchy` + `d3.tree()` 渲染（已落地 [MarkmapTree.tsx](file:///g:/antiproject/AICodingCourse/src/website/features/blog/visuals/MarkmapTree.tsx)） |
| **D3.js** | 数据驱动的 SVG 坐标映射与比例尺计算 | 本仓已安装 `d3@^7.9.2`，支持按需 tree-shaking 引入 `scaleBand` / `scaleLinear` | 配合 JSON 数据块，`.md` 镜像可直接输出表格回退 | **原生接入**：封装受控图表组件（已落地 [D3BarChart.tsx](file:///g:/antiproject/AICodingCourse/src/website/features/blog/visuals/D3BarChart.tsx)），不开放任意脚本执行 |
| **Excalidraw** | Canvas 手绘风格白板，与 Obsidian 插件联动 | 完整编辑器重度依赖 Canvas 与字体资源，不适合直接打进博客阅读器 | `.excalidraw` 原文件为庞大 JSON，Agent 难以直读 | **离线源码 + 静态 SVG**：在本地 Obsidian / Excalidraw 编辑并保存 `.excalidraw` 源文件，导出轻量 `.svg` 至 `public/assets/blog/` |

### 2. 科学绘图类（Matplotlib）

- **定位**：Python 数据分析与模型评测标准绘图库，适合绘制长尾分布曲线、延迟分位直方图（P50/P95/P99）与回归评测散点图。
- **工程边界**：属于 Python 运行时生态，**不能在浏览器端运行**。但在本仓 `eval/` 与博客实证文章（如模型坍缩、RAG 召回对比）中，用 Python 脚本读取真实评测 JSON 生成 SVG/PNG 图表并归档进 `public/assets/blog/`，能做到「数据来源可复现 + 线上加载零 JS 开销」。

### 3. 演示文稿类（Marp / Slidev / reveal.js）

| 工具 | 技术栈与机制 | 与本仓兼容性 | 本仓适配策略 |
| :--- | :--- | :--- | :--- |
| **Marp** | 纯 Markdown + `---` 分页指令，支持导出 HTML / PDF / PPTX | 语法极简，与博客 Markdown 天然同源 | **语法兼容**：文内支持 ```` ```marp ```` / ```` ```slides ```` 交互预览（已落地 [SlideDeckPreview.tsx](file:///g:/antiproject/AICodingCourse/src/website/features/blog/visuals/SlideDeckPreview.tsx)），可配合本仓 `pptxgenjs` 导出课件 |
| **Slidev** | 面向开发者的演示工具，深度绑定 **Vue 3** 组件与 Vite 插件 | **不适合直接嵌入本仓运行时**（本仓前端为 React 19，混入 Vue 运行时会成倍抬高维护与打包成本） | **仅借鉴写法，不引入依赖**：吸收其代码高亮与分步展示思路，全部以 React 组件实现 |
| **reveal.js** | 成熟 HTML/Markdown 演示框架，支持嵌套页、演讲者备注与全屏切换 | **本仓已安装 `reveal.js@^6.0.0`**（课程幻灯片系统已使用） | **复用升级**：文内采用轻量预览器，同时为专栏长文提供一键打开 `reveal.js` 全屏演示模式入口 |

---

## 二、核心工程约束（不踩红线）

1. **交互原语白名单冻结**：[tests/blogExplorableLab.test.ts](file:///g:/antiproject/AICodingCourse/tests/blogExplorableLab.test.ts) 锁定 `EXPLORABLE_PRIMITIVE_NAMES` 为 4 个（`InlineVar`、`ParamExplorer`、`CausalGraph`、`DepthLens`）。上述可视化组件统一归入 `src/website/features/blog/visuals/`，由 `BlogMarkdownRenderer` 按代码块语言分发，不破坏原语测试契约。
2. **AX / RSS 双轨降级**：所有 ```` ```markmap ````、```` ```mermaid ````、```` ```d3-chart ````、```` ```slides ```` 在 `/blog/:slug.md` 与 `rss.xml` 中必须保持原始结构文本可读（不依赖客户端 JS 才能看懂核心数据）。
3. **安全与零外部请求**：不动态加载外部 CDN 的 Mermaid/D3 脚本，不执行 Markdown 中的内联 `<script>`，所有图形均为受控 React SVG。

---

## 三、四阶段开发计划（Phase V1–V4）

### Phase V1：文内可视化渲染器增强（第 1–2 周）

- **现状**：已上线 `MarkmapTree`、`MermaidFlowPreview`、`D3BarChart`、`SlideDeckPreview`。
- **待补能力**：
  1. **Markmap 交互增强**：支持点击父节点折叠/展开子树，长标签自动换行或 Tooltip 完整展示。
  2. **Mermaid 时序图（`sequenceDiagram`）**：在 `MermaidFlowPreview.tsx` 中补齐常见 `A->>B: 消息` 时序图解析，覆盖 Agent 与多服务交互类文章。
  3. **D3 多类型图表**：在 `D3BarChart.tsx` 基础上扩展 `type: "bar" | "line"`，支持渲染延迟趋势与召回率折线对比。

### Phase V2：演示文稿全屏播放与课件导出（第 3–4 周）

- **目标**：把博客文章里的 ```` ```slides ```` / ```` ```marp ```` 内容直接衔接课程教学与内训演示，复用仓内已安装的 `reveal.js` 与 `pptxgenjs`。
- **开发任务**：
  1. **全屏演示模式**：在 `SlideDeckPreview.tsx` 右上角增加「全屏演示」按钮，触发轻量全屏模态或跳转 `/slides` 视图播放。
  2. **PPTX 一键导出**：复用 `package.json` 已有依赖 `pptxgenjs`，在讲师/登录态下支持将博客的 `slides` 代码块或文章核心大纲导出为 `.pptx` 演示文稿。

### Phase V3：离线 Matplotlib 与 Excalidraw 资产流水线（第 5 周）

- **目标**：让 Python 评测数据与手绘概念图形成可版本化、可复现的工程资产。
- **开发任务**：
  1. 建立 `scripts/charts/` 目录与 `Matplotlib` 统一配色样式模板（输出高 DPI SVG，专用于模型对比与评测基准文章）。
  2. 约定 `docs/diagrams/*.excalidraw` 与 `public/assets/blog/*.svg` 的同名映射规范，确保手绘源文件随仓库留档，线上页面只加载压缩后的纯 SVG。

### Phase V4：AX 静态摘要回退与自动化测试（第 6 周）

- **目标**：保证机器端、RSS 与无 JS 环境下阅读体验一致，补齐回归测试。
- **开发任务**：
  1. 在 `blogDiscoveryService.ts` 与 `blogService.ts` 中为 `d3-chart` JSON 代码块自动附带可读 Markdown 表格摘要，避免纯 JSON 块在 RSS 阅读器里影响观感。
  2. 新增 `tests/blogVisuals.test.ts`，覆盖 `parseMarkdownToTree`、`parseMermaidFlow`、`parseSlides` 的边界解析与 XSS 字符转义测试。

---

## 四、统一验收门禁

每个 Phase 合入前需通过：
1. `npm run typecheck` 与 `npx eslint src/website/features/blog/visuals/` 零错误。
2. `npx tsx --test tests/blogExplorableLab.test.ts`（确保 4 个交互原语白名单不变）及新增 `tests/blogVisuals.test.ts` 全绿。
3. `python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py` 保持 `0 ERROR(s)`。
4. `npm run build` 正常产出静态资源。
