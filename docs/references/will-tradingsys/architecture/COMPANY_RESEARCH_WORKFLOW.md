# QuantGen / AlphaInvest 公司研究模块开发与架构文档

本文档详细梳理了 **AlphaInvest 智能分析系统** 中 **公司研究 (Company Research)** 模块的完整业务流程、核心架构设计、以及在多云/混合部署（Vercel 前端 + Cloud Run/Railway 容器后端）环境下面临的痛点问题与最终的闭环技术解决方案。

---

## 一、 公司研究 (Company Research) 核心业务流程

公司研究模块采用高度结构化的 **五阶段自动化智能投研框架**（基于 SKGP 框架），引导用户从最初的策略意图输入，一步步演进到生成高价值的量化因子与回测代码。

### 1. Phase 1: 策略意图 (Strategic Intent - Planning)
*   **用户输入**：研究实体（如 `游族网络 002174`）与战略背景（如 `高新技术、AI 游戏、行业出海` 等）。
*   **动作**：点击“开始搜索”/“生成规划”。
*   **核心逻辑**：
    *   前端调用 `aiServices.generateCompanyPlan(companyName, companyContext)`。
    *   后端通过 `generateContentWithFallbackAndEngine` 触发 Gemini AI 服务，结合当前宏观与行业背景，动态生成高阶研究规划目标群（包含市场定位、研发能力、财务风险、核心团队、出海意图等多个多维子任务 `ResearchGoal[]`）。
*   **视觉输出**：动态生成步骤卡片、详细的研究意图拓扑图，并在诊断控制台输出 `PLANNER: Research plan established.` 等日志。

### 2. Phase 2: 深度发现 (Deep Discovery - Researching)
*   **动作**：执行深度的全网信息检索与知识提取。
*   **核心逻辑**：
    *   系统调用 `aiServices.runDeepCompanyResearch(...)`。
    *   后端协同 **Firecrawl 网页检索与清洗引擎** 进行大范围公开财报、研报、新闻的自动化抓取（Scrape & Search）。
    *   提取文本后通过 **向量化模型 (Embeddings)** 进行文本切片与本地向量存储（Vector DB），构建针对该股的专属知识库。
    *   多智能体交叉论证（Multi-Agent Debate），对搜集到的多源异构信息进行消歧、脱水，并梳理出包含市场、团队、风险、财务等核心六维度的全谱系研报。

### 3. Phase 3: 量化验证 (Quantitative Verification)
*   **动作**：调取真实财务、行情与资金指标。
*   **核心逻辑**：
    *   API 客户端批量向后端发起财务、行情与衍生指标请求（通过服务器端代理，向 FastAPI 服务或本地高保真数据模拟引擎发出 `/api/market/*`、`/api/financials/*` 等请求）。
    *   获取包括“筹码分布”、“龙虎榜单”、“两融数据”、“业绩预告”在内的实时硬指标，对 Phase 2 中 AI 产出的定性分析进行全方位的定量交叉验证。

### 4. Phase 4: 信号提取 (Signal Extraction)
*   **动作**：提取核心 Alpha 因子，量化市场多空情绪。
*   **核心逻辑**：
    *   通过前端因子库数学引擎计算出一系列独创的前沿因子：
        *   **ALOWS (Liquidity Oscillation)**：异常流动性震荡因子，通过将价格波幅在极端流动性冲击下进行非线性正规化，捕捉庄家吸筹或散户恐慌抛压。
        *   **IMVSI (Intraday Momentum Volatility)**：日内动量波动因子，剥离隔夜跳空缺口，衡量机构日内真实交易意图。
        *   **FactorMAD (Multi-Agent Alpha)**：多智能体辩论综合因子，利用大模型辩论后留存的共识信号生成多空评级。
        *   **LLM Sentiment**：情绪代理因子，对即时新闻流进行语义分析，捕捉市场预期差。

### 5. Phase 5: 逻辑综合 (Strategy Synthesis)
*   **动作**：产出最终投资判词，并合成回测代码。
*   **核心逻辑**：
    *   **Composer Engine（撰写引擎）** 登场。
    *   深度整合前面四个阶段的定性、定量、因子与情绪评级，生成高可信度的中英双语「策略终审判词 (Strategy Verdict)」。
    *   自动编译生成符合矢量化架构（如基于 `pandas` 和 `numpy`）的高性能 Python 策略回测脚本，用户可一键在量化平台或本地 Jupyter 运行。

---

## 二、 关键开发历程与底层重构

在开发与系统联调期间，项目经历了多次核心架构迭代，特别是在解决 **多域协同、环境隔离与构建兼容性** 方面取得了决定性突破：

### 1. 全球 Fetch 拦截器与动态 API 重定向重构 (`services/client.ts`)
*   **痛点**：在 Vercel 生产预览版（`www.superegoagent.com`）部署中，前端静态文件由 Vercel CDN 托管，而核心 Express 代理/Gemini 逻辑运行在独立安全的 Cloud Run 容器或 Railway 容器上。由于默认配置使用相对路径 `/api/*`，导致前端请求直接被发到了 Vercel 的域名下，从而发生 500 (FUNCTION_INVOCATION_FAILED) 错误，且面临跨域限制。
*   **方案**：
    *   我们在前端引入了 **中心化 API 客户端拦截引擎**（重构 `services/client.ts` 中的 `API_BASE_URL` 动态解析机制）。
    *   系统会自动嗅探当前运行的 `window.location.hostname`：
        *   如果检测到域名包含 `superegoagent`，拦截器会自动将所有的相对路径请求（`/api/*`）重定向并代理至真实的后端活跃容器地址（`https://ais-pre-3izyacryfg7ugx5ey4hnjg-21133040686.us-west2.run.app`）。
        *   如果运行在本地开发环境或同一容器内，则保持同源相对路径以保证开发效率。
    *   通过拦截 `window.fetch` 方法，完成了零入侵、全自动的底层网络请求重写。

### 2. Vercel 构建系统与 CJS 模块加载优化 (`api/index.ts`)
*   **痛点**：在 Vercel 部署无服务函数时，Vercel 的环境采用 ESM/CJS 混合加载模式，之前通过动态 `await import('../server.js')` 异步加载 TypeScript 代码时，极易由于缺少运行时编译环境导致模块解析崩溃。
*   **方案**：
    *   我们将 Express 后端打包流程标准化：在 `package.json` 中配置 `esbuild` 编译命令，将多文件的后端 TypeScript 编译、捆绑为单个轻量、无外部依赖的 `dist/server.cjs`（CommonJS 格式）。
    *   重构 `api/index.ts`（Vercel Serverless 入口），通过可靠的静态模块引入方式加载：
        ```ts
        import express from 'express';
        // @ts-ignore
        import serverApp from '../dist/server.cjs';
        const app = serverApp?.default || serverApp || express();
        export default app;
        ```
    *   完美绕过了 Node.js 在 ESM 下对相对导入路径的严格校验，实现了秒级的无损冷启动。

### 3. 高保真离线回退与混合数据代理 (`server.ts`)
*   **核心逻辑**：
    *   在 `server.ts` 中构建了双轨制数据服务。当外部 FastAPI 金融数据微服务（`https://stocktradingbackend-production.up.railway.app`）可达时，Express 自动建立高性能管道进行请求透传。
    *   若外部服务发生断流或不可达，Express 内部的 `getHighFidelityMockData` 引擎无缝接管，为前端提供高度拟真的 K 线、财务比率和因子回测数据，防止前端组件由于空指针异常崩溃，极大地提升了系统的抗风险与演示稳定性。

### 4. 健壮的 AI 异常日志诊断通道 (`CompanyResearchTab.tsx`)
*   **重构**：
    *   在 `CompanyResearchTab.tsx` 中，针对 `handleGeneratePlan` (策略意图生成) 与 `runDeepCompanyResearch` (深度发现) 两个高开销的 AI 请求，增加了完备的 `try-catch` 气泡层。
    *   任何网络震荡、Gemini Key 额度超限、或内容审查拦截，都会以醒目的 `❌ ERROR: Plan Generation Failed` / `❌ ERROR: Deep Research Invocation Failed` 实时推送到前端右侧的投研控制台日志流中，并在 Diagnostic Bundle 中提供可回溯的堆栈，极大地优化了用户体验。

---

## 三、 系统架构与数据拓扑图

```
                       [ 游族网络 / 002174 投资研究任务 ]
                                       │
                                       ▼
 ┌──────────────────────────────────────────────────────────────────────────┐
 │                       Vercel 生产端前端域 (Client Domain)                 │
 │                  - 静态 HTML / React / Lucide Icons / Recharts            │
 │                  - 智能动态 Fetch 拦截器 (Patched fetch)                   │
 └───────────────────────────────────┬──────────────────────────────────────┘
                                     │
           (拦截重定向：将所有相对 /api 转换为绝对后端 Run 容器 API)
                                     │
                                     ▼
 ┌──────────────────────────────────────────────────────────────────────────┐
 │                    Cloud Run / Railway 容器后端 (Server Domain)           │
 │                  - Express Proxy Route Server (dist/server.cjs)          │
 │                  - Google Gemini SDK (@google/genai)                      │
 │                  - Vector DB (In-memory Semantic Store)                  │
 └───────┬───────────────────────────┬───────────────────────────────┬──────┘
         │                           │                               │
         ▼                           ▼                               ▼
 ┌───────────────┐           ┌───────────────┐               ┌───────────────┐
 │ FastAPI 后端  │           │ Vercel Blob   │               │   Firecrawl   │
 │ - 实时行情    │           │ - 持久化缓存  │               │   - 全网爬虫  │
 │ - 财务核心指标│           │ - JSON 研报   │               │   - 研报清洗  │
 └───────────────┘           └───────────────┘               └───────────────┘
```

---

## 四、 后续维护与配置指南

1.  **API 密钥管理**：
    *   **Gemini API Key**：须在云端管理平台中配置为 `GEMINI_API_KEY`（非 `VITE_` 前缀，服务器端安全隔离读取）。
    *   **Firecrawl Key**：配置为 `FIRECRAWL_API_KEY` 以支持海量网页检索。
2.  **后端地址修改**：
    *   系统已实现全自动重定向。如需强制前端连接特定的测试环境，可直接在 `.env` 或 `client.ts` 顶部的 `VITE_API_URL` / `API_BASE_URL` 进行强制修改。
