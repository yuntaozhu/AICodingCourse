# Blog Ontology v2.0 体验复盘与交互改版方案

在 `15-ai-agents-software-engineers-should-build` 等试点文章上线实测后，我们暴露出四个核心体验问题：**右侧结构图裁切且晦涩、参数沙盒曲线缺乏真实意义、实证图表出现无依据评分、白板 Fork 缺少实质推演**。

本文档针对这四项问题给出具体的改版设计，原则是：**宁可少而准，不做为了炫技而硬凑的图表**。

---

## 一、实测问题诊断

| 模块 | 当前现象与问题 | 根因分析 |
| :--- | :--- | :--- |
| **右侧因果结构图**（`CausalDagCanvas`） | 节点横向拉长、右侧被裁切；节点标着 `[问题]` `[机制]` `[约束]`，普通读者看不懂 | 1. ELK 异步算完坐标后未重新触发 `fitView`；<br>2. 直接把本体学术元类型（`claim` / `mechanism`）暴露给读者；<br>3. 横向布局在 65% 窄栏里必然拥挤裁切 |
| **边界参数推演沙盒**（`ParameterSandbox`） | 画了一条黑色背景的高斯曲线（`推演净效用 92/100`），看不懂曲线怎么算出来的、有什么指导意义 | 1. 对非连续数学问题（如 `MAX_ATTEMPTS=3`）硬套 `mafs` 连续函数；<br>2. 使用了合成数学公式而非真实工程后果 |
| **实证指标对比**（`EvidenceChart`） | 对《15 个 AI Agent》这类路线图文章硬编了 `95分 / 92分 / 68分`，读者看不出评分依据和目的 | 1. 强行给定性文章配柱状图；<br>2. 图表上方缺少「这组数据证明了什么结论」的直接解读 |
| **白板中 Fork 推演**（`OntologyWhiteboard`） | 打开 `tldraw` 后只是一堆静态矩形，没有任何推演逻辑 | 只是把节点平铺到画布，没有结合场景诊断、项目映射或可执行产出 |

---

## 二、v2.0 核心改版设计

### 1. 改版「因果结构图」：从编译器视图改为人话分层图
- **布局与自动居中**：
  - 桌面端改为 **自上而下（`elk.direction: "DOWN"`）** 分层布局，天然契合 65% 宽度的阅读栏，不再横向溢出。
  - 在 ELK 算完节点坐标后，通过 `useReactFlow().fitView({ padding: 0.16, duration: 250 })` 强制自适应居中，彻底解决节点被裁切问题。
- **去掉学术元标签，直接说人话**：
  - 卡片顶部不再显示 `[claim]` / `[mechanism]` / `[question]` 等本体术语，改为读者直观理解的角色标签：**核心卡点 → 工程解法 → 必守门禁 → 实证结果**。
  - 卡片内直接展示「短标题（≤15字）+ 一句话白话解释（≤36字）」，无需点击就能看懂 80% 的逻辑。
  - 默认隐藏复杂的连线小字，仅用颜色区分「正常推进（蓝/绿）」与「故障风险/约束（琥珀/红）」。

### 2. 改版「推演交互」：用“工程后果模拟器”替代假曲线
- **按文章类型严格区分是否启用数学曲线**：
  - **真数学/定量拐点文章**（如 RAG 的 `RRF k`、缓存命中率与成本）：才保留 `Mafs` 曲线，并明确写出横纵轴单位与计算公式来源。
  - **工程决策/路线图文章**（如《15 个 AI Agent》《执行平台》）：**下掉黑色 `Mafs` 假曲线**，改用**分档后果推演器（Decision Trade-off Simulator）**。
  - 例如调节 `MAX_ATTEMPTS`（`1 次` / `3 次` / `8 次`）或切换「直接上多 Agent vs 先建评测再扩角色」时，界面直接给出可感知的工程状态对比：
    - **恢复能力**：能否自动修好常见语法/单测报错
    - **Token 与时间代价**：相对单次调用的开销倍数
    - **失控风险**：是否会出现反复改坏邻近文件
    - **推荐动作**：此时应该人工接手还是继续自动执行

### 3. 改版「实证图表」：只画真实基准数据，并写明“证明了什么”
- **移除无依据的人造评分**：删除《15 个 AI Agent》中编造的 `95分 / 92分` 柱状图。
- **零数据不硬画**：`EvidenceChart` 仅在文章包含**真实公开基准或实测对照数据**时渲染（例如《4B 小模型》的 `34 → 58 → 78` 分、《RAG》的 `62% → 81% → 91%` 召回率）。
- **结论前置**：每张图表顶部必须有一句加粗的「**这组数据说明什么**」（例如：`加上 Reading Harness 后，未微调的 4B 模型得分超越微调基线 44 分`），让读者一眼看懂图表目的。

### 4. 改版「Fork 推演」：从空画布改为“先猜后看 + 项目映射”
- **把“在白板中 Fork 推演”升级为三个真正有用的能力**：
  1. **场景故障预演（Scenario Simulator + 3 秒先猜后看）**：用户点击预设场景（如「不加沙盒直接上线」或「跳过评测直接堆多 Agent」）或拨动消融开关时，先不立刻亮红灯，而是弹出轻量提示「你认为哪一层会最先失控？点击图中节点作答，或点[直接看结果]」。读者预测与真实结果产生反差后，再标红受损节点、给出故障原因与最小修复动作，用“预测误差”加深记忆。
  2. **失效边界作为一等公民（`boundaries`）**：在本体顶层增加 `boundaries`（成立前提 vs 已知失效边界），并在主视图固定展示「适用边界卡片」，明确告诉读者“作者的结论在哪里停止适用”。
  3. **项目自检映射导出（Project Readiness Fork）**：在当前推演视图里直接勾选自己团队已具备/缺失的门禁（例如是否已做目录白名单、是否有 15 题固定评测集），一键生成**适配当前项目的可执行 Markdown 整改清单**；`tldraw` 自由白板退居二级折叠入口（「高级：自由白板草图」），不再作为主推演入口。

---

## 三、按文章类型定义差异化交互模式

不同文章的读者诉求完全不同。如果所有文章都强行套同一套“因果图 + 曲线滑块 + 柱状图”，反而会制造阅读噪音。我们在本体 Schema 中新增 `articleArchetype` 字段，将专栏分为七类，分别匹配不同的交互组合：

| 文章类型 (`articleArchetype`) | 典型文章举例 | 读者核心问题 | 推荐交互组合 | 明确**不启用**的组件 |
| :--- | :--- | :--- | :--- | :--- |
| **1. 技术落地型**<br>(`engineering`) | 《15 个 AI Agent》《企业级 RAG》《执行平台》 | 架构怎么分层？哪一步会出故障？如何落到我司项目？ | **纵向分层结构图（`DOWN`） + 场景故障预演（标红失效节点） + 分档工程后果推演 + 项目自检整改清单导出** | 无依据的人造评分柱状图；无真实公式的 `Mafs` 黑底曲线 |
| **2. 前沿科研与方法型**<br>(`frontier_research`) | 《4B 小模型 + 大 Harness》《Agent 记忆全栈》 | 实验假设是什么？消融对比提升多少？结论有哪些局限？ | **真实基准对比图（结论前置） + 消融开关推演（开启/关闭某机制的影响） + 实验适用边界卡片** | 空洞的自由涂鸦白板 |
| **3. 思想与 AI 哲学型**<br>(`philosophy`) | 智能本质、人机协同边界、认知债务思考 | 核心矛盾与张力在哪里？反方观点是什么？我的直觉哪里有盲区？ | **核心张力对立图（两难权衡 / 正反论点对照） + 三层认知深度切换（`DepthLens`：直觉 → 论证 → 现实映照） + 边界压力测试** | 统计柱状图、参数滑块、数学坐标系 |
| **4. 企业 AI 落地与战略型**<br>(`enterprise_strategy`) | 《企业知识层操作系统》、组织治理与 ROI | 我司当前处在哪个阶段？有哪些合规与成本风险？第一步怎么启动？ | **成熟度阶段选择器（L1 个人 → L2 部门 → L3 平台级治理） + 成本/风险/合规权衡对照表 + 分阶段路线图导出** | 代码级参数滑块、纯算法公式曲线 |
| **5. 工具选型与横评对比型**<br>(`comparison`) | 《16 个 AI Coding 工具》《8 步选对 LLM》 | 选项这么多，在我的预算与合规约束下该选哪一个？ | **条件约束选型器（勾选预算/私有部署/语言栈后实时淘汰并推荐） + 关键维度权衡表** | 单一因果 DAG（选项之间是对比权衡，不是因果流程） |
| **6. 实战复盘与踩坑排障型**<br>(`postmortem`) | 《70% 失控根因》《Case 07 物理门禁》 | 线上为什么翻车？哪道防线没拦住？我怎么查自己有没有踩坑？ | **故障演化时间线 + Before/After 拦截对比（点选步骤看门禁如何挡住错误） + 一键自查清单** | 抽象数学曲线、多维评分雷达 |
| **7. 方法论与渐进实操型**<br>(`playbook`) | 《15 分钟搭起第二大脑》《顾问级知识库》 | 整套方法分几步？我今天先做哪一步、能拿到什么结果？ | **渐进式里程碑卡片（`depends_on` 依赖顺序） + 每步可复制模板/目录骨架导出** | 高密度网状图、复杂的反事实 Diff |

### 各类文章的 Ontology 建模配方与交互细化

1. **技术落地型（`engineering`）**
   - **建模**：`entities` 按「核心卡点 → 架构分层 → 必守门禁」组织；工程参数提供 3 档离散后果（`tiers`：自修率、Token 倍数、误改风险与建议动作）；`scenarios` 对照「生产推荐」与「偷懒反模式」下的断裂节点。
   - **交互**：纵向分层图（`DOWN` 自动居中）+ 场景故障标红 + 「映射到我的项目」自检勾选导出。
2. **前沿科研与方法型（`frontier_research`）**
   - **建模**：聚焦「研究假设 (`claim`)」、「核心机制 (`mechanism`)」、「真实基准 (`evidence` + `takeaway` + `metrics`)」与「实验局限 (`constraint`)」，并声明消融开关（`ablationControls`）。
   - **交互**：结论前置基准图 + 消融开关面板（拨动开关直观看到去掉某机制后的得分变化）+ 适用边界追问。
3. **思想与 AI 哲学型（`philosophy`）**
   - **建模**：不建数值和滑块；重点建正反张力对（`tensionPairs`）、`opposes` 反驳关系与严格区分 `fact` / `hypothesis` 的三层深度块。
   - **交互**：对称张力双栏对比 + `DepthLens`（直觉公理 → 论证链 → 现实映照）+ 预设反方挑战提问。
4. **企业 AI 落地与战略型（`enterprise_strategy`）**
   - **建模**：按成熟度阶段（`L1` / `L2` / `L3`）组织实体，绑定前置依赖（`depends_on`）、合规约束（`constraint`）与投入产出权衡（`trades_off`）。
   - **交互**：阶段定位器（按团队规模、涉密等级、工程基建定位起步阶段）+ 风险成本对照表 + 立项路线图导出。
5. **工具选型与横评对比型（`comparison`）**
   - **建模**：候选工具/模型附带结构化属性（开源/闭源、私有部署、价格档、擅长语言），并用 `trades_off` 表达选型代价。
   - **交互**：条件约束筛选器（勾选内网部署、预算、主语言栈后自动灰显淘汰项并给出原因，保留 Top 2 并排对比）。
6. **实战复盘与踩坑排障型（`postmortem`）**
   - **建模**：按时序建「正常出发 → 隐蔽信号 → 失控临界点 → 线上翻车」，并在临界点挂载「确定性门禁拦截路径」。
   - **交互**：事故时间线回放 + Before / After 分屏拦截对比 + 一键自查清单。
7. **方法论与渐进实操型（`playbook`）**
   - **建模**：严格 `depends_on` 顺序步骤 + 每步的输入物、交付产物与常见误区。
   - **交互**：起步阶段诊断（勾选已完成步骤定位当前起点）+ 每步可复制目录树/脚本/`mdc` 规则模板。

### 贯穿 7 类文章的四条统一原则
- **首屏只给 1 个主视图**：不把结构图、柱状图、曲线和白板全堆在一页；`articleArchetype` 是内部渲染策略，不在首页多加一层筛选标签。
- **有真实数据才画图，有真实公式才上曲线**：其余全部用人话卡片、时间线或条件对比表达。
- **自带协读防总结协议（Talk-to-This-Post Seed）**：顶栏「复制本体协读 Markdown」在导出文本末尾自动附带协读指令，要求外部 AI 不做平庸总结，而是先结合读者场景提 1 个预测问题、再对照本文反例校准。
- **AI 追问永远由具体元素触发**：点节点、点故障或点自检清单就能带着上下文问豆包/Gemini，并把 `boundaries` 失效边界作为强护栏写入提示词。

---

## 四、嵌入式上下文 AI 追问与双 Key 路由设计

不提供空白的“通用闲聊框”，而是把 AI 辅助做成**由页面元素触发的轻量追问抽屉**，既顺应“把文章喂给 AI”的习惯，又不打断阅读：

### 1. 工程映射模式（`practical_mapping`）与对比挑战模式（`contrastive_challenge`）
1. **工程映射模式（`practical_mapping`）**：适用于 `engineering` / `comparison` / `playbook` / `postmortem` / `enterprise_strategy`。不放空白输入框，而是借鉴 **Elicitive UI（arXiv:2609.23642）**，用结构化勾选（缺失门禁、团队规模、技术栈）把读者真实语境“引出来”，再由 AI 输出可执行改造步骤。
2. **对比挑战模式（`contrastive_challenge`）**：适用于 `philosophy` / `frontier_research`。借鉴 **Buçinca CHI 2025（*Contrastive Explanations*）** 与 **MaskingAgent** 防剧透思路：点击「这条结论在什么前提下会失效？」或「用反方视角挑战这个观点」时，AI 先给出 `boundaries` 失效边界，再反问读者一个反事实压力问题，解释“为什么直觉 A 会翻车、根因 B 才成立”，不替读者下最终判断。
3. **严格事实护栏（借鉴 `trustgraph` OntologyRAG）**：Prompt 强制优先引用本文本体里的 `fact`、`verified_experience` 与 `boundaries`；超出本体边界的推断必须明确标出「以下为通用工程推断」。

### 2. Vercel 服务端双 Key 路由、防篡改与降本缓存
系统部署在 Vercel 上，全部模型请求由服务端 `/api/blog/ask-ontology` 发起，前端不暴露任何密钥，国内用户可正常访问：
- **服务端查表（Never Trust Client Payload）**：前端只传轻量 ID `{ slug, nodeId, scenarioId, intentMode, checkedGateIds, userQuestion(限 300 字) }`，禁止前端传本体文本；服务端按 `slug` 直接读取可信本体摘要与 `boundaries`，封死刷额度漏洞。
- **预设追问响应缓存（Preset Cache）**：对无 `userQuestion` 自由输入、且 `(slug, nodeId, scenarioId, intentMode, checkedGateHash)` 相同的预设按钮点击，将回答缓存在 PostgreSQL（TTL 7 天）中直接返回（`<100ms`），省去 70%–80% 重复调用，且**预设解读不扣访客每日配额**。
- **主力引擎（豆包 / 火山引擎方舟）**：读取 `DOUBAO_API_KEY`、`DOUBAO_MODEL`（接入点 ID `ep-xxxx` 或模型名）与 `DOUBAO_BASE_URL`（默认 `https://ark.cn-beijing.volces.com/api/v3`），通过标准 OpenAI 兼容接口调用。
- **自动兜底（Google Gemini）**：复用本仓 [aiService.ts](file:///g:/antiproject/AICodingCourse/src/server/services/aiService.ts) 已有的 `GEMINI_API_KEY`。当未配置豆包或豆包超时/失败时无缝回退至 Gemini；两者均未配置时诚实提示读者并使用「复制 AI 协读版」。
- **限流与无感理解度遥测（借鉴 *Humans' ALMANAC*）**：未登录访客的自由追问按**签名 Cookie + PostgreSQL 轻量计数表**做每日限流（例如每天 5 次），登录学员复用每日 40 次配额。同时通过非阻塞接口 `POST /api/blog/telemetry` 匿名记录 `{ slug, eventType: 'guess_result' | 'boundary_ask' | 'scenario_run', nodeId, guessedNodeId, actualNodeId, skipped }`，无感捕捉读者猜错率最高与高频追问的迷思节点，用于归档进课程迷思库。

---

## 五、分步实施计划（Batch A / Batch B 分批交付）

为防止工程范围膨胀，Schema 保留全部 7 类枚举，前端按两批交付：**v2.0 首批（Batch A）** 做透 `engineering`、`frontier_research`、`philosophy`、`postmortem` 四类专属视图（覆盖 5 篇试点文章）；**v2.1 次批（Batch B）** 扩展 `enterprise_strategy`、`comparison`、`playbook`（v2.0 阶段平滑降级为通用步骤/权衡卡片与自检清单）。

### Step 1：Schema 升级、受控组件白名单与防伪科学门禁
1. 在 `KnowledgeOntologySchema` 中增加 `articleArchetype`（7 类）、`boundaries`（成立前提与失效边界）、`metricsSource` / `formulaSource`、`evidence.takeaway` 与 `parameter.tiers`（含能搞定啥/代价/翻车风险/此时人该干嘛 4 个字段）。
2. 参照 **a2ui** 与 **MAIC-UI** 规范，将 `OntologyProjection` 固化为受安全目录（Catalog）约束的声明式组件白名单，AI 只生成或局部 Diff 更新 `.ontology.yaml`，不输出自由 HTML。
3. 在 `npm run check:blog` 中加入防伪科学门禁：未提供 `formulaSource` 禁止配置连续 `mafs` 曲线；启用 `EvidenceChart` 时 `metrics`、`metricsSource` 与 `takeaway` 必须同时非空。
4. ELK 改为 `DOWN` 纵向分层，布局完成后触发 `fitView` 居中；移动端（`<768px`）渲染原生竖向卡片流防滚动劫持；节点卡片改用白话角色标签。
5. 扩展 `npm run ontology:extract`，注入「反黑话与禁假数」System Prompt，支持按 7 类原型自动抽取 `.ontology.yaml` 草案。

### Step 2：清理假曲线与假评分，升级为真实推演与双态导出
1. 修订 5 篇试点文章的 `.ontology.yaml`：删掉《15 个 AI Agent》里编造的 `95分 / 92分` 柱状图数据，补充 `boundaries` 与 `MAX_ATTEMPTS` 分档后果四元组；为《4B 小模型》与《RAG》补充 `takeaway` 与 `metricsSource`。
2. 升级 `ParameterSandbox.tsx`（无 `formulaSource` 时渲染分档后果四元组卡片）与 `EvidenceChart.tsx`（无真实 `metrics` 时自动隐藏，副标题只写一句话白话结论）。
3. 升级 `AiContextExportBar.tsx`：拆分为「复制 AI 协读版（带防总结协议）」与「复制纯净笔记版」。

### Step 3：升级「先猜后看」、项目映射与双 Key 上下文追问
1. 把 `ScenarioDiffTabs` 与 `CausalDagCanvas` 联动起来：加入固定高度槽位的「3 秒先猜后看」微交互，猜错时同屏保留虚线琥珀预判框与实心红框结果对比，右侧列出故障后果与最小修复动作。
2. 新增「映射到我的项目」交互检查单（支持导出 Markdown 整改清单，已登录学员可一键存入个人 Vault）；`tldraw` 收纳为次级按钮。
3. 新增服务端 `/api/blog/ask-ontology`（只传 ID 服务端查表 + 预设响应 PostgreSQL 缓存 + 豆包优先/Gemini 兜底 + DB 限流 + `intentMode` 双模式）与 `POST /api/blog/telemetry` 无感迷思遥测接口。

### Step 4：验证与实机走查
1. 运行 `npm run check:blog`、`npm run typecheck`、`npx tsx --test tests/blogOntology.test.ts` 与 `npx vite build`。
2. 在本地 `:3000` 实际打开不同类型文章核对桌面端与移动端视觉效果。

---

## 六、核心开源项目与前沿文献对照表

| 方案设计决策 | 借鉴的开源项目 / 前沿论文 | 核心启发点 |
| :--- | :--- | :--- |
| **受控声明式组件白名单 + 局部 Diff** | `a2ui-project/a2ui`、`THU-MAIC/MAIC-UI` (UIST 2026) | AI 只下发受白名单目录约束的 JSON/YAML 局部更新，绝不生成任意 HTML 或整页重绘 |
| **真计算才上响应式控件，禁假曲线** | `marimo-team/marimo` | 只有存在真实公式与数据源时才启用定量推演，消除黑色高斯假曲线 |
| **诱导式选择替代空白输入框** | *Elicitive User Interfaces* (arXiv:2609.23642) | 用极简勾选把读者真实场景与困惑“引出来”，避免面对空白对话框不知如何提问 |
| **「3 秒先猜后看」与对比反差解释** | Buçinca et al. (ACM CHI 2025 *Contrastive Explanations*)、`MaskingAgent` | 不直接剧透答案，通过先猜后亮红灯与「直觉 A vs 根因 B」对比制造认知刷新 |
| **无感迷思遥测与动态深浅适配** | *Humans' ALMANAC* (arXiv:2606.06388)、`modelscope/easydistill` (CRV) | 从点击与猜错轨迹中无感识别迷思点，动态匹配解释深度并归档进课程迷思库 |
| **失效边界护栏与本体防幻觉** | `trustgraph-ai/trustgraph` (`OntologyRAG`) | 回答严格受限于文章已定义的实体与 `boundaries`，越界推断必须显式声明 |
| **无冗余聊天框的上下文追问抽屉** | `ag-ui-protocol/ag-ui`、`assistant-ui` | 由页面节点与自检清单触发轻量追问，保留极简阅读流 |

---

## 七、后续演进计划：从 v2.1 工程加固到 v3.0 Ontology 原生博客

在 v2.0（Step 1–4）跑通单篇「结构图 + 先猜后看 + 失效边界 + 双 Key 追问」的基础上，后续按 **v2.1（生产加固与减重）** 和 **v3.0（跨文章本体原生能力）** 两阶段推进：

### v2.1：生产加固、体积瘦身与 Batch B 原型落地（高优先级）
1. **交互视图自动宽屏 + `@dagrejs/dagre` 瘦身**：
   - 切到「交互推演视图」时自动隐藏左右两栏（TOC 与右侧栏），让主栏展开为宽屏（`max-w-5xl`），切回「全文精读视图」恢复三栏排版。
   - 用轻量的 `@dagrejs/dagre`（约 30 kB）替换全量 `elkjs`（约 1.1 MB），将 `CausalDagCanvas` 按需加载包体积从 `1.48 MB` 压到约 `300 kB`。
2. **Vercel 持久化缓存、限流与 SSE 流式追问**：
   - 在 `src/db/schema.ts` 新增预设响应缓存表，并复用已有的 `bayesianTelemetryLogs` 与 `blogEvents` 独立落库迷思遥测，解决 Serverless 冷启动重置内存 `Map` 的问题。
   - `/api/blog/ask-ontology` 升级为 Server-Sent Events（SSE）流式逐字输出，首字响应压到 1 秒内。
3. **补齐 Batch B 三类高频原型与内容健康度**：
   - 落地 `comparison`（条件约束选型器，如《16 个 AI Coding 工具》）、`postmortem`（事故时间线 + Before/After 拦截对比，如《70% 失控根因》）与 `playbook`（起步诊断 + 模板复制，如《15 分钟搭起第二大脑》）。
   - 清零 `npm run check:blog` 中残留的 12 条 `wikilink` 告警，并将核心长文的 Ontology 覆盖从 5 篇扩展至 15 篇。

### v3.0：只有 Ontology 博客才能实现的五项原生能力
传统 Markdown 博客是按时间切片的静态文本集合；当全站核心文章都具备强类型 Ontology 后，博客可以升级为**人机共用的活体工程知识库**：

1. **跨文章权威概念合并与观点冲突检查（Cross-Post Ontology Graph）**
   - 升级 [blogConcepts.ts](file:///g:/antiproject/AICodingCourse/src/data/blogConcepts.ts) 为全站共享的权威实体词表，各文章实体通过 `canonicalConceptId` 关联同一概念（如 `acl-prefilter`、`bounded-retry`）。
   - 构建期自动检测跨文章参数或结论冲突（例如旧文建议 10 次重试、新文改为 3 次），提示作者标记「新结论取代旧结论（`supersedes`）」或补清不同的适用前提；读者点击任意概念可查看作者过去一年的认知演化线。
2. **按项目目标动态拼装阅读路线（Query-Time Path Composer）**
   - 在 `/blog` 顶部提供极简目标选择器（例如：`搭建企业 RAG` + `3 人小团队` + `无专职评测`）。
   - 后端不靠大模型编造，而是严格按图谱的 `depends_on` 依赖顺序与 `boundaries` 适用边界，确定性筛选 3–4 篇文章的必读节点与自检清单，动态拼装成一份可导出或存入个人 Vault 的「项目启动手账」。
3. **外部编码 Agent 可直接挂载的精确 MCP 约束库**
   - 扩展 [blogMcpService.ts](file:///g:/antiproject/AICodingCourse/src/server/services/blogMcpService.ts)，基于本体暴露三个结构化只读工具：
     - `get_concept_boundaries(concept)`：供 Cursor / Claude Code 在写代码前查询某项方案的成立前提与已知失效边界；
     - `get_failure_scenarios(topic)`：查询某类架构的常见翻车反例与最小修复动作，用于自动审查 PR；
     - `export_project_rules(topic, stack)`：直接把文章里的 `constraint`（必守底线）编译成 `.cursor/rules/*.mdc` 或 `CLAUDE.md` 规则片段。
4. **读者迷思热力图反哺内容与课程（Telemetry-to-Authoring）**
   - 在讲师后台（`InstructorCockpit`）汇总 `bayesianTelemetryLogs` 中的高频猜错节点与高频追问边界。当某个节点猜错率偏高或某条边界反复被问，系统自动提醒作者补充反例段落或收录进课程迷思库。
5. **从「一源三出」升级为「一源五出」**
   - 同一份 `.ontology.yaml` 除编译为交互网页、语义 DOM 镜像与 AI 协读 `.md` 外，复用本仓已有的 Marp / Reveal.js 与经验包底座，额外自动产出：**教学幻灯片骨架（`.slides.md`）**与**可直接落盘的代码仓门禁规则（`.mdc`）**。
