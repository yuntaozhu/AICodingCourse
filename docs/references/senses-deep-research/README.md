# Senses（五官）· 深度研究参考资料库

本目录存放 `Senses（五官）· 深度研究 —— 输入与洞察` 模块的本地论文 PDF 与开源仓库文档快照，重点解决：
1. AI 快速生成长篇研究报告后，人类审校脑力消耗过大的问题；
2. 人文社科领域缺乏确定性校验时的溯源、反证与矛盾检测；
3. 识别“只有相关性、没有因果性”的伪因果分析。

---

## 一、本地论文 PDF 资源库（`papers/`，共 16 篇）

### 1. 总览与架构基准
1. `papers/2506.12594v1_deep_research_survey.pdf` — *A Comprehensive Survey of Deep Research: Systems, Methodologies, and Applications*（`arXiv:2506.12594v1`，80+ 系统四维分类学总纲）
2. `papers/2503.20201_open_deep_search.pdf` — *Open Deep Search: Democratizing Search with Open-source Reasoning Agents*（`arXiv:2503.20201`）
3. `papers/2504.03160_deepresearcher_rl.pdf` — *DeepResearcher: Scaling Deep Research via Reinforcement Learning in Real-world Environments*（`arXiv:2504.03160`）

### 2. 审校降负、批判性思维与防盲信（课 03 核心依据）
4. `papers/2501.17247_provocations_critical_thinking.pdf` — *It makes you think: Provocations Help Restore Critical Thinking to AI-Assisted Knowledge Work*（`arXiv:2501.17247`，反直觉质询恢复批判性思考）
5. `papers/2409.08937_reliance_cognitive_forcing.pdf` — *Emerging Reliance Behaviors in Human-AI Text Generation: Hallucinations, Data Quality Assessment, and Cognitive Forcing Functions*（`arXiv:2409.08937`，认知强制干预防过依赖）
6. `papers/2501.10909_appropriate_reliance.pdf` — *Fine-Grained Appropriate Reliance: Human-AI Collaboration with a Multi-Step Transparent Decision Workflow*（`arXiv:2501.10909`，细粒度适当依赖工作流）
7. `papers/2406.10557_explain_black_box_science.pdf` — *Explain the Black Box for the Sake of Science*（`arXiv:2406.10557`，科学方法为何拒绝黑盒）

### 3. 伪因果识别、自动证伪与事实对齐（课 03 & 课 04 核心依据）
8. `papers/2409.14202_mining_causality_iv.pdf` — *Mining Causality: AI-Assisted Search for Instrumental Variables*（`arXiv:2409.14202`，相关性 vs 因果性与工具变量检索）
9. `papers/2411.11910_aigs_automated_falsification.pdf` — *AIGS: Generating Science from AI-Powered Automated Falsification*（`arXiv:2411.11910`，自动化证伪机制）
10. `papers/2503.02846_mask_dpo_factuality.pdf` — *Mask-DPO: Generalizable Fine-grained Factuality Alignment of LLMs*（`arXiv:2503.02846`，细粒度事实对齐）
11. `papers/2410.23728_gigacheck_llm_detection.pdf` — *GigaCheck: Detecting LLM-generated Content*（`arXiv:2410.23728`）
12. `papers/2405.06563_nlp_peer_review.pdf` — *What Can Natural Language Processing Do for Peer Review?*（`arXiv:2405.06563`，同行评审与方法论缺陷检查）

### 4. 多智能体故障、对抗辩论与评测基准（课 04 核心依据）
13. `papers/2503.13657_why_multi_agent_fail.pdf` — *Why Do Multi-Agent LLM Systems Fail?*（`arXiv:2503.13657`，多智能体研究系统失效模式分类）
14. `papers/2308.07201_chateval_multi_agent_debate.pdf` — *ChatEval: Towards Better LLM-based Evaluators through Multi-Agent Debate*（`arXiv:2308.07201`，多智能体辩论评审）
15. `papers/2410.22394_aaar_research_bench.pdf` — *AAAR-1.0: Assessing AI's Potential to Assist Research*（`arXiv:2410.22394`）
16. `papers/2503.22674_questbench.pdf` — *QuestBench: Can LLMs ask the right question to acquire information in reasoning tasks?*（`arXiv:2503.22674`）

---

## 二、开源仓库与工程指南本地快照（`repos/`，共 8 份）

1. `repos/scienceaix_deepresearch.md` — `https://github.com/scienceaix/deepresearch`（综述官方配套资源总索引）
2. `repos/grapeot_deep_research_agent.md` — `https://github.com/grapeot/deep_research_agent`（**重点**：信息可信度评分、矛盾声明检测、证据映射）
3. `repos/future_house_paper_qa.md` — `https://github.com/Future-House/paper-qa`（学术文献高精度问答与出处溯源）
4. `repos/dzhng_deep_research.md` — `https://github.com/dzhng/deep-research`（递归搜索与文档结构化抽取）
5. `repos/gair_nlp_deepresearcher.md` — `https://github.com/GAIR-NLP/DeepResearcher`（真实环境强化学习与事实对齐）
6. `repos/hkuds_auto_deep_research.md` — `https://github.com/HKUDS/Auto-Deep-Research`（交互式钻取与研究空白识别）
7. `repos/langchain_open_deep_research.md` — `https://github.com/langchain-ai/open_deep_research`（可组合多阶段深度研究工作流）
8. `repos/anthropic_building_effective_agents.md` — `https://www.anthropic.com/engineering/building-effective-agents`（Agent 工作流与可控护栏工程指南）

---

## 三、课程映射说明
- **课 03（人文社科 AI 深度研读与原典校验）**：重点吸收 `2501.17247`（反直觉质询）、`2409.08937`（认知强制干预）、`2409.14202`（伪因果识别）、`2405.06563`（方法论审校）与 `grapeot/deep_research_agent` 的证据分级思想。
- **课 04（AI Coding 深度研究系统与洞察工程）**：重点拆解 `2506.12594v1` 四维架构、`2503.13657`（多智能体失败模式）、`2308.07201`（对抗辩论）、`2411.11910`（自动证伪）与 `dzhng/deep-research`、`PaperQA`、`open_deep_research` 的本地工程实现。
