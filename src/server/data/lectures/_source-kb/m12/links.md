# M12 源知识库链接索引

> 路径：`src/server/data/lectures/_source-kb/m12/`  · 付费论文与商业书仅登记外链，不落全文。

| 类型 | 标题 | 访问 | URL | 本地 | 备注 |
|---|---|---|---|---|---|
| official | AI 壁球教练共创开发实录（Google AI Studio · 对照 Buote 2016 论文） | official | https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%221bqMQrjJfc6fas6RjfL_2nx3nLYAEThJq%22%5D,%22action%22:%22open%22,%22userId%22:%22115297251971795371362%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing | — | COURSE_RESOURCES:ai-coach-squash-session |
| repo | AI Agents for Beginners (18 课版) | repo | https://github.com/microsoft/ai-agents-for-beginners | `m11/repos/microsoft_ai-agents-for-beginners.md` | COURSE_RESOURCES:ms-ai-agents |
| repo | AI Engineering from Scratch (20 阶段 · 542 课) | repo | https://github.com/rohitg00/ai-engineering-from-scratch | `m11/repos/rohitg00_ai-engineering-from-scratch.md` | COURSE_RESOURCES:rohitg00-ai-eng-scratch |
| repo | GeneArnold: AI-Agent-Engineering-Course | repo | https://github.com/GeneArnold/AI-Agent-Engineering-Course | `m11/repos/GeneArnold_AI-Agent-Engineering-Course.md` | COURSE_RESOURCES:genearnold-ai-agent-eng |
| official | LangChain Academy（Agent & LangGraph 工作流） | official | https://academy.langchain.com/ | — | COURSE_RESOURCES:langchain-academy |
| official | Haystack Official Tutorials（RAG Pipeline & Evaluation） | official | https://haystack.deepset.ai/tutorials | `m12/official/res-haystack-tutorials.md` | COURSE_RESOURCES:haystack-tutorials |
| repo | langchain-ai/rag-from-scratch | repo | https://github.com/langchain-ai/rag-from-scratch | `m12/repos/langchain-ai_rag-from-scratch.md` | COURSE_RESOURCES:rag-from-scratch |
| official | Ragas（RAG Assessment Framework） | official | https://docs.ragas.io/ | `m12/official/res-ragas.md` | COURSE_RESOURCES:ragas |
| repo | Decoding AI: LLM Wiki Workshop | repo | https://github.com/decodingai-magazine/llm-wiki-workshop | `m12/repos/decodingai-magazine_llm-wiki-workshop.md` | COURSE_RESOURCES:decodingai-llm-wiki |
| official | Ragas Documentation | official | https://docs.ragas.io/ | `m12/official/official-ragas-docs.md` |  |
| paper | Let's Verify Step by Step (arXiv:2305.20050) | oa | https://arxiv.org/abs/2305.20050 | `m1/papers/paper-lets-verify-step-by-step.pdf` | 直接解释为何 Cursor 要用「Plan 分步拆解 ➔ 逐文件小步验证 ➔ 原子 Git Commit」，而非一口气让 AI 写完 20 个文件。 |
| paper | Graph Retrieval-Augmented Generation: A Survey (arXiv:2408.08921) | oa | https://arxiv.org/abs/2408.08921 | `m2/papers/paper-graph-rag-survey.pdf` | 深化 M2 上下文课程：解释为何代码库依赖图 / AST 索引 + 全量上下文远胜普通文本切片 RAG。 |
| book | Hands-On Large Language Models: Language Understanding and Generation | commercial-book | https://github.com/MinhNguyenDS/AI-pdf-books/blob/main/LLM%20and%20NLP%20books/%5BO'Reilly%5D%20Hands-On%20Large%20Language%20Models%20Language%20Understanding%20and%20Generation.pdf | — | 用于 M2/M4 教学拆解：为什么传统切片 RAG 在强依赖代码库失效，而全量注意力+AST 索引更可靠。 |
| book | Database Internals: Deep Dive into Distributed Data Systems | commercial-book | https://github.com/MinhNguyenDS/AI-pdf-books/blob/main/Data%20Science%20books/%5BO'Reilly%5D%20Database%20Internals.pdf | — | 帮助 Cursor 开发者在设计 Postgres/Supabase 索引、幂等表与并发扣款事务时写出不踩坑的 Spec。 |
| book | Building Applications with AI Agents: Designing and Implementing Multiagent Systems | commercial-book | https://github.com/MinhNguyenDS/AI-pdf-books/blob/main/AI%20Architecture%20books/%5BO'Reilly%5D%20Building%20Applications%20with%20AI%20Agents%20Designing%20and%20Implementing%20Multiagent%20Systems.pdf | — | 与 M4 Agent Teams“Contract-First 契约先行 + Worktree 隔离”教学页深度对齐，给出生产级多智能体设计范式。 |
