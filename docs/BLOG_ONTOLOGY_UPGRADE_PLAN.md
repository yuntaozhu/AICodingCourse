# Blog 系统 Ontology 知识编译器升级方案（基于 AICodingCourse 现有架构）

本文档结合「本体驱动的人机双轨知识发布系统（Knowledge Compiler）」方案与本仓现有架构（React 19 + Vite 8 + Express + TypeScript 种子数据 + `scripts/check-blog-quality.mjs`），给出**可直接在当前仓库落地的 Blog 构建更新方案**。

---

## 一、核心思路：为什么不能只靠“文字 + 静态配图”

随着 AI 生成长文越来越多，读者面对纯文字报告时往往只做两件事：**快速扫一眼，或者直接复制给 AI 总结**。如果博客仍以线性文字为主体，就会出现两个问题：
1. **人类读者不愿读**：长段文字掩盖了概念之间的因果制约、参数边界与反例冲突，读者无法在 10 秒内建立全局心智模型。
2. **直接喂给 AI 会失真**：AI 对线性长文做压缩时，容易把作者的“待证猜想”当成“客观事实”，也会丢失参数在临界点发生非线性拐点的动态规律。

因此，更新后的 Blog 不再是“写完 Markdown 再配几张静态图”，而是以 **Ontology（轻量级思想本体）** 作为唯一事实源，同时编译出两条输出轨道：
- **给人类看的交互式网页**：用受控的可视化画布、滚动联动、场景切换与参数沙盒，把“概念关系 + 边界条件 + 实证数据”变成可操作的页面。
- **给 AI 读的高密度语义包**：在构建期把同一份本体自动编译为 `<script type="application/ld+json">`、`sr-only` 语义 DOM、高密度 `.md`（含 Mermaid 拓扑与认知状态表）以及 `/llms.txt` 索引，并提供页面右上角一键导出入口。

---

## 二、本仓现状与需要补齐的增量

本仓目前已具备较好的基础能力，但距离完整的 Ontology 知识编译器仍有明确差距：

| 维度 | 本仓现有实现 | 本次升级增量 |
| :--- | :--- | :--- |
| **数据与校验层** | `src/data/blogSeedFromResource/*.ts` + `blogConcepts.ts` + `check-blog-quality.mjs`（检查 SEO/GEO、断链与中文表达） | 新增 `Ontology` 结构定义（Zod Schema）与图论静态检查器（`graphology`：检测环路、孤立断言、单屏节点上限） |
| **可视化交互层** | 4 个零依赖原语（`InlineVar` / `ParamExplorer` / `CausalGraph` / `DepthLens`）+ SVG 静态图 + `MermaidDiagramBlock` | 升级为统一 `<OntologyProjection/>` 分发架构，按需懒加载 `@xyflow/react` + `elkjs`、`@observablehq/plot`、`mafs`、`roughjs` |
| **阅读与叙事模式** | 传统自上而下阅读 + 右侧目录树（`BlogPostTocSidebar`） | 新增 **滚动叙事联动舞台**（左 35% 短断言卡片 + 右 65% Sticky 画布）与 **反事实场景差异切换**（OnSET 风格 $\Delta$ 高亮） |
| **AI 原生输出层** | `/blog/:slug.md`、`/llms.txt`、`BlogPostHeader` 导出按钮 | 在页面顶部固定 `<AiContextExportBar/>`（含 Token 估算与自动编译的 Mermaid + 认知状态证据表），并挂载 `<SemanticDomMirror/>` |

> **关键架构适配**：方案原文以 Next.js / Astro + MDX 为例；本仓实际采用 **React 19 + Vite 8 + Express（`server.ts`）+ TypeScript 种子文件**。因此，我们不引入 `next`、`astro`、`@next/mdx` 或 `velite`，而是直接将编译逻辑接入现有的 `scripts/build-blog-index.mjs`、`scripts/check-blog-quality.mjs`、`src/data/blogLoader.ts` 与 `src/server/services/blogDiscoveryService.ts`。

---

## 三、哪些交互模式真正有效（与认知红线）

网页可视化最容易犯的错是“把整篇文章画成一张密密麻麻的大图”，结果比看文字更累。结合文献实证，本方案采用四类真正有效的交互模式，并设定四条硬性红线：

### 1. 四类有效交互模式
1. **语义缩放（L0 / L1 / L2 渐进披露）**：
   - **L0（全局骨架）**：首屏仅展示 5～7 个核心节点与主干因果边，让读者 3 秒看懂文章主旨。
   - **L1（展开层）**：点击节点或放大画布，展开内部机制（`mechanism`）与约束条件（`constraint`）。
   - **L2（证据层）**：点击边缘节点或打开抽屉，查看实证数据（`evidence`）、源码片段与外部归档链接。
2. **滚动叙事联动（Scrollytelling）**：
   - 适用于技术架构分析与长篇实证报告：左侧（35% 宽）放置短断言卡片（每张卡片不超过 80 字），右侧（65% 宽）固定画布。读者只需向下滚动，右侧画布自动高亮当前断言对应的节点与路径。
3. **场景 $\Delta$ 差异切换（反事实推演）**：
   - 在画布顶部提供 2～3 个预设场景 Tab（例如`基准方案` / `高并发约束` / `无沙盒裸跑`）。切换场景时直接高亮**新增生效的路径**与**失效断裂的结论**，比文字对比直观十倍。
4. **参数推演沙盒与图文双向锚定**：
   - 把“何时失效”“边际收益拐点在哪里”做成滑块或可拖拽坐标点（`mafs`），拖动参数实时重绘曲线；同时正文卡片与画布节点通过实体 ID 双向绑定，悬停文字高亮对应节点。

### 2. 四条硬性红线（在构建期自动拦截）
- **单屏复杂度上限**：单张可见视图控制在 **3～4 层深度、每层 3～5 个节点**；超出部分自动折叠为可展开簇。
- **节点文本上限**：节点框内只放短语、指标或极简结论（**不超过 15 字**），严禁把整段话塞进方框。
- **边线语义直觉化**：`supports` / `causes`（实线蓝绿）、`constrains`（虚线琥珀）、`opposes`（红色折线）必须靠颜色和线型一眼区分。
- **认知状态显式标注**：每个断言必须标注 `fact`（客观事实）、`verified_experience`（已验证经验）或 `hypothesis`（待证猜想），防止人类或 AI 把猜想当成定论。

---

## 四、组件封装与 JS/TS 库选型（按本仓裁剪）

### 1. 需要封装的 8 个核心组件（位于 `src/website/features/blog/ontology/`）

| 组件名称 | 核心职责 | 绑定本体字段 | 底层依赖 |
| :--- | :--- | :--- | :--- |
| `<OntologyProjection/>` | 总控投影容器，根据 `lens` 路由到对应视图，并按需懒加载渲染引擎 | 完整 `ontology` | React 19 `lazy` + `Suspense` |
| `<CausalDagCanvas/>` | 因果与话语图谱视图，支持 L0/L1/L2 语义缩放与单屏节点折叠 | `entities`, `relations` | `@xyflow/react` + `elkjs` |
| `<ScenarioDiffTabs/>` | 反事实场景 Tab 切换器，高亮新增路径、断裂节点与权重变化 | `scenarios`, `relations` | `@xyflow/react` + `motion` |
| `<ScrollytellingStage/>` | 左 35% 短断言卡片 + 右 65% 固定画布的滚动联动舞台 | `scenarios` + 正文段落 | `react-intersection-observer` + `zustand` |
| `<ParameterSandbox/>` | 数学函数与系统拐点推演沙盒（Phase 2 引入） | `entities[type=parameter]` | `mafs` / `roughjs` |
| `<EvidenceChart/>` | 将实证定量数据映射为柱状、散点或分布图，点击反向高亮断言 | `entities[type=evidence]` | `@observablehq/plot` |
| `<SemanticDomMirror/>` | 视觉隐藏（`sr-only`），渲染 `<script type="application/ld+json">` 与 `<dl>` 关系清单 | 完整 `ontology` | 原生语义化 HTML / JSON-LD |
| `<AiContextExportBar/>` | 固定在文章顶栏/右上角：一键复制高密度 AI Markdown、直达 `.md` 原文与 Token 估算 | 构建期 `.md` 产物 | Clipboard API + Radix UI |

### 2. JS / TS 依赖清单（结合本仓已有依赖）

本仓 `package.json` 已安装 `zod`（4.6.7）、`motion`（12.23.24）、`lucide-react`、`d3`、`tailwindcss`（4.1.14），无需重复引入。其余依赖分三阶段安装：

- **Phase 1（MVP 主流程必选）**：
  - 编译与图检查：`yaml`、`graphology`
  - 布局、状态与图谱：`@xyflow/react`、`elkjs`、`zustand`、`react-intersection-observer`
  - 图表与无障碍原语：`@observablehq/plot`、`@radix-ui/react-tabs`、`@radix-ui/react-tooltip`、`@radix-ui/react-slider`
- **Phase 2（参数沙盒与手绘草图）**：`mafs`、`roughjs`（以及按需使用 `xstate` 管理复杂多模态联动）
- **Phase 3（全站跨文章图谱与可分叉白板）**：`reagraph`（WebGL 全局概念图）、`tldraw`（读者可批注与分叉的思维白板）

> **打包体积约束**：`@xyflow/react`、`elkjs`、`@observablehq/plot`、`mafs`、`reagraph`、`tldraw` 必须全部通过 `React.lazy()` 动态按需导入，并在 `vite.config.ts` 中拆分独立 chunk，确保普通博客列表页与首屏加载不受影响。

---

## 五、工程目录与“一源三出”编译管线

### 1. 目录组织（兼容现有 `blogSeedFromResource`）

不推翻现有的 45 篇博文，采用**渐进式接入**：保留现有 `BlogPostRecord`，新增可选字段 `ontology?: KnowledgeOntology`（或独立同目录 `*.ontology.yaml` / `*.ontology.ts`）：

```text
src/
  ├─ data/
  │   ├─ ontology/
  │   │   ├─ schema.ts              # Zod KnowledgeOntologySchema 定义
  │   │   └─ posts/                 # 旗舰文章对应的 *.ontology.yaml
  │   └─ blogSeedFromResource/      # 正文支持 <OntologyProjection lens="..." /> 语法或栅栏块
  ├─ website/features/blog/
  │   ├─ ontology/                  # 8 个核心投影组件与 Zustand store
  │   └─ detail/
  │       └─ BlogMarkdownRenderer.tsx  # 识别 ontology-projection 块并路由至 <OntologyProjection/>
packages/ 或 scripts/
  ├─ ontology-compiler/
  │   ├─ lint-logic.ts              # graphology 静态逻辑检查（环路、孤立断言、深度/节点红线）
  │   ├─ to-mermaid.ts              # Ontology -> 标准 Mermaid flowchart
  │   └─ to-ai-markdown.ts          # Ontology + 正文 -> 高密度 AI Markdown（含证据表与 Token 估算）
  ├─ build-blog-index.mjs           # 构建期触发本体校验与产物编译
  └─ check-blog-quality.mjs         # CI 门禁：本体校验 + 逻辑 Linter + 中文表达检查
```

### 2. 低摩擦创作工作流（如何写一篇 Ontology 博文）

为了避免手写 YAML 带来高门槛，采用**反向抽取工作流**：
1. **口述或草稿**：作者先写出核心思路、关键案例与几组对比数据。
2. **LLM 结构化抽取**：调用脚本按 `KnowledgeOntologySchema` 提取出初版 `entities`、`relations` 与 `scenarios`。
3. **逻辑 Linter 倒逼补全**：运行 `npm run check:blog`，若某条核心断言缺少 `evidence` 支撑或存在未声明的环路，编译器直接报错提示补齐。
4. **局部微调与发布**：微调节点短标题（≤ 15 字）与场景参数，执行 `npm run build` 自动生成互动网页、语义 DOM 镜像与 `/blog/:slug.md`。

---

## 六、分阶段实施路线与验收标准

### Phase 1：跑通单篇“Ontology → 因果图 + 滚动叙事 + AI 导出”主流程（第 1–2 周）
- **交付物**：
  1. 安装 Phase 1 依赖，完成 `src/data/ontology/schema.ts` 与 `scripts/ontology-compiler/lint-logic.ts`。
  2. 实现 `<OntologyProjection/>`、`<CausalDagCanvas/>`（`@xyflow/react` + `elkjs` 自动布局与 L0/L1/L2 缩放）、`<ScrollytellingStage/>`、`<EvidenceChart/>`（`@observablehq/plot`）、`<SemanticDomMirror/>` 与 `<AiContextExportBar/>`。
  3. 改造 `scripts/build-blog-index.mjs` 与 `blogDiscoveryService.ts`，让编译后的 Mermaid 拓扑与认知状态证据表自动进入 `/blog/:slug.md` 与 `?ax=1` 输出。
  4. 挑选 **5 篇不同类型的代表性长文** 完成 Ontology 化示范改造（覆盖工程阶梯、RAG 数据流、Agent 记忆系统、执行平台架构与评测/研究方法）。
  5. 在详情页顶部接入「**交互推演视图 / 全文阅读视图**」切换器，同时支持正文局部嵌入 `<OntologyProjection/>`。
- **验收标准**：
  - `npm run check:blog` 对启用了 Ontology 的文章执行图论静态检查，Phase 1 采用**温和警告（WARN）**输出孤立 `claim`、未声明环路及超限节点（> 15 字或单屏 > 20 节点），不阻断快速迭代。
  - 禁用 JS 或通过 curl 访问 `/blog/:slug.md` 时，能完整拿到结论摘要、Mermaid 拓扑与认知状态证据表。
  - 页面主列表与未启用 Ontology 的旧文章首屏 JS 体积无明显增长。

### Phase 2：反事实 $\Delta$ 差异对比与参数推演沙盒（第 3–4 周）
- **交付物**：
  1. 引入 `mafs` 与 `roughjs`，实现 `<ParameterSandbox/>`（用手绘风格与虚线在视觉上区分 `hypothesis` 与 `fact`）。
  2. 实现 `<ScenarioDiffTabs/>`，支持在同一画布上切换场景并高亮新增/失效路径。
  3. 在 `BlogMarkdownRenderer.tsx` 中实现正文卡片与画布节点的悬停双向锚定。
- **验收标准**：
  - 拖动参数滑块或切换场景 Tab 时，画布差异与对应断言状态同步更新，无状态撕裂。

### Phase 3：全站跨文章概念网络与读者可分叉白板（第 5–6 周）
- **交付物**：
  1. 将现有 `src/data/blogConcepts.ts` 接入全局实体词表，引入 `reagraph` 构建 `/concepts` 页面的跨文章 3D/WebGL 知识网络。
  2. 引入 `tldraw`（按需独立路由加载），支持读者把文章的因果图谱打开为可拖拽、可批注、可导出 JSON 的交互白板。
- **验收标准**：
  - 跨文章概念节点超过 300 个时交互流畅，白板批注支持导出为本地 Markdown 或 JSON。

---

## 七、统一工程门禁

每个 Phase 合并前必须全部通过以下检查：
1. `npm run check:blog`（含本体 Schema 校验、图论 Linter、SEO/GEO 检查与 `lint_zh_style.py` 保持 `0 ERROR(s)`）。
2. `npm run typecheck` 与 `npm run build`（验证动态分包与静态产物生成）。
3. `npm test`（补充本体 Schema、环路检测、Mermaid 编译器与 Markdown 导出单测）。
