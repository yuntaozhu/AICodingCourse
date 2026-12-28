# 课程本体（Course Ontology）设计研究与开源项目知识库

> 用途：为「Coding Everything」课程体系（M1–M13 底座课 + 六大中枢专题课）引入与 Blog 同源的 `KnowledgeOntology` 引擎提供学术理论依据、工程架构范式与自动化验收标准。

---

## 一、核心学术论文（理论与架构依据）

| 论文编号 / 来源 | 标题与核心贡献 | 对本课程体系的直接工程借鉴 |
| :--- | :--- | :--- |
| **`arXiv:2506.05751`**<br>(Proto-OKN, 2025) | ***An Ontology for Representing Curriculum and Learning Material***<br>提出用于高密度互联多形态教学资料的正式课程本体框架，明确区分三层结构。 | 采用 **三层解耦模型（Tripartite Model）**：① 领域层（纯概念、机理、证据与边界）；② 课程层（M1–M13 模块、专题课、沙盒与测验）；③ 学习者层（掌握度、错题诊断与个人外脑 Vault）。 |
| **`arXiv:2506.22303`**<br>(2025) | ***GraphRAG-Induced Dual Knowledge Structure Graphs for Personalized Learning Path Recommendation***<br>指出纯先修 DAG 容易造成卡死瓶颈，提出“先修约束图 + 概念相似图”双图结构优化个性化学习路径。 | 在课程本体中同时维护 **双图关系**：硬先修边（`depends_on`）保证顺序不乱，跨域桥接边（`supports` / `trades_off`）让卡在某模块的学员能借其他领域案例换个角度理解。 |
| **`arXiv:2501.12300`**<br>(2025) | ***LLM-Assisted Knowledge Graph Completion for Curriculum and Domain Modelling in Personalized Higher Education Recommendations***<br>提出“大模型解析讲义提案 + 教师人工审校入库”的人机协同本体补全范式。 | 用于 **Blog ↔ 课程本体自动联结**：每发布一篇前沿 Blog 本体文章，自动按 `canonicalConceptId` 推荐关联的 M1–M13 模块与专题课，经人工确认后挂载。 |
| **EduCOR**<br>(Educational & Career-Oriented Ontology) | 面向学习路径与能力目标的教育本体规范，强调用可观察的能力标准（Competencies）串联学习资源与评测。 | 与本仓 `courseUnitsModel.ts` 的可观察完成标准结合：每个模块本体必须绑定至少 1 条可验证的能力检核问题（CQ）与防幻觉测试场景。 |
| **MOOCCubeX / K12-KGraph**<br>(清华大学 KEG 等) | 大规模课程概念图谱与先修关系基准，验证了基于教材/讲义构建有向无环图（DAG）对评估模型“课程认知”的关键作用。 | 指导我们在 `tests/courseOntologyIntegrity.test.ts` 中加入有向无环检测（0 Cycles）与跨路径先修闭包检验。 |

---

## 二、高价值 GitHub 开源项目清单（工程模式借鉴）

| 开源项目 | 仓库地址 | 核心能力 | 本项目可直接复用的架构模式 |
| :--- | :--- | :--- | :--- |
| **`learning-commons-org/knowledge-graph`** | https://github.com/learning-commons-org/knowledge-graph | 教育标准与能力图谱，提供 `nodes.jsonl` / `relationships.jsonl` 及 **MCP Server**，供 AI Agent 原生查询课程依赖。 | 为本平台课程本体提供只读 JSON/MCP 视图，让学员本地的 Antigravity 能直接查询课程知识图谱与前置依赖。 |
| **`devissaputra/curriculum_knowledge_graph`** | https://github.com/devissaputra/curriculum_knowledge_graph | 溯源感知的课程语义图原型，内置**先修推理、环路检测、学习瓶颈定位与孤立节点诊断**。 | 将“0 环路、0 孤立概念、先修瓶颈检测”直接编码进本仓 CI 单测，作为课程上线硬门禁。 |
| **`linkml/linkml`** | https://github.com/linkml/linkml | 声明式 YAML 单源真理建模语言，可自动生成类型校验与 **SHACL 约束规则**。 | 印证并强化本仓现有 `.ontology.yaml` + Zod 强校验模式：一份 YAML 同时驱动前端交互图谱、AI 上下文导出与 CI 约束校验。 |
| **`KGConf/open-kg-curriculum`** | https://github.com/KGConf/open-kg-curriculum | 知识图谱大会开源课程体系，按受众角色（工程师 vs 实践者）拆分模块化路径与前置依赖。 | 验证本方案中 `/app` 顶部的 **双轨快车道（轻量化造物轨 vs 全栈工程轨）** 分层设计。 |
| **`microsoft/Ontology-Playground`** | https://github.com/microsoft/Ontology-Playground | 微软开源本体学习游乐场，采用“基础概念 + 金融/医疗/供应链等行业渐进式实验”结构。 | 印证本平台的 **“1 套通用底座（M1–M13）+ 6 大中枢专题工坊”** 两层教学结构。 |
| **`topoteretes/cognee`** | https://github.com/topoteretes/cognee | 结合本体 Schema 与图记忆层的模块化 GraphRAG 框架，用 Schema 约束 LLM 避免抽取乱序谓词。 | 直接对应 M12（给 Agent 装上真记忆）与专题课 01/02 的实操案例：用本体 Schema 约束个人第二外脑写入。 |
| **`oeg-upm/cq4oe-benchmark`** / **`KE-UniLiv/askcq`** | https://github.com/oeg-upm/cq4oe-benchmark | 基于 **Competency Questions（能力检核问题）** 评测本体结构是否支持多跳推理的开源基准。 | 为本课程本体编写 10 条核心 CQ（如“多角色串台该补哪一课、看哪篇实证”），并在单测中验证图谱多跳可达。 |
| **`ontology-curriculum` 双态模式** | RDF/SHACL + Obsidian Vault 编译范式 | 用机器可读本体做 CI 发布门禁，同时编译为本地 Obsidian 双向链接库。 | 与本仓 `AiContextExportBar` + 个人知识库（Vault）一键导出无缝衔接，让学员把课程本体直接带回本地 Obsidian。 |

---

## 三、从知识库提炼的 5 条课程本体设计铁律

1. **三层分离（Domain / Curriculum / Learner）**：概念本体独立于具体章节编排，改课名或调顺序不破坏底层概念图谱。
2. **双图并存（Prerequisite + Analogy）**：既保留硬先修链（`depends_on`），又建立跨域桥接（`supports` / `trades_off`），避免零基础学员卡死在单一节点。
3. **CQ 驱动验收（Competency Questions as Tests）**：先写清学员真实会问的 10 个核心问题，再倒推本体实体与关系，确保图谱“真能答出多跳路径”而非装饰画。
4. **类 SHACL 确定性门禁**：每次新增或修改 `.ontology.yaml`，CI 自动拦截环路、孤立概念、悬空 `canonicalConceptId` 与缺少失效边界（`stopsWorkingWhen`）的教条内容。
5. **双态交付（网页交互 + 本地可带走）**：线上驱动因果图、先猜后验沙盒与参数滑块，线下支持一键导出为 Antigravity 规则包与本地 Obsidian 双向链接笔记。
