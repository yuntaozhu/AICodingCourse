---
slug: "second-brain-os"
order: 1
categoryId: "core"
title: "个人第二大脑 (OS)：让 AI 越用越懂你的记忆外脑"
tagline: "把零散灵感与专家手感存成本地 Markdown 外脑，换模型也能直接继承。"
intro: "对话窗口一关就归零，个人经验留不下来。本课在本机带你把资料、个人判断红线与历史教训存成结构化 Markdown 知识库，并通过记忆服务让多个 AI 工具读取同一份外脑。"
audience: ["expert-creator","pro-team"]
audienceLabel: "超级个体、创作者、产品经理、AI 工程师"
cadence: "6 周 / 12 课时 · 本地部署"
maturity: "partial"
maturityLabel: "部分上线"
prerequisites: "会使用基础笔记软件或本地文件夹，无需后端开发经验。"
notFor: "只想找现成提示词复制粘贴、不愿整理自己原始资料的同学。"
outcomes: ["一套归自己所有、脱离任何单一软件的本地 Markdown 知识库（raw/ + wiki/ + CLAUDE.md 三层结构）","超过 10 条带触发条件的个人似然规则与红线库","可跨 Cursor / Claude Code 等工具调用的记忆服务与确定性 kb-lint 体检流程","新旧结论矛盾追踪表，保留认知演变依据与双链知识图谱"]
dualTrack: {"nocode":"Obsidian 本地库 + 访谈式需求模板 + Karpathy 三层抽屉规范","coding":"Cursor + .mdc / CLAUDE.md 宪法规则 + wiki/INDEX.md 编译与 kb-lint 体检"}
deliverableSummary: "一套可跨模型继承的本地 Second Brain OS 知识库（含 INDEX.md 索引与 kb-lint 体检）"
samplePreview: {"label":"模块 2 · 入库宪法片段示例","snippet":"// second-brain.mdc 核心门槛\nsaliency_score >= 7 才允许进入 10-distilled/\n必须标注: source_ref + failure_boundary\n新旧结论冲突时: 保留旧条目日期，禁止静默覆盖\n编译规范: raw/ 只读、wiki/ 可增改，每次写入后运行 kb-lint 检查断链与孤岛"}
faqs: [{"q":"课程在哪里完成实操？","a":"全部实操都在你自己的电脑本地完成（Obsidian + Cursor / Claude Code 等），站内提供规则样例、沙盘验证与持续更新的知识包。"},{"q":"不会写代码能学这门课吗？","a":"模块 1–4 完全可以用零代码方式在本地 Markdown 中完成；模块 5–6 提供可直接复制到本地让 AI Coding 工具执行的脚手架。"},{"q":"换了新大模型后这套外脑会作废吗？","a":"不会。外脑存在你本地的纯文本 Markdown 文件里，底层模型越强，读取这套高信噪比外脑的效果越好。"},{"q":"畅学卡到期后我的知识库还在吗？","a":"你的所有笔记、规则与本地仓库本来就保存在自己电脑上，随时可自由迁移和继续使用。"}]
nextCourseSlugs: ["runtime-kb-acl","humanities-ai-research"]
externalRefs: ["《Second Brain 全书》","《三维贝叶斯知识蒸馏》","second-brain-starter","second-brain-os"]
designNotes: ["只保留个人外脑部分，企业级分层架构移至课 3"]
level: "L1 零代码 / L2 可选"
---

# 个人第二大脑 (OS)：让 AI 越用越懂你的记忆外脑

对话窗口一关就归零，个人经验留不下来。本课在本机带你把资料、个人判断红线与历史教训存成结构化 Markdown 知识库，并通过记忆服务让多个 AI 工具读取同一份外脑。

## 核心工作流：Karpathy 六步知识库循环

本课与站内「我的知识库」工作台共用同一套工程方法论：**Ingest（剪藏入库）→ Compile（编译 `wiki/INDEX.md`）→ Lint（确定性 `kb-lint` 体检）→ View（双链知识图谱浏览）→ Query（按索引精准检索）→ Enhance（人工审阅增补）**。

- **三层目录边界**：`raw/` 保存只读原始来源快照，`wiki/` 存放个人批注与 `[[双向链接]]` 概念卡，`CLAUDE.md` 声明 AI 读写规则与禁止覆盖边界。
- **确定性体检门禁**：无需消耗大模型 Token，通过 `kb-lint` 即可秒级定位断链目标、孤岛笔记、重复标题与待审阅的上游更新。
- **课程衔接**：学完本课后，可在 **M2（上下文治理与信噪比控制）** 中直接复用 `wiki/INDEX.md` 索引与三层规则包，消除长对话中的 Context Rot。
