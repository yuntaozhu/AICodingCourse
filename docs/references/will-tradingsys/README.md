# Will（意志）· `tradingSys` 量化平台底座与二开知识库

本目录整理自 [yuntaozhu/tradingSys](https://github.com/yuntaozhu/tradingSys.git)，作为 `Will（意志）· 课 16：16-alphaos-quant-architect（AlphaOS × QuantGen 量化实战营）` 的基础平台架构文档、开发提示词与功能嫁接参考库。

学员在本课先基于 `tradingSys` 跑通基础量化平台，再运用 AI Coding 方法把你在开源社区或商业软件中看到的新能力（新因子、新数据源、新风控器或交易通道）嫁接并升级到自己的系统上。

---

## 一、平台架构与工程文档（`architecture/`，共 12 份）
1. `architecture/SystemIntroduction.md` — 系统背景与 8 步量化投研流程（产业链选股 → 多源市场分析 → SKGP 公司深度研究 → 学术课题研究 → RAG 探讨 → 课题大纲 → 交易信号 → 自适应策略修复）。
2. `architecture/PROJECT_ROADMAP.md` — My Portfolio（股票 / 策略 / 因子 / 资金分配）核心面板与 HMM 市场状态感知规划。
3. `architecture/BACKEND_API.md` — Python FastAPI 后端算力与数据探针接口规范。
4. `architecture/FACTOR_STORE_ARCHITECTURE.md` & `architecture/factors.config.json` — 多因子存储架构与默认因子配置（`ALOWS`、`FactorMAD`、`IMVSI`、`LLMSentiment` 等）。
5. `architecture/COMPANY_RESEARCH_WORKFLOW.md` — SKGP 公司深度研究数据流与上下文传递规范。
6. `architecture/USER_GUIDE.md` & `architecture/USER_MANAGEMENT_AND_DB_DESIGN.md` — 使用手册、三级持久化与数据库表结构设计。
7. `architecture/investment_news_SKILL.md` — 财经资讯聚合 Skill 规范（可作为外部功能嫁接示例）。
8. `architecture/start-local.ps1` — 本地三进程启动脚本参考。
9. `architecture/QUANT_SALES_PROPOSAL.md` & `architecture/COURSE_PROMOTION_COPY.md` — 量化商业场景与课程交付参考。

---

## 二、AI Coding 开发提示词与规则模板（`prompts/`，共 5 份）
1. `prompts/LOCAL_DEV_PROMPT.md` — 本地开发环境搭建与调试提示词。
2. `prompts/AGENT_DEVELOPMENT_PROMPT.md` — 指挥 AI 为 `tradingSys` 编写新 Agent 模块的工程提示词。
3. `prompts/COMPANY_RESEARCH_WORKFLOW_PROMPT.md` — 公司深度研究工作流提示词规范。
4. `prompts/TRADING_SIGNALS_PROMPT.md` & `prompts/TRADING_SIGNALS_DEVELOPMENT_PROMPT.md` — 交易信号生成与信号模块二次开发提示词。

---

## 三、课程映射说明
- **课 16 · `16-alphaos-quant-architect`**：
  - **第一阶段（底座落成）**：基于 `tradingSys` 启动前端、FastAPI 后端与 MT5/券商桥接，跑通“市场 → 公司 → 课题 → 信号 → 回测”全流程；
  - **第二阶段（策略与防雷）**：利用动态规则锁、`mql5Auditor` 静态审计、样本外与蒙特卡洛检验守住实盘安全底线；
  - **第三阶段（跨平台功能升级与嫁接）**：以 `AGENT_DEVELOPMENT_PROMPT.md` 和 `BACKEND_API.md` 为契约，用 AI Coding 将任意外部开源量化模块（如 `Qlib`、`FinRL`、Obsidian `LLM Wiki`、自定义行情源或新 UI 看板）安全嫁接到 `tradingSys` 上，长成个人专属量化工厂。
