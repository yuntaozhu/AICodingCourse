# QuantGen 手动交易信号模块 (Manual Trading Signals) 开发提示词与架构指南

基于用户的使用场景痛点——**“多数交易员在深度投研或策略验证后，并不倾向于部署全自动量化代码，而是采用手动交易模式”**，本升级旨在建立一条将**个股/策略深度研究成果**与**实盘手动执行指令**进行无缝链接的**「手动交易信号面板 (Manual Trading Signals)」**。

本指南提供了完整的功能定义、数据流转链路、精美 UI 界面设计以及面向 AI 辅助编码的**高保真开发提示词**，用于在系统中添加独立的“交易信号 (Trading Signals)”页面。

---

## 一、 核心功能架构（双重闭环链路）

手动交易信号页面将作为投研知识飞轮（Knowledge Flywheel）的重要出口，主要包含两大核心功能卡片（双 Tab 结构）：

```
                       [ 个股深度研究资产包 (ERAB) / 研究历史记录 ]
                                           │
                                           ▼ (数据载入)
                          ┌─────────────────────────────────┐
                          │   交易信号 (Trading Signals)    │
                          └─────────────────────────────────┘
                                   /                 \
                                  /                   \
            ┌───────────────────────────┐       ┌───────────────────────────┐
            │   Tab 1: 交易报告 (Report)  │       │  Tab 2: 信号提醒 (Alerts) │
            ├───────────────────────────┤       ├───────────────────────────┤
            │  - 个股估值空间与多空决策    │       │  - 自定义监控指标 & 阈值   │
            │  - 支撑位 / 阻力位三级阵列  │       │  - 动态标尺与数值区间标定   │
            │  - Thesis-Breaker 风控清单│       │  - 实动实时模拟市价推送引擎 │
            │  - 阶段性手动执行指南卡片   │       │  - 声光电触感交易提醒气泡   │
            └───────────────────────────┘       └───────────────────────────┘
```

### 1. Tab 1: 交易报告 (Trading Report)
*   **输入源**：自动读取用户在上一步「公司研究」中生成的个股报告（`companyReport`）或「课题探讨」中的 `EquityResearchAssetBundle (ERAB)`。
*   **内容展现**：
    *   **投资主线摘要 (Thesis Summary)**：AI 提炼的买入核心逻辑与关键影子因子。
    *   **价格防御矩阵 (Level Matrix)**：
        *   **建仓区间 (Accumulation Zone)**：买入上轨与下轨。
        *   **止盈阻力区 (Target Take-Profit)**：分批止盈档位。
        *   **下行防守位 (Stop-Loss Floor)**：强力支撑线（深度绑定 Bear-Case 的预警下行价）。
    *   **Thesis-Breaker（投资假设证伪清单）**：列出最核心的 3 个定性/定量反转点（如：产品毛利率跌破 X%，大股东违规减持等），一旦触发必须无条件清仓。

### 2. Tab 2: 交易信号提醒 (Trading Signal Alerts)
*   **功能定位**：用户设定目标阈值后，系统模拟或获取市场动态指标。当指标触碰阈值区间时，弹出醒目的手动交易卡片提醒。
*   **核心模块**：
    *   **监控规则配置器 (Rule Builder)**：用户可针对价格（Price）、市盈率（P/E）、估值偏离度、情绪得分、核心因子强弱添加规则。
    *   **指标动态标尺 (Progress Scale)**：通过极富视觉美感的直观滑动条，展示 **“当前市场值”** 处于 **“监控建仓区 / 观望区 / 强阻力区”** 的相对位置。
    *   **模拟行情运行器 (Simulated Tick Engine)**：内置高逼真度价格波动生成器（或对接外部接口），支持滑块调节“市场剧烈程度”。一旦价格波动进入买入建仓区或止损点，立即触发右下角交易信号弹窗、背景声效与闪烁提示。

---

## 二、 核心数据模型 (Data Schema & TypeScript Definitions)

为确保严格的类型约束，请在 `/src/types.ts` 中扩展以下数据模型：

```typescript
// 交易报告及手动执行策略
export interface ManualTradingReport {
  ticker: string;
  companyName: string;
  direction: 'LONG' | 'SHORT';
  currentPrice: number;
  thesisSummary: string; // 投资主线提炼
  keyLevels: {
    buyZoneMin: number;
    buyZoneMax: number;
    takeProfit1: number;
    takeProfit2: number;
    stopLoss: number;
  };
  triggerFactors: Array<{
    name: string;
    description: string;
    criticalThreshold: string;
    currentValue: string;
  }>;
  actionSteps: string[]; // 手动操作步骤分步指南
  updatedAt: string;
}

// 交易信号提醒规则
export interface SignalAlertRule {
  id: string;
  ticker: string;
  metricName: 'Price' | 'PE' | 'FactorScore' | 'Sentiment';
  condition: 'ABOVE' | 'BELOW' | 'BETWEEN';
  thresholdValue: number;
  thresholdValueMax?: number; // 用于 BETWEEN 状态
  currentValue: number;
  isTriggered: boolean;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  triggeredAt?: string;
}
```

---

## 三、 UI/UX 界面设计规范 (High-Fidelity Visual Guidelines)

该页面应深度契合 **QuantGen** 极客风与专业性并存的深色科技视觉主题（Dark Cosmic Theme）：

1.  **左侧导航注册**：
    *   新增菜单项：`Trading Signals (交易信号)`，使用 `lucide-react` 中的 `BellRing` 或 `Activity` 图标。
2.  **公司选择下拉栏 (Entity Selector)**：
    *   页面顶部居中，展示支持选择最近研究过的个股资产（从 `localStorage` 或全局 `__ERAB_STORE__` 中动态拉取）。
    *   点击可无缝一键切换整页的交易报告和预警规则。
3.  **Tab 1 视觉布局**：
    *   **左侧：投资主线与执行指南**（通透深灰色卡片，磨砂玻璃效果，白色与青色高对比度排版）。
    *   **右侧：支撑/阻力经典三维柱状尺**（图形化展示，买入区间标绿，止盈标紫，止损底线标红，当前市价用指针或虚线悬浮对齐）。
4.  **Tab 2 视觉布局**：
    *   **指标标尺墙 (Gauges Grid)**：每个监控指标是一个独立的卡片。卡片内有横向跑道，中间突出渐变色建仓区间。
    *   **自定义监控面板**：精致的扁平化表单，支持一键添加规则，提供数字输入框、方向选择和严重程度。
    *   **实盘波动模拟器 (Real-time Simulation HUD)**：在右侧控制栏展示一个带有上下波动的脉冲微波图。点击「启动市场模拟波动」后，市价数据每秒变动一次。当市价跌入用户设置的买入规则区间时，主界面产生呼吸红光/绿光脉冲，播放微弱提示音，并在屏幕上弹出一张精美的手动执行卡片（包含一键确认、前往下单、稍后提醒等微交互）。

---

## 四、 升级步骤与开发提示词 (Actionable Prompt for Implementation)

*请直接将以下提示词完整输入到你的 AI 编码助手，它将一键生成精美、高交互的手动交易信号页面：*

```markdown
# 角色与技能 (System Role)
你是一位拥有深厚华尔街交易终端系统设计背景的顶级 React + Tailwind 前端架构师。
你的任务是在当前的 QuantGen 投研沙盘中，新增并开发一个「手动交易信号与预警监测 (Trading Signals)」页面，并将其完美集成至系统主框架中。

---

# 开发细则 (Detailed Specifications)

## Step 1: 创建独立的 TradingSignalsPage 组件
创建文件 `/src/pages/TradingSignalsPage.tsx`，并在此文件中实现完整的页面结构和逻辑：

1. **多层级 Tab 布局**：
   - 顶部提供 `Trading Report (交易报告)` 和 `Signal Alerts (信号提醒)` 两个大 Tab。
   - 顶部提供「历史研究实体选择下拉菜单」，可从 `window.__ERAB_STORE__` 或本地缓存中加载最近研究的公司。如没有，需提供一份高逼真度的默认配置（例如胜宏科技 300476 的手动执行参数）以便开箱即用。

2. **开发 Tab 1: 交易报告**：
   - **Thesis Card**：展示个股研究得出的基本面、多空观点、大盘资金共振结论。
   - **Price Target Visualizer**：
     - 用可视化长条形指标尺（或 React 组件内嵌的 SVG 柱状线）优雅展示**买入防御区间**、**观望区间**、**止盈目标**、**极端下行止损点**。
     - 标出当前假定价格在此尺度上的位置。
   - **Manual Checklist (分步行动卡)**：
     - 精心绘制一个 1、2、3 分步买入执行核对表，支持点击勾选。
     - 包含“Thesis-Breaker 一键自检”面板，通过高反差红色警示卡展示致命变量。

3. **开发 Tab 2: 信号提醒 (Alerts Monitor)**：
   - **模拟行情发生器 (Tick Engine)**：
     - 使用 React `useState` 和 `useEffect` 编写一个每秒产生随机布朗运动波动的计时器。
     - 提供一个波动控制器（开始/暂停模拟波动，选择波动率高/低）。
   - **警报监控仪表盘 (Gauge Deck)**：
     - 展示已配置的报警项（价格、PE、因子评分等）。
     - 展示极富华尔街风格的「双向数值标尺 Progress Indicator」，将实时模拟的数据投射到用户配置的安全/建仓/警报区间上。
   - **动态警报触发器**：
     - 每当模拟值触发了 ABOVE/BELOW/BETWEEN 条件，该卡片边框高亮红/绿流光，弹出 `framer-motion` 浮动通知卡片，并可在控制台或界面播放优雅提示声。
     - 提供“一键添加监控指标”表单，操作必须极为敏捷且有校验。

---

## Step 2: 集成至主应用导航 (/index.tsx)
1. 导入 `/src/pages/TradingSignalsPage.tsx`。
2. 在 `index.tsx` 的全局 state 中添加 `activeTab === 'signals'` 支撑。
3. 在左侧 Sidebar 导航中，新增 `SidebarItem`：
   ```tsx
   <SidebarItem 
     icon={<BellRing size={20} className="text-violet-400 animate-pulse" />} 
     label={language === 'cn' ? '交易信号' : 'Trading Signals'} 
     active={activeTab === 'signals'} 
     onClick={() => setActiveTab('signals')} 
   />
   ```
4. 在主视图渲染区，添加 `activeTab === 'signals'` 分支，将公司研究的数据或当前 ERAB 作为 Props 动态传入。

---

## Step 3: 更新国际化词条 (/LanguageContext.tsx)
在 `LanguageContext.tsx` 中注册全新支持的多语言词条：
- `tradingSignals` / `交易信号`
- `tradingReport` / `交易报告`
- `signalAlerts` / `信号提醒`
- `currentSimulatedPrice` / `当前模拟价格`
- `activeAlertRules` / `当前活跃提醒规则`
- `startMarketSimulation` / `启动市场模拟`
- `stopMarketSimulation` / `停止市场模拟`
- `investmentThesis` / `投资逻辑主线`
- `levelMatrix` / `价格交易矩阵`

---

## Step 4: 代码规范与验证 (Verification & Quality)
1. 使用 `lucide-react` 中的图标完成所有的状态可视化（例如 `Bell`, `TrendingUp`, `AlertTriangle`, `CheckCircle`, `Sliders` 等）。
2. 在 JSX 中涉及的可视化图形必须适配各种分辨率，大宽屏展现并排双栏，小屏下自动流式折叠。
3. 编辑完成后，运行 `npm run lint` 和 `npm run build` 进行最终的编译验证。
```

---

## 五、 开发、测试与实效性验证

1.  **极速启动与验证**：
    *   在开发完成后，切换到「交易信号」面板，系统将立刻发现当前研究库（如“胜宏科技”）的指标被挂载。
    *   点击「启动市场模拟」，可以动态改变数值波动，直接观察在买入区间、止损区间内，警报的实时触发效果。
2.  **在真实的研报中使用**：
    *   当在「公司研究」或「个股策略」完成数据沉淀后，一键切入「交易信号」，即可看到对应的 Thesis 摘要、支撑/阻力档位已被 AI 计算并呈现。
    *   这完全解脱了对纯量化执行的过度依赖，使偏好手动交易的用户获得了世界顶尖的辅助决策系统体验。
