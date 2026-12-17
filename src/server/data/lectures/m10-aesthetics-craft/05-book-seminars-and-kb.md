---
moduleId: m10
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m10-concept-book-seminars" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《Beyond Vibe Coding: From Coder to AI-Era Developer》（`beyond-vibe-coding`）
- **作者 / 来源**：Addy Osmani · O'Reilly · 分类：AI Engineering
- **核心论点**：提出著名的「70% 困境」与「退两步循环」：AI 能秒速完成前 70% 样板工程，但后 30%（边界、安全、并发、集成）在无理解下盲修会陷入越修越坏。揭示「知识悖论」与 Bootstrapper vs Iterator 双模式，主张以 Context Engineering (CHOP) 与总编（Editor-in-Chief）思维驾驭 AI。
- **在本课落地应用**：作为 M1 P10 核心理论升级与 M7 架构演进准则：明确原型验证期 (Bootstrapper) 与生产演进期 (Iterator) 边界，用 Plan + .mdc + DoD 跨越最后 30% 深水区。

#### 《Storytelling with Data (Cole Nussbaumer Knaflic)》（`storytelling-with-data`）
- **作者 / 来源**：Wiley · 分类：Data Science
- **核心论点**：数据可视化与商业叙事金标准：克制配色、去除图表杂波、用视觉焦点引导决策。
- **在本课落地应用**：直接提升 M3 前端看板与 M7 效能指标页的视觉审美，可作为 `.cursor/rules` 的图表规范依据。

#### 《The Vibe Coder's Handbook: Understanding Every Tool Your AI Just Used (March 2026 Edition)》（`the-vibe-coders-handbook-2026`）
- **作者 / 来源**：Nasser AlNasser & Harsimran · vibecodershandbook.pages.dev · 分类：AI Architecture
- **核心论点**：用通俗“餐厅三层模型 / 整车装配 / 孤岛架构”系统讲透现代 JS/TS 全栈 14 项核心工具分工（Either/Or 互斥选型 vs Work Together 协同组合）。揭露 45% AI 生成代码含安全漏洞的警钟，并附 8 类高频报错解码器、项目目录解剖与 32 词速查词典。
- **在本课落地应用**：直接支撑新增课程模块 Module 9（全栈工具图谱与白盒化实战）及 Lab 07 交互式 14 岗装配与报错解码沙盘，帮助非科班出身的独立开发者与产品经理彻底读懂 Cursor 生成的每一层代码。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m10-concept-team-kb-templates" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### 去 AI 模板味 UI 组件与可访问性验收规格模板（`kb-m10-anti-ai-slop-spec` · 工程规范库 / template）
- **核心摘要**：明确信息层级、排版尺度、色彩主次、文本分隔元信息与空态/错态/加载态，消除无节制渐变与堆砌胶囊。
- **何时启用**：使用截图或参数驱动 AI 生成或改写 Web 界面前作为前置约束。
- **防踩雷提示**：仅输入“做一个高级现代科技感网页”而无排版与状态约定。

```markdown
- 布局骨架: 明确列数、最大宽度与首屏核心任务
- 视觉克制: 禁用无关紫色渐变大背景与静态元数据小胶囊，改用 · 分隔纯文本
- 完备状态: 必须实现 Empty / Loading / Error 三态与清晰焦点框
```

#### 待验证假设：局部状态分步喂料比一次喂整套多页截图偏差更低（`kb-m10-hypothesis-single-slice-visual` · 工程规范库 / hypothesis）
- **核心摘要**：先确定整页布局骨架，再针对导航展开、弹窗和移动端断点单独喂入局部截图与离散源码参数，拟减少返工。
- **何时启用**：作为复杂页面分步还原的工作流试行，需按项目多模态模型版本实测对照。
- **防踩雷提示**：一次性丢入 6 张不同分辨率截图期待 AI 一次猜对所有响应式状态。

```markdown
Step 1: 先定桌面端页面网格与主排版骨架
Step 2: 单独传入 Navbar 展开态 + 移动端截图补齐响应式与交互态
```
::::

::::slot{type="extension" audience="eng"}
**双线知识库隔离守则**：开发规范库（`teamKnowledgeBase`）服务本地 IDE 编写与审查，运行时知识库（`runtimeKnowledgeBase`）服务线上 Agent 检索与权限控制，二者检索源与导出产物必须严格分离。
::::
:::


:::concept{id="m10-concept-source-kb" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m10/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **Google Prompt Engineering Whitepaper PDF v4**（paper/oa）：`m10/papers/paper-google-kaggle-prompt-pdf.pdf` · https://www.kaggle.com/whitepaper-prompt-engineering
- **OpenAI Cookbook**（repo/repo）：`m10/repos/openai_openai-cookbook.md` · https://github.com/openai/openai-cookbook
- **OpenAI Prompt Engineering Guide**（official/official）：`m2/official/official-openai-prompt-eng.md` · https://platform.openai.com/docs/guides/prompt-engineering
- **datawhalechina/easy-vibe**（repo/repo）：`m1/repos/datawhalechina_easy-vibe.md` · https://github.com/datawhalechina/easy-vibe
- **The Vibe Coder's Handbook: Understanding Every Tool Your AI Just Used (March 2026 Edition)**（book/commercial-book）：`m9/papers/the-vibe-coders-handbook-2026.pdf` · https://vibecodershandbook.pages.dev/chapters/introduction
- **Beyond Vibe Coding: From Coder to AI-Era Developer**（book/commercial-book）：外链（不落全文） · https://beyond.addy.ie


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

