# AlphaInvest (QuantGen) 公司研究模块 2.0 「Deep Research 与多模块知识飞轮」升级开发提示词与架构指南

基于我们当前的五阶段智能投研框架（`COMPANY_RESEARCH_WORKFLOW.md`）以及前沿开源学术/商业实践（如 **AI Equity Research Platform** 的核心投研逻辑），我们梳理并提炼出本套**公司研究 (Company Research) 2.0 升级指南与开发提示词**。

本升级不仅集成了 **Gemini Deep Research (多智能体深度检索与推理)** 与 **结构化量化估值对比**，更引入了 **「市场分析 ➔ 公司研究 ➔ 课题探讨 ➔ 交易策略」的全链路闭环投研知识飞轮 (Knowledge Flywheel)**。该方案旨在通过模块间知识的无损沉淀与流动，将原本孤立的文本分析升级为具备“产业深度剖析 + 相对估值对标 + 极端熊市备忘录 + 深度交互推演 ➔ 落地可回测交易策略”的智能一站式量化投研沙盘。

---

## 一、 升级核心设计（四位一体知识飞轮架构）

我们将借鉴参考项目中的三大王牌金融研究支柱，深度融合进现有的五阶段智能投研框架，并建立跨 Tab 的知识联动网络：

```
                                  [ 1. 市场分析 Tab ]
                           (宏观、龙虎、融券、舆情、多空情绪知识)
                                         │
                                         ▼ (知识注入 / Context Injection)
                                  [ 2. 公司研究 Tab ]
                  ├──────────────────────┼──────────────────────┤
                  ▼                      ▼                      ▼
        ┌───────────────────┐  ┌───────────────────┐  ┌───────────────────┐
        │ Company Deep Dive │  │   Peer Valuation  │  │   Bear-Case Memo  │
        │ - 单元经济学分析   │  │ - 相对估值乘数表   │  │ - Pre-Mortem 分析 │
        │ - 护城河分级评价   │  │ - 相对估值散点图   │  │ - Thesis-Breakers │
        └───────────────────┘  └───────────────────┘  └───────────────────┘
                                         │
                                         ▼ (知识沉淀 / Knowledge Base Store)
                                  [ 3. 课题探讨 Tab ]
                        (个股研究资产包挂载、多智能体交互式沙盘)
                                         │
                                         ▼ (策略合成 / Strategy Synthesis)
                                 [ 4. 落地交易策略 ]
                        (可执行策略卡片、回测 Python 编译、风控矩阵)
```

### 1. 市场分析知识注入 (Market to Company)
*   **痛点**：以往的公司个股研究孤立于大盘和行业，缺乏市场共振视角。
*   **升级内容**：
    *   在启动“公司研究”的 AI 检索与规划前，系统自动捕获“市场分析”模块生成的全局知识快照（如：当前板块资金强度、龙虎榜席位动向、两融多空差值、大盘所处估值百分位等）。
    *   将这些实时数据作为外部关联背景上下文，输入至个股 Deep Dive 生成提示词，使个股剖析能深刻融入“市场周期”与“大盘风向”。

### 2. 公司研究知识资产沉淀 (Company to Topic Discussion)
*   **目标**：将公司研究产出的高密度、结构化结论（Deep Dive、Peers 估值、Bear-Case Memo）作为底层专属数据库，供“课题探讨”调用。
*   **升级内容**：
    *   公司研究完成五阶段后，自动生成“个股深度研究资产包 (Equity Research Asset Bundle, ERAB)”JSON 文件，并缓存在内存状态或本地向量化（Vector DB）缓存库中。
    *   在“课题探讨 (Research Tab)”模块中，当用户针对该个股发起讨论时（如：“游族网络的估值是否被高估？”），系统自动识别并载入对应的 ERAB 资产包作为第一优先级 RAG 知识源。AI 的回答将完全基于该资产包中的真实因子、同行数据与下行预警。

### 3. 课题交互推演与交易策略合成 (Discussion to Trade Strategy)
*   **目标**：在课题探讨中深度互动、证伪，最终落地为可实盘或可回测的交易策略。
*   **升级内容**：
    *   **策略演化面板 (Strategy Evolution Panel)**：在课题探讨界面右侧嵌入“交易策略合成器”。
    *   **交易决策合成**：根据交互讨论中沉淀的共识，AI 自动提炼并输出一份严密的「多空双向交易执行策略」，包含：
        *   **基本买入/卖出区间**、**止盈止损线设置**（结合 Bear-Case 测算的下行极限值）。
        *   **核心关联影子因子**（如 ALOWS、IMVSI）及量化判定阈值。
        *   **一键策略代码导出**：自动生成与之匹配的 Python 交易策略代码，直接可加载入量化回测引擎运行。

---

## 二、 后端核心重构架构（服务层与知识管道集成）

在 `server.ts` 及 `services/services.ts` 中，需要扩充知识流转逻辑，通过高鲁棒性的 API 确保多模块联动：

```typescript
// 升级后的跨模块知识流转与策略合成接口定义

interface MarketContextSnapshot {
  marketMoodScore: number;       // 市场整体多空评分 (0-100)
  sectorStrength: string;        // 所属板块最近资金流入强弱
  leverageRatioDelta: number;    // 两融偏离值变动
  longShortSignals: string[];    // 全局量化多空硬指标
}

interface DeepResearchPayload {
  ticker: string;
  name: string;
  peers: string[]; 
  financialData: any; 
  newsAndFilings: string[]; 
  marketSnapshot?: MarketContextSnapshot; // 注入的宏观市场快照
}

// 课题探讨个股知识资产包接口
interface EquityResearchAssetBundle {
  companyName: string;
  ticker: string;
  deepDiveReport: any;   // 商业大底及单元经济学
  valuationComps: any;   // 同行估值对比及 scatter 坐标
  bearCaseMemo: any;     // 极端下行 Pre-Mortem 备忘录
  injectedAt: string;    // 生成时间戳
}

// 最终交易策略资产定义
interface SynthesisTradeStrategy {
  ticker: string;
  direction: "LONG" | "SHORT" | "NEUTRAL";
  entryRange: { min: number; max: number };
  stopLossPrice: number;
  takeProfitPrice: number;
  coreIndicators: Array<{ name: string; threshold: string; triggerAction: string }>;
  riskWarning: string;
  pythonStrategyCode: string; // 一键生成的可直接回测代码
}
```

---

## 三、 升级开发提示词 (Upgrade Developer Prompt)

*请直接复制以下内容并在你的 AI 编码助手中执行，它将指导助手自动完成此模块的渐进式重构：*

```markdown
# 角色与目标 (System Role & Objective)
你是一名精通金融工程、全栈 React + Express 架构，且具备华尔街顶尖买方研究审美的一流高级开发人员。
任务是升级 `/src/components/CompanyResearchTab.tsx`、`/src/components/ResearchTab.tsx` 和 `/services/services.ts`，将现有的个股研究模块，升级为“Deep Research 2.0”与“多Tab知识飞轮闭环系统”。

---

# 开发重构细则 (Implementation Roadmap)

## Step 1: 数据流转定义与接口扩展 (/src/types.ts)
新增并扩展投研、知识、策略数据的 TypeScript 定义，以保证严格的业务与类型约束：
1. `CompanyDeepDive` 扩展：
   - `unitEconomics`：包含 `metrics` 数组（指标名称、当前值、同比变化、解释）。
   - `moatAnalysis`：包含无形资产、转换成本、网络效应的评级（High/Medium/Low/None）及定性论述。
   - `industryCycle`：当前产业生命周期定位。
2. `PeerValuation`：
   - `peers`：包含 symbol、pe、evSales、evEbitda、revenueGrowth 的对标数组。
   - `scatterData`：提供给 recharts 散点图的坐标轴。
3. `BearCaseMemo`：
   - `preMortemScenario`：假定两年后失败、股价腰斩的系统化定性讣告（Pre-Mortem）。
   - `riskTriggers`：由 3-4 个量化 Thesis-Breaker 组成的预警指标数组。
4. `SynthesisTradeStrategy`：
   - 用于在课题探讨 (ResearchTab) 模块最后导出的、包含多空方向、入场区间、止损、止盈及 python 策略代码的完全格式。

## Step 2: 市场分析 ➔ 公司研究 接口链重构 (/server.ts)
1. 升级 `/api/ai/deep-research`。接收 `marketSnapshot` 作为可选参数。
2. 在组装 Prompt 时，显式引导大模型利用这些市场特征：“已知该标的所处大盘环境处于 [市场情绪/资金强度] 下，且两融异动指标表现为 [异动值]。结合个股的基本面，剖析该宏观行情对公司下季度利润表现及市场偏好的非线性映射，避免孤立看基本面。”

## Step 3: 公司研究 ➔ 课题探讨 知识沉淀设计 (/services/services.ts)
1. 建立前端 `ResearchAssetContext` 或在 API 服务层中增加全局状态。
2. 当个股研究的五阶段数据生成完毕后，自动拼装成一个 `EquityResearchAssetBundle (ERAB)` 并沉淀到前端应用状态（如 `window.__ERAB_STORE__` 或专门的 LocalStorage 键）中。
3. 提示：如果当前没有已生成的个股资产包，需默认挂载一个符合逻辑的高保真 Mock 资产包，防止交互无底座知识导致 AI 编造（幻觉）。

## Step 4: 课题探讨 ➔ 交易策略合成 升级 (/src/components/ResearchTab.tsx)
1. 在“课题探讨”中引入知识挂载提示：当用户输入查询时，系统检测该 Ticker 是否在沉淀 of ERAB 库中存在。
2. 若存在，展示“💡 专属研报已挂载到此探讨”指示标。所有后续的交互、研报大纲拆解、多智能体辩论直接以 ERAB 为 RAG 核心。
3. 新增 **“个股探讨成果 ➔ 导出交易策略” 按钮**。
4. 点击后，触发 `/api/ai/synthesize-strategy`，系统结合交互结论和个股估值、下行底线、量化因子数据，一键产出结构化的「多空策略卡片」与「Python 交易策略代码」，并将止损点严格锚定在 Bear-Case Memo 评测的悲观极限下行价。

## Step 5: 前端 UI 与可视化重构
1. **公司研究 Tab**：
   - 增加单元经济、相对估值比对（PE/EV多维对齐表格 + `recharts` 散点图可视化）以及暗红色、充满戒备风控质感的 Bear-Case 板块。
2. **课题探讨 Tab**：
   - 展现当前的课题讨论大纲，右侧悬浮或折叠一个“交易决策看板 (Trading Strategy Synthetic Panel)”，当用户决定结束探讨时，点击生成可执行的多空执行卡片，卡片需包含：
     - 买入/卖出方向。
     - 止盈价格（通常锚定相对估值偏离度均线价格）与止损价格（通常锚定 Bear-Case 的预警下行价格）。
     - 策略逻辑描述与一键 Copy 的完整 Python pandas/numpy 策略代码。
```

---

## 四、 本地运行与验证建议

1.  **静态检查**：
    每次修改跨模块连接逻辑（如 `CompanyResearchTab` 向全局上下文或 `ResearchTab` 发送知识包）时，确保各 React 组件中的类型保持完全一致。运行以下命令检验：
    ```bash
    npm run lint
    ```
2.  **联调多 Tab 验证**：
    - **Step A**：进入「市场分析」，生成一篇包含多空大盘情绪和两融趋势的文章。
    - **Step B**：切换至「公司研究」，输入特定的个股，执行研究，观察诊断日志是否打印出“注入市场快照作为 Deep Research 外部关联上下文”。
    - **Step C**：个股分析完成后，确认全局知识库中缓存了此标的的资产。
    - **Step D**：进入「课题探讨」，针对该个股提问，观察其回答是否包含了 Peer Valuation 和 Bear-Case 指标，点击“策略合成”一键拉取精美多空卡片与回测代码，测试导出。
3.  **UI 响应式适配**：
    由于增加了可视化表格、散点图与策略合成多合一看板，请大量使用 `ResponsiveContainer`、`Grid/Flex` 自适应网格，在小屏下优雅折叠次要数据，在大屏下扩展为具有华尔街交易大厅格调的多视图布局。
