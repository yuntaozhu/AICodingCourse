# 下一代博客人机交互设计模式手册（HCI Synthesis）

本文档从本地知识库归档的 46 份论文与开源项目中，提炼出可直接落入本仓博客系统的六项人机交互模式与对应反模式。

---

## 一、六项核心人机交互模式

| 模式名称 | 来源依据 | 解决的阅读阻力 | 本仓组件落点 |
| :--- | :--- | :--- | :--- |
| **1. 意图分流与渐进暴露** | *Elicitive UI* (`arXiv:2609.23642`)、*Gradual GenUI* (`arXiv:2601.17975`) | 首屏同时堆出导出栏、图谱、正文与侧栏，读者不知从何看起 | `BlogPostDetailPage.tsx` 首屏收敛 + 顶部 3 意图入口（看骨架与边界 / 对照项目排雷 / 安静精读全文） |
| **2. 语义缩放与信息密度分级** | *Sensecape* (`arXiv:2305.11483`)、*Qlarify* (`arXiv:2310.07581`)、*PaperPlain* (`arXiv:2203.00130`) | `L0 / L1 / L2` 只控制节点数量，未控制单节点信息量；跳转新页打断心流 | `CausalDagCanvas.tsx` 节点三级展开（标题 → 一句话白话 → 原文摘录）+ 就地术语卡片 |
| **3. 图文双向锚定与划词唤起** | *Graphologue* (`arXiv:2305.11473`)、`hypothesis/client` | 图谱视图与全文视图割裂；遇到存疑节点无法一键核对原文 | `OntologyAskPanel.tsx` 回答内节点胶囊高亮联动 + 全文模式划词轻浮层 |
| **4. 轻量先猜后看（合意困难）** | *Your Brain on ChatGPT* (`arXiv:2506.08872`)、*Contrastive Explanations* (`arXiv:2410.04253`) | 读者被动扫读或让 AI 机械总结，事后留不下记忆与判断力 | `ScenarioDiffTabs.tsx` 故障预判 + `EvidenceChart.tsx` 基准线盲猜 + 群体猜错率提示 |
| **5. 证据来源与越界透明隔离** | *Show Me the Work* (`arXiv:2502.09083`)、*Interactive Verification* (`arXiv:2510.22922`)、`trustgraph` | 读者分不清 AI 回答里哪些是作者实测，哪些是模型临场推断 | `OntologyAskPanel.tsx` 区分「本文实测依据」与「边界外延伸推断」双区排版 |
| **6. 空间画布与跨篇画像记忆** | *CanvasConvo* (`arXiv:2605.15848`)、*Malleable Workspaces* (`arXiv:2610.30893`)、`DiscourseGraphs` | 读者每换一篇文章都要重填技术栈与团队规模，知识难以跨篇串连 | `ProjectReadinessFork.tsx` 跨篇画像记忆 + `v3.0` 跨文章概念演化悬停卡 |

---

## 二、必须避开的四类交互反模式

1. **空白闲聊框反模式**（对比 *Elicitive UI*）：不在文章旁放一个空白通用输入框，而是由节点、边界卡片、自检勾选和正文划词带着上下文直接触发追问。
2. **页面上下跳动反模式**：点击图谱节点追问时，禁止把页面强制滚到最底部；桌面端改用右侧滑出抽屉，让读者对照左侧图谱或正文阅读回答。
3. **无依据伪量化反模式**（对比 `observablehq/framework` 与 `marimo`）：没有真实公式与实验数据时，绝不绘制连续数学曲线或 0–100 自编评分，改用分档工程后果对照卡。
4. **整页重绘与黑盒生成反模式**（对比 *ViviDoc* `arXiv:2603.01912` 与 `a2ui`）：AI 只修改受白名单校验的 `.ontology.yaml` 局部字段，不直接输出任意 HTML 或重写整篇文章。
