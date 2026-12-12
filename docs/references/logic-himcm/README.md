# Logic（左脑）· HiMCM 国际数模与科研建模知识库

本目录整理自 [yuntaozhu/himcm](https://github.com/yuntaozhu/himcm.git)，作为 `Logic（左脑）· 课 08：08-himcm-modeling（HiMCM 国际数模与科研建模）` 的工程骨架、提示词、知识库与建模方法参考库。

---

## 一、核心工程架构与规则文件
1. `AGENTS.md` & `llm-wiki.md` — 基于 Karpathy LLM Wiki 理念的**三层架构 Schema**：
   - **Raw（题包层）**：按年份建目录（如 `2020_A`–`2025_A`），只增不改已校验数据，学生负责建模与跑数；
   - **Wiki（知识层）**：`wiki/` 目录由 Agent 维护，人只读，确保跨年方法与反模式持续积累；
   - **Schema（规则层）**：`AGENTS.md` + `.cursorrules`，约束代码规范（Python 3.10+ Type Hints）与竞赛纪律。
2. `.cursorrules` — 赛时编程护栏，严禁伪造数据、严禁跳过 `results/*.csv` 自己编造论文数字。
3. `_template/` — 标准赛题目录模板，内含 `data/`、`paper/evidence_allowlist.txt`、`prompts/cursor_log.md`、`results/` 与 `formal/`。
4. `tools/` — 自动化验收与外部协作桥接：
   - `tools/evidence_check.py`：核查论文中的定量数字是否全部来自题包 `results/*.csv`；
   - `tools/mm_bridge/` & `tools/remit_bridge/`：外部多智能体协作门禁与契约。

---

## 二、提示词与赛时作战手册（`wiki/playbooks/` & `prompts/`）
- `wiki/playbooks/contest-hub.md` — 赛时总控台（进场先读）
- `wiki/playbooks/problem-type-router.md` — 赛题题型路由器（A–F 分类匹配方法）
- `wiki/playbooks/4h-combat-playbook.md` — 4 小时阶段作战节奏
- `wiki/playbooks/spec-driven-cursor-coding.md` — Cursor 规格驱动建模编程
- `wiki/playbooks/evidence-gate.md` — 论文与实验数据的证据门禁
- `wiki/playbooks/asd-ste100-academic-writing.md` — ASD-STE100 学术英文写作规范
- `wiki/playbooks/results-to-figures.md` — 从 `results/*.csv` 到论文插图工作流

---

## 三、建模方法库与真题积累（`wiki/methods/`、`wiki/problems/`、`STUDIES.md`）
- **真题全景（`STUDIES.md` & `wiki/problems/`）**：完整覆盖 2020–2025 六年 HiMCM Problem A（夏令营工作因子、光伏储能、蜜蜂动力学、蒲公英扩散、奥运评价 SDE、应急疏散 MDP/RL）。
- **18 套建模方法（`wiki/methods/`）**：包含 `factor-analysis-llmfactor.md`、`entropy-weight-objective-scoring.md`、`ahp-eigenvalue.md`、`saw-topsis.md`、`crewai-cognitive-demand-response.md`、`pytorch-autograd-sensitivity.md`、`conv2d-spatiotemporal-ca.md`、`fisher-kpp.md`、`dfm-torch-sim.md`、`loocv-logistic.md`、`oat-sensitivity.md` 等。
- **反模式对照（`wiki/comparisons/`）**：`synthetic-data-trap.md`（合成数据陷阱）、`notebook-hell-vs-modular.md`（Notebook 混乱对比模块化工程）、`passive-blackout-fallacy.md`（被动停电谬误）。

---

## 四、课程映射说明
- **课 08 · `08-himcm-modeling`**：带学生从克隆 `_template/` 与 `.cursorrules` 起步，掌握 `problem-type-router.md` 题型路由、`wiki/methods/` 建模方法组合、`evidence_check.py` 数字防伪造门禁，以及用 `LLM Wiki` 复盘历年真题、避免 Notebook 混乱与合成数据陷阱。
