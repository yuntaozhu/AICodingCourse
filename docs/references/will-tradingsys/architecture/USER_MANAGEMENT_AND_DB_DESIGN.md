# QuantGen 用户管理与数据库设计方案暨开发提示词指南

## 核心设计哲学：【策略分配者】交易新范式 (The Strategy Allocator Paradigm)

在传统量化交易中，优势往往属于“拥有并死守某几个固定策略”的团队。然而，随着市场复杂性的演变，我们将见证交易优势的终极迁移：

> **核心优势将从 “拥有固定的策略”，彻底迁移至 “更快地生成、验证、并部署契合当前市场 Regime (状态) 的适配策略的能力”。**

在这个闭环中，角色的职责发生了根本性颠覆：
*   **人（Human）**：不再充当枯燥的代码执行者（Operator），而是晋升为**策略分配者（Strategy Allocator）**，负责顶层意图的决策与资金路由的分配。
*   **AI**：负责作为高能**策略编译器（Strategy Compiler）**，将人类的主观投资假设（Hypotheses & Intents）秒级转换为严密的量化代码与风控蓝图。
*   **智能体（Agent）**：负责全自动监控与风控，把已部署的自适应策略无缝**执行为真实的账户仓位与信号**。
*   **市场（Market）**：作为终极裁决者，通过**真实的盈亏反馈（PnL Feedbacks）**筛选出当下幸存的最优策略组合，反哺策略池进行迭代。

这个价值百万的飞轮模型即是：
$$\text{Intent (意图)} \longrightarrow \text{Code (代码)} \longrightarrow \text{Backtest (回测)} \longrightarrow \text{Agent (智能体)} \longrightarrow \text{Execution (执行)} \longrightarrow \text{PnL (盈亏反馈)} \longrightarrow \text{Iteration (自我迭代)}$$

本指南旨在规划支持这一伟大飞轮的底层用户管理系统、多端数据集成 Schema 与自适应路由机制，并输出开发提示词。

---

## 一、 系统架构与部署方案

后端及数据库的设计必须满足**高频信号吞吐、轻量级 RAG 查询、多端连通（FastAPI 算力端 + Node.js 服务端）**的诉求。

### 1. 网络拓扑与多端直连架构
*   **前端及用户 API**：部署于 **Vercel**（React/Vite 驱动前端，Vercel Serverless/Node.js 处理轻量级鉴权与配置路由）。
*   **高能算法与 HMM 感知服务**：部署于 **Railway**（Python / FastAPI 驱动，负责隐马尔可夫模型 HMM 训练、多因子降维、以及高频信号回测）。
*   **集中数据中心**：推荐 **Supabase PostgreSQL**（或 Neon Postgres）。
    *   **Vercel** 与 **Railway** 两端通过标准的 SSL 安全链直连同一个 Supabase DB，消除跨服务同步延迟。
    *   利用 PostgreSQL 内置的 **RLS（Row-Level Security，行级安全安全策略）**，从物理上完全隔离不同投资者的自选股票池、未公开策略、资产分配比例和成交记录。

```
                    ┌──────────────────────────────────────┐
                    │       Vercel Frontend & Server       │
                    │      (User Management, Allocator UI) │
                    └──────────────────┬───────────────────┘
                                       │
                                       │ (HTTPS / WebSockets)
                                       ▼
 ┌──────────────────────┐  SSL Connect  ┌──────────────────────┐  SSL Connect  ┌──────────────────────┐
 │Railway Python Service├──────────────>│     Supabase DB      │<──────────────┤Vercel Backend API    │
 │ (HMM, Factor Engine) │               │     (PostgreSQL)     │               │ (Node.js Serverless) │
 └──────────────────────┘               └──────────────────────┘               └──────────────────────┘
```

---

## 二、 数据库 Schema 核心设计 (对齐 Alpha 循环链路)

本设计完全贴合现有 `/types.ts` 定义以及业务链路：**研究实体过滤 ➜ 录入自选股票池 ➜ 因子精选 ➜ 课题策略提纯 ➜ 策略池标签化 ➜ HMM市场感知状态自适应 ➜ 资金动态路由与分配 ➜ 实盘/模拟信号打点监控**。

```sql
-- 开启 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. 用户账户安全表 (Users)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. 个人专属自选股票池表 (Stock Pool)
-- 支持用户分别通过“上市公司研究（基本面）”与“行业/市场分析（资金/估值）”多路径将个股沉淀进该池
CREATE TABLE stock_pool (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    ticker VARCHAR(20) NOT NULL,
    company_name VARCHAR(100) NOT NULL,
    industry VARCHAR(100),
    research_source VARCHAR(50) DEFAULT 'fundamental', -- 'fundamental' (上市公司研究) | 'market_analysis' (市场分析)
    custom_notes TEXT, -- 用户的核心研究心得与主观逻辑
    added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_stock UNIQUE (user_id, ticker)
);

-- 3. 系统多因子库 (System Factor Library)
-- 用于对自选股进行二次定量筛选，提供可配对的 Alpha 因子
CREATE TABLE factor_library (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    factor_code VARCHAR(50) UNIQUE NOT NULL, -- 如 'Volatility_Squeeze_20'
    factor_name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'Momentum' | 'Valuation' | 'Volatility' | 'Capital_Flow'
    formula_description TEXT,
    is_custom BOOLEAN DEFAULT FALSE,
    creator_id UUID REFERENCES users(id) ON DELETE SET NULL
);

-- 4. 个人股票池因子关联表 (Stock Factor Association)
-- 连通 [股票池] 与 [因子库]，用户可以管理和给每支股票关联首选的选股/排雷因子
CREATE TABLE stock_factor_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    stock_pool_id UUID REFERENCES stock_pool(id) ON DELETE CASCADE,
    factor_id UUID REFERENCES factor_library(id) ON DELETE CASCADE,
    weight DECIMAL(3,2) DEFAULT 1.00, -- 因子权重优先级
    CONSTRAINT unique_stock_factor UNIQUE (stock_pool_id, factor_id)
);

-- 5. 专属策略池表 (Strategy Pool)
-- 通过“课题研究 (Specs)”提纯并编译的量化策略代码，支持完整的元数据快照
CREATE TABLE strategy_pool (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    strategy_name VARCHAR(150) NOT NULL,
    
    -- 对应 ResearchHistoryItem 与 ManualTradingReport 的编译输出
    requirements_doc TEXT,         -- 自动生成的策略大纲 (Markdown 格式，含止盈/止损边界段落)
    requirements_json JSONB,       -- 结构化的参数元数据 (出入场点位、分仓比率等)
    code_python TEXT,              -- 编译好的 Python (Pandas/Backtrader) 回测代码
    code_mql5 TEXT,                -- 编译好的 MQL5 EA (MT5) 运行代码
    chat_history_snapshot JSONB,   -- 课题研究交互问答痕迹备份
    vector_database_snapshot JSONB,-- 该策略专属 RAG 知识点快照
    
    -- 策略标签（标签化管理，用于与大盘 Regime 自适应匹配）
    tags VARCHAR(50)[] DEFAULT '{}', -- 如 ['#GridArbitrage', '#MeanReversion', '#TrendFollowing']
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. HMM 市场感知状态表 (HMM Market Sensing)
-- 用于大盘宏观状态的自适应分析，由 Python 算力端实时更新
CREATE TABLE hmm_market_regime (
    id INT PRIMARY KEY, -- 1, 2, 3...
    regime_name VARCHAR(50) NOT NULL, -- 'Sideways' (平稳震荡) | 'Rally' (突破拉升) | 'Sell-off' (单边暴跌)
    matched_strategy_tags VARCHAR(50)[] DEFAULT '{}', -- 当前状态最契合的策略标签数组，如 ['#GridArbitrage']
    current_regime_probability DECIMAL(5,4) DEFAULT 0.0000, -- 当前状态置信度
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. 动态路由与资金分配表 (Dynamic Routing & Capital Allocation)
-- 连通「股票」与「策略」，实现人作为“Strategy Allocator”的资金路由分配
CREATE TABLE capital_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    stock_pool_id UUID REFERENCES stock_pool(id) ON DELETE CASCADE,
    strategy_id UUID REFERENCES strategy_pool(id) ON DELETE CASCADE,
    allocated_ratio DECIMAL(5,2) NOT NULL DEFAULT 0.00, -- 分配该股票与策略组合的资金百分比 (%), 如 35.50
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_stock_strategy_allocation UNIQUE (user_id, stock_pool_id, strategy_id)
);

-- 8. 信号落账与交易流水表 (Trading Signals Archive)
-- 记录 Agent 的自动化运行成果，反哺 PnL 数据，以便用户迭代策略
CREATE TABLE trading_signals_archive (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    allocation_id UUID REFERENCES capital_allocations(id) ON DELETE SET NULL, -- 属于哪个资金路由分配实体
    ticker VARCHAR(20) NOT NULL,
    signal_type VARCHAR(20) NOT NULL, -- 'BUY_BATCH' | 'SELL_PEAK' | 'SHUTDOWN_STOP'
    execution_price DECIMAL(12,4) NOT NULL,
    execution_shares INT NOT NULL DEFAULT 100,
    profit_and_loss DECIMAL(15,4) DEFAULT 0.0000, -- 平仓结算产生的 PnL% 与绝对额
    notes TEXT, -- 交易落账心得/风控备注 (供自我迭代参考)
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## 三、 用户业务闭环与模块流转方案

系统的功能逻辑层层递进，构建一个**数据和策略相互反哺**的闭环。

```
[ 市场分析 / 上市公司研究 ] ────> 因子过滤与穿透 ───> 录入个人自选 [ 股票池 ]
                                                            │
[ 课题研究探讨 / 报告综合 ] ────> 提纯出入场规则 ───> 编译标签化 [ 策略池 ]
                                                            │
                                                            ▼
[ HMM 宏观市场感知 ] ───> 提取行情 Regime 状态 ─> 自适应筛选最佳策略
                                                            │
                                                            ▼
[ 动态资金路由分配 ] ───> 分配特定股票特定策略的资金占比 (Capital Ratio)
                                                            │
                                                            ▼
[ 信号监控/闪电下单 ] ───> 实时拦截并推送 (Global Toast & Price Markers)
```

1.  **多维度公司/市场研判（研究前端）**：
    *   用户利用系统的「深度研究（Research）」模块对任意股票进行两类深入探讨：
        *   **上市公司研究**（基本面、研发占比、核心供应链壁垒、竞争格局）。
        *   **市场/行业分析**（资金情绪、大单异动、多因子分位数）。
    *   研究完毕后，用户可一键将该股票收纳至**「我的股票池 (My Stock Pool)」**。
2.  **股票池与因子精选（Stock Pool Management）**：
    *   进入股票池管理界面，用户可为入池股票配置量化因子（如“多头动量突破”或“低市盈率安全边际”）。
    *   结合系统的「因子库 (Factor Library)」实现个股筛选与动态打分。
3.  **课题研究与策略标签化归档（Strategy Compiling）**：
    *   在「策略回测/Specs」下，用户基于多轮探讨（Socratic Chat）和学术论文，利用 AI 编译器一键合成为高纯度的程序化策略代码（Python/MQL5）。
    *   保存时，策略进入**「策略池 (Strategy Pool)」**，并要求用户指定策略标签（Tags，如 `#网格套利`、`#动量趋势`），作为后期 HMM 自动化推荐过滤的依据。
4.  **HMM 宏观自适应匹配（Regime Selection）**：
    *   由 Railway Python 端实时分析市场，自动产生当下的 HMM Regime（震荡、趋势、单边暴跌）。
    *   系统读取状态，并在策略池中筛选标签，高亮推荐此时的“主打策略”。
5.  **资金路由与策略分配（Capital Allocation）**：
    *   这是人类扮演 **Strategy Allocator** 的主战场：
    *   用户拉起「动态资金分配路由」面板，配置任意入池股票与其配对策略，设定本笔投资的资金权重比例。
6.  **Agent 执行、信号打点与 PnL 归纳反馈（Feedback Loop）**：
    *   行情监控系统实时拦截当前动态路由对的成交变化：
    *   触发出入场时向全局推送高保真 **Global Toast**，自动完成一笔落账流水并记入 `trading_signals_archive`。
    *   历史成交点实时在 **Recharts** 股价趋势图线上精准打点（Scatter Markers），提供清晰的 PnL 反馈。
    *   基于盈亏分析，用户可对效果不佳的策略一键拉起“AI 修复编译器”，进行代码漏洞修补与迭代（Iteration），进入下一个循环。

---

## 四、 阶段性开发提示词 (Development Prompts)

您可以直接将以下三个阶段的开发提示词输入下游 AI 编程模型中，分步推进完整系统的交付。

### 阶段 1 提示词：多路径自选股票池、因子精选与多租户隔离 (DB + Stock Pool)
```markdown
System Prompt / Agent Goal:
请为 QuantGen 平台开发用户登录/注册系统，以及高度契合“股票研究”与“因子关联”的「我的股票池」多维度管理模块：

1. 数据库定义（采用 PostgreSQL/Drizzle 或直接接入 Supabase JS SDK）：
   - 实现 `users` 表，管理基本账户授权，实现用户登录 Session 的本地维持。
   - 实现 `stock_pool` 自选股票池表，要求保存：
     - `ticker`, `company_name`, `industry`；
     - `research_source`: 区分该股来源于 'fundamental' (上市公司研究) 还是 'market_analysis' (市场分析)；
     - `custom_notes`: 用户的核心研究批注。
   - 实现 `factor_library` 标准量化因子库表（系统初始内置 5 个基础因子：波动挤压、基本面高增长、阿尔法动量突破等）。
   - 实现 `stock_factor_settings` 关联表，记录某自选股绑定的因子偏好与权重。

2. 业务功能开发：
   - 顶部导航增加「注册/登录」模态框。用户登录前，核心的研究及策略交互处于只读限制状态，保护核心资产。
   - 在「Research」板块的研报生成结果下方，增加一个「一键归档至我的股票池」高亮动作按钮。点击后弹出抽屉：
     - 允许用户选择其研究路径来源（上市公司研究/市场分析）。
     - 支持勾选当前标的更关注的量化选股因子（从系统因子库动态拉取）。
     - 输入备忘结论后保存至数据库，并提供反馈通知。
   - 新增一个「我的股票池」管理控制面板：支持列表展示、股票备注修改、以及通过因子标签（例如筛选“只看高增长因子股票”）进行动态穿透与过滤。

3. 安全要求：
   - 所有数据库 CURD 必须强制执行当前登录用户的 `user_id` 过滤，确保完美的行级安全性。
```

### 阶段 2 提示词：专属策略池、多标签自愈编译器与 HMM 状态感知映射 (Strategy Pool & HMM)
```markdown
System Prompt / Agent Goal:
请开发专属策略池的多标签归档系统、自愈代码编辑器、以及「HMM 大盘宏观市场感知雷达」模块：

1. 业务逻辑与存储开发：
   - 建立 `strategy_pool` 策略池接口。当用户在「Backtest」板块中生成完成 Requirements 策略需求大纲和 Python/MQL5 策略代码后，点击「保存策略」，将策略代码、Markdown需求大纲、投资假说、出入场蓝图（对应 `ManualTradingReport` 结构）一并保存。
   - **策略标签化（Tagging）**：在保存时，用户必须为该策略指定 1-3 个标签（如：'#GridArbitrage' 网格套利, '#TrendFollowing' 趋势跟踪, '#MeanReversion' 均值回归, '#Breakout' 突破拉升）。
   - **HMM 大盘宏观市场感知雷达**：
     - 在「交易信号」或「回测」页面，增加一个「HMM 宏观感知雷达」仪表盘组件。
     - 模拟/读取宏观大盘当前通过 Python HMM 隐马尔可夫模型演算出的三种经典 Regime（平稳震荡、突破拉升、单边暴跌）及置信概率。
     - 开发联动匹配逻辑：一旦市场状态被识别，系统自动高亮推荐策略池中标签相匹配的策略（如震荡状态自动推荐带有 `#GridArbitrage` 的自研策略）。

2. AI 策略自愈编辑器：
   - 为策略代码添加简单的「AI 自动排错调试控制台」，捕获编译报错，并提供「AI 一键修补自愈」功能。

3. 代码规范：
   - 采用标准 TypeScript 开发，API 响应接口规范，界面配合 Lucide 图标和亮丽的暗色调微效动，彰显科技品质。
```

### 阶段 3 提示词：【策略分配者】动态路由分配中心与实盘信号打点闭环 (Routing & Signaling Loop)
```markdown
System Prompt / Agent Goal:
请开发 QuantGen 系统的灵魂功能——“动态路由与资金分配(Capital Allocation)”控制中心，及高保真交易信号监控与 Recharts 打点闭环：

1. 动态分配中心 (Allocator Control Board)：
   - 新增一个「资金路由分配」工作区。左侧列出用户「我的股票池」中沉淀的入池个股，右侧列出其「策略池」中标签化通过的量化策略。
   - **建立动态路由配对**：支持用户选择特定股票与特定策略进行配对绑定（例如【工业富联 601138】搭配【自研震荡网格策略】）。
   - **资金比例分拨（Ratio）**：为每个路由绑定实体分配本笔投资的可用资金比例（0-100% 动态滑杆），系统要拦截并校验，确保同一用户激活的动态路由总分配比率不超过 100%。

2. 交易信号与 Recharts 曲线深度打点：
   - 实时行情发生器需根据此动态路由配置对，运行指标轮询。
   - 当在行情波动、大单异动中触发了该路由所绑定策略的出入场阈值线（如跌破吸筹线下轨）时：
     - 立即通过系统全局 `onTriggerAlert`，在页面右上角飘出高置信度 **Global Toast** 警告，引导用户跨标签一键穿梭。
     - 自动向 `trading_signals_archive` 写入一笔买/卖/止损成交流水记录，实时计算 PnL（盈亏收益）。
     - **Recharts 打点**：将该笔交易发生的时间点、价格以高对比度的散点（Scatter/Dot Markers，红买绿卖）直接重叠渲染在「交易信号」页面的价格趋势折线图上。用户悬浮鼠标可查看“策略名-交易方向-成交价-当前PnL”。

3. 安全性与健壮性：
   - 数据操作确保 ACID 事务性，避免因为网络抖动造成资金分配比率异常。
```

---
*QuantGen 智能技术开发规范 - 2026-07-07*
