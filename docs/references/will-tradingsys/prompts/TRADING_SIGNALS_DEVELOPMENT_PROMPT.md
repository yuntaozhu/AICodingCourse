# AlphaInvest (QuantGen) 手动交易辅助系统：「交易信号 (Trading Signals)」模块开发提示词与架构指南

基于我们当前的高端量化投研沙盘架构，多阶段智能投研链（Deep Research 2.0、相对估值、课题探讨）最终生成的往往是量化策略和 Python 回测代码。然而在实际投资实践中，**绝大多数专业与零售投资者并不采用全自动量化（API 直连交易），而是使用手动交易（Discretionary/Manual Trading）模式**，依靠主观或半主观判断并人工下单。

为了打通“AI/量化投研 ➔ 手动下单执行”的最后一公里，我们规划在投研主路径上新增一个核心模块——**「交易信号 (Trading Signals)」页面**。该模块不仅是静态的 UI 卡片，更是与前序**多源研究（市场分析、公司研究、课题探讨、大纲/需求文档）**中不断累积的知识库、RAG 向量嵌入（Vector Embeddings）深度联动的智能数据枢纽，并支持调用外部生产级交易分析服务器 `https://stocktradingbackend-production.up.railway.app` 的 API 接口。

---

## 一、 前序投研环节的「功能觉醒与对接准备」 (Upstream Bootstrapping)

要启动高精度、高实操性的交易信号，前序研究环节必须进行“功能觉醒”，以主动为交易信号模块输出结构化底层数据。

### 1. 课题探讨 (QA/Topic Discussion) 的启发式转化
- 在「课题探讨」对话中，AI 代理在回答用户的深度量化查询时，必须主动识别具有交易指导意义的论断（如“XX 阻力位”、“XX 黄金吸筹区”、“毛利率安全底线”）。
- 对话引擎应在后台动态提取这些指标，并向 RAG 知识库中沉淀高价值的“手动执行参数元组（Parameter Tuple）”。

### 2. 课题大纲与需求文档 (Specs/Outline) 的指标标准化
- 在生成「策略大纲」或「需求文档」时，除了常规的功能描述，必须增设 **"Discretionary Alert Specifications" (主观交易预警指标规范)** 章节。
- 该章节以 JSON 格式或标准化 Markdown 标记，显式定义：
  - **建议建仓区间（Entry Zones）**
  - **止损临界值（Stop Loss Limits）**
  - **交易跟踪催化剂（Trigger Catalysts）**
  - **知识链条与文献来源（Knowledge Source RAG Mapping）**
- 这些标准化字段将在大纲保存/更新时，自动同步至当前工作区状态（`workspaceState`），作为激活「交易信号」页面的“第一推动力”。

### 3. 多源数据、知识库与向量嵌入（RAG & Vector DB）的流动
- 系统在「市场分析」、「公司研究」中累积的 PDF 论文、合成报告、因子扫描和研报文本，已通过 RAG 被切割并存入 `vectorDatabase`（具有 `text`, `source`, `embedding` 等属性）。
- 「交易信号」页面将完整继承这一向量数据库，在交易员点击某个信号或指标时，允许其一键点击“追溯研究源头”，系统将通过本地向量余弦相似度（Cosine Similarity）匹配，秒级召回支撑该交易信号的最相关的原始学术论文段落或公司研报分析。

---

## 二、 核心功能需求深度分析 (Functional Deep-Dive)

「交易信号」模块将无缝衔接之前的个股深度研究资产包（ERAB）和探讨共识，转换为专为主观手动交易者设计的“人机协同执行面板”。整个页面包含两大核心 Tab：

### Tab 1：交易报告 (Trading Report / Manual Guide)
- **投资核心逻辑 (Investment Thesis)**：基于之前的 Deep Dive 和多智能体课题讨论，AI 自动从已累积的 RAG 知识库中检索并提炼成 3-4 条极简的手动买入/卖出理由。
- **手动执行蓝图 (Execution Blueprint)**：
  - **建议建仓区间 (Entry Zone)**：由大纲需求文档中提取的动态价格带，如 “24.20 - 25.00 元，建议分批分仓买入”。
  - **终极止盈靶点 (Take Profit Target)**：如 “29.80 元（对应 PE 历史 75 分位估值回归）”。
  - **硬性断尾止损线 (Stop Loss Boundary)**：如 “22.50 元（由 Bear-Case Pre-Mortem 极端行情压力测试计算所得，跌破即意味着核心投资逻辑证伪，必须手动清仓）”。
- **下行防御与触发催化剂跟踪 (Catalyst Checklist)**：列出需要交易员人工盯盘、跟踪的核心事件，每一条事件均可高亮关联到原始的 RAG 知识源（例如：“催化剂1 [大客户订单流失] 关联自：[中国A股研究报告 - 胜宏科技]”）。

### Tab 2：信号提醒 (Signal Alerts / Dynamic Monitor)
- **多维动态数据监控器 (Dynamic Parameter Monitor)**：
  - 动态展示当前最新市价 (Live Price)、滚动PE (TTM)、核心量化因子、下行风险暴露值。
- **生产级 API 接口集成 (Real-world API Connectivity)**：
  - 除了高可信度的前端行情模拟游走（作为备用平稳、暴涨、单边暴跌测试），系统应支持**直连或通过 Express 后端代理**调用远端交易分析服务器提供的 API 接口：
    `https://stocktradingbackend-production.up.railway.app`
  - 通过向该接口发起请求，实时获取真实的 A 股或加密货币标的报价、两融多空偏离因子（IMVSI）、AI 情绪动量因子（ASM）等核心监控参数。
- **自定义预警规则 (Threshold Trigger Rules)**：
  - 允许交易员微调买入、止损和催化剂预警的价格或参数阈值。
- **声光/弹窗预警机制 (Alert Dispatcher)**：
  - 当数据触及设定范围时，前端发出醒目的**声光/呼吸闪烁特效**，并弹出提示卡片：“⚠️ 监控预警：胜宏科技 当前价格已跌至 24.35元，进入黄金建仓区（24.20-25.00），建议手动买入 2 层仓！”。
- **模拟手动下单记录簿 (Discretionary Execution Log)**：
  - 允许交易员记录手动下单执行价格、执行数量和心得，形成“研、监、做”的数据闭环。

---

## 三、 升级架构设计与类型定义 (Data Schema & Type System)

为了在 `/src/types.ts` 和前端组件间建立严密的数据契约，我们新增并设计了以下数据接口。

```typescript
// /src/types.ts 扩充内容定义

export interface ManualExecutionBlueprint {
  entryMin: number;
  entryMax: number;
  takeProfit: number;
  stopLoss: number;
  positionSizing: string; // 仓位管理建议，如 "首笔建仓 20%，每次回调买入 10%"
}

export interface CatalystItem {
  id: string;
  name: string;        // 催化剂/指标名称
  type: 'positive' | 'negative';
  triggerValue: string; // 监控触发水平
  currentValue: string; // 当前最新水平
  status: 'watching' | 'triggered' | 'breached';
  ragSourceId?: string; // 关联的知识源、论文或研报段落 ID
}

export interface ManualTradingReport {
  ticker: string;
  name: string;
  investmentThesis: string[];  // 核心投资理由摘要
  blueprint: ManualExecutionBlueprint;
  catalysts: CatalystItem[];   // 关键前瞻性追踪指标
  lastUpdatedAt: string;
}

export interface LiveMetric {
  name: string;
  key: 'price' | 'pe' | 'factorValue' | 'riskScore';
  unit: string;
  current: number;
  minVal: number;
  maxVal: number;
  triggerCondition: 'less_than_or_equal' | 'greater_than_or_equal' | 'between';
  triggerThreshold: number | [number, number];
  alertMessage: string;
  status: 'normal' | 'alert_triggered';
}

export interface TradeExecutionRecord {
  id: string;
  timestamp: string;
  action: 'BUY' | 'SELL' | 'STOP_LOSS' | 'TAKE_PROFIT';
  price: number;
  shares: number;
  notes: string;
}
```

---

## 四、 升级开发提示词 (Upgrade Developer Prompt)

*可将以下 Markdown 段落直接复制给你的 AI 辅助编程系统（如 Cursor, Claude, Gemini Build 等），一键执行开发重构：*

```markdown
# 角色与研发目标 (Role & Goal)
你是一名顶尖的高级金融量化前端与全栈开发工程师。
当前的投研链路（市场 ➔ 公司 ➔ 课题探讨 ➔ 策略代码生成）缺乏对手动交易者（Discretionary Trader）的强力支持。
你的任务是：在应用中新增一个完全独立的个股「交易信号 (Trading Signals)」页面，并建立“交易报告总结”和“动态信号提醒（集成远端生产 API 监控）”双 Tab 联动系统。

---

# 开发细则与渐进式重构路径 (Implementation Roadmap)

## Step 1: 升级基础路由与上下文支持
1. 在 `/src/types.ts` 中新增上述数据结构（`ManualTradingReport`、`LiveMetric` 等定义）。
2. 在核心导航中新增名为「交易信号」或「信号雷达」的页面/Tab 路由入口（菜单 icon 使用 `Signal` 或 `Bell`，标签为 "交易信号" 或 "Trading Signals"）。
3. 设计该页面能通过 React Context 或 Props 获取之前研究模块沉淀的 `companyReport` 研报快照、RAG 向量数据库 `vectorDatabase` 与 Ticker 信息。
   - *提示*：如果当前没有已生成的个股，需默认挂载高可信度的高保真 Mock 数据（如 **胜宏科技 300476**，其建仓价定为 24.50 元左右，止损 22.50 元，止盈 29.80 元），以确保在未进行研究时也能秒级体验交互。

## Step 2: 编写高保真 Tab 1 —— 交易报告 (Manual Trading Report)
1. 采用金融机构专业排版审美（深海蓝/石墨灰的 Dark Slate 视觉主题，配以亮紫、冰蓝、荧光绿高对比色彩）。
2. **核心逻辑卡片 (Thesis Board)**：采用结构化的三段式大卡片，以卡片形式提炼出前序 QA 探讨与大纲生成的“核心买入理由”和“催化剂跟踪列表”。
3. **视觉化的执行直尺 (Interactive Blueprint Bar)**：
   - 创造一个精美的、全宽的横向“价格分度条/渐变刻度直尺”。
   - 将直尺左侧端标红设为“断尾止损线 (Stop Loss)”，中间段高亮设为“分批买入区间 (Entry Zone)”，右侧端标绿设为“止盈靶点 (Take Profit)”。
   - 动态标注出当前价格指针在直尺上的所处位置，让交易员一目了然看清自己是处于“安全建仓带”、“持股观察区”还是“预警危险带”。
4. **知识追溯 RAG 匹配组件 (RAG Tracer)**：
   - 允许交易员点击催化剂或指标旁边的“查看文献来源 / RAG Tracer”图标。
   - 触发一个美观的侧边栏/对话框，计算当前所选参数/论据与 `vectorDatabase` 中存储的论文/研报切片的文本余弦相似度，并以精美卡片高亮渲染出前 3 个最相关的原始出处（含匹配度得分和源文档名称）。

## Step 3: 编写高保真 Tab 2 —— 动态信号提醒 (Signal Alerts)
1. **行情指标动态展示网格 (Metric Dashboard Grid)**：
   - 展示 4 个高阶仪表盘卡片：最新市价 (Live Price)、滚动PE (TTM)、核心量化因子、下行风险暴露值 (Risk Score)。
   - 指标上增加小折线图 (Sparkline / Area Chart) 展现过去变化的极简走势。
2. **生产级 API 接口代理联动 (Railway Backend Integration)**：
   - 前端发起 API 请求，或通过 Express 服务端 proxy 路由，调用外部真实交易分析服务器接口：
     `https://stocktradingbackend-production.up.railway.app`
   - 实现两个主要对接：
     - **动态价格行情**：从服务端拉取指定 Ticker（如 300476）的实时或最新收盘 A 股/资产行情。
     - **多维因子与阈值推荐**：调用该 Railway 服务器获取当前的量化大单流向数据，并由 Railway 接口动态推算合理的 Entry, Stop-Loss, Take-Profit 阈值，回填至我们的前端预警配置。
3. **波动监控规则调节面板与动态行情模拟 (Trigger & Streamer)**：
   - 列出所有的监控规则。支持滑动条 (Slider) 让交易员手动调节。
   - 编写一个备用的 `useEffect` 行情模拟器，在无法连接外部 API 或切换到“本地模拟模式”时，每隔 1.5 秒以小幅随机游走 (Random Walk) 模式微调最新市价。
   - 提供一个**控制面板**（三档切换：“区间震荡”、“单边暴跌测试”、“突破拉升测试”），用于辅助模拟市价运动以触发测试。
4. **声光/弹窗预警机制 (Alert Dispatcher)**：
   - 当 API 行情数据或模拟市价飘入“买入区间”、“止损点”或“止盈点”时，在页面右侧或中心自动弹射出一个精致、充满震慑力的微动画 Toast/Alert 模态卡：
     - *例如*：由亮绿色包围、带闪烁动画的“建仓入场信号发射！”。
     - *例如*：由大红色亮起、带脉冲呼吸灯的“⚠️ 股价突破断尾止损点！警报！核心逻辑已破损，建议手动清仓回笼资金！”。
5. **手动下单落账簿 (Manual Execution Logger)**：
   - 在预警弹框或右侧附带一个微型“落账操作区”表单。交易员在人工手动在真实券商下单后，可以在此输入“手动执行价格”、“执行数量”、“备注心得（如‘二层仓纪律买入，止损设为 22.50 元’）”。
   - 点击保存后，写入本地方向缓存并动态刷新底部的“手动执行流水账（Table）”，支持一键清空和导出。

## Step 4: 样式调优与微交互验证
1. 全面使用 `motion` (来自 `motion/react`) 进行卡片进场与警报触发时的抖动/弹性缩放效果。
2. 确保完美适配大小屏：大屏下呈现左侧为“动态仪表盘+模拟行情线”，右侧为“预警拦截流+人工做单流水账”；小屏下优雅折叠为纵向多栏。
3. 通过以下命令进行无报错构建与严格的 Lint 校验：
   ```bash
   npm run lint
   npm run build
   ```
```

---

## 五、 后续开发启动指南

开发人员可以直接在该项目的 UI 层创建 `/src/pages/TradingSignalsPage.tsx`，在 `index.tsx` 或导航组里中注册路由，并导入 `lucide-react` 图标（如 `BellRing`, `TrendingUp`, `Zap`, `TrendingDown`, `Activity`, `XCircle`, `Compass`, `FileText`, `Database` 等）构建本方案。

这套体系通过强大的**视觉直尺指示、远端 Railway 接口直连、RAG 知识链溯源以及多档模拟控制面板**，极大地增强了产品对现实中广大主观和手动交易者的说服力与实用价值。
