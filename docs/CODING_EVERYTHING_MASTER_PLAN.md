# Coding Everything 全站升级总方案（首页叙事 · Blog IP · 课程交付 · 咨询/FDE 转化）

本方案将前期的网站调研（`rewired.mx` / `alpha.rewired.mx`）、哲学提炼与商业目标统筹为一套完整架构，解决此前局部讨论时各页面职责分散、首页过重的问题，建立「**哲学吸引 → 内容与体验建信 → 分流转化**」的全站体系。

---

## 一、全站页面职责与双漏斗商业架构

四个核心公开页面各司其职，不再把所有说服与表单都堆在首页：

| 页面 | 核心定位 | 承担的商业角色 | 关键出口 |
| :--- | :--- | :--- | :--- |
| **首页（`/`）** | **全屏破框视觉 + 纯哲学长卷**（零价格表、零长表单、无开头试学按钮） | 用震撼视觉讲透「为算力立法」「Coding Everything 的本质价值」与「长期主义复利」，建立深度共鸣 | 文末克制引导至 **专栏 Blog（`/blog`）** 与 **课程体系（`/courses`）** |
| **专栏与直播（`/blog`）** | **个人 IP 主阵地 + 课程转化引擎** | 通过高信噪比长文与直播视频工作台积累读者，用「免费试读 + 真实付费课目录剧透」把读者转化为付费学员 | 导流至 M1 免费沙盒与 `/courses` 购课 |
| **课程体系（`/courses`）** | **标准化课程销售与交付中心** | 承接完整定价梯度、突出 **腾讯会议直播带练 + 站内沙盒 + 老师审校 + 三层个人外脑** 独特性，并支持销售渠道归因 | 微信/支付宝一次性年付、VIP 编号卡、好友赠课 |
| **案例库（`/cases`）** | **AI 咨询 & FDE（前线驻场工程师）成交引擎** | 面向企业客户展示真实交付结果与可量化验真指标，直接承接高客单价咨询与 FDE 驻场评估 | 一键带入案例上下文预填咨询表单 |

---

## 二、首页视觉与故事设计（破框全屏美学 · 五幕哲学长卷）

首页严格按照 v2 分镜剧本 [HOMEPAGE_STORY_SCRIPT.md](./HOMEPAGE_STORY_SCRIPT.md) 编排。**打破此前反复使用圆角方框卡片的设计惯性**，改用全屏 WebGL、可拖拽 50/50 裂屏、通栏流场与实时复利曲线，让视觉直接服务于哲学表达：

1. **序幕（`#hero`）· 全屏沉浸：《为什么强模型，总在第 70% 突然失控？》**
   - 取消 `HeroControlPlane3D` 外部方框与顶部试学按钮，改为 **100vh 全屏 WebGL 背景 + 居中巨型宣言**，仅保留「试试去掉 3 道尺度？」双态切换。
2. **第一幕（`#copernican-turn`）· 50/50 全屏裂屏：《不是向模型祈求，而是为算力立法》**
   - 新增可拖拽中央分割线的 **通栏裂屏对照组件（`SplitLegislativeStage`）**，左侧演绎口头祈求的假设漂移，右侧演绎代码立法的门禁拦截。
3. **第二幕（`#method-demo`）· 通栏流场：《只锁边界，不锁路径（律 · 界 · 基）》**
   - `GenerativeFieldCanvas` 铺满通栏背景，叠加 `01 代码为律 / 02 规格为界 / 03 知识为基` 三柱排版与 1px 滚动标尺。
4. **第三幕（`#coding-everything`）· 纯哲学思辨：《为什么叫 Coding Everything，而不只是写软件？》**
   - 彻底脱离具体课程产品绑定，新增 **哲学几何演绎组件（`CodingEverythingThesis`）**，从「语言与秩序」「思维的外部骨骼」「语法门槛消失之后」三层讲透 Coding Everything 的普适价值。
5. **第四幕（`#long-termism`）· 交互式复利曲线：《模型每三个月换代，你的控制面会复利》**
   - 新增 **36 个月模型换代模拟器（`CompoundingLongTermismCanvas`）**，实时对比「追逐提示词锯齿归零」与「控制面指数复利」两条曲线。
6. **终幕（`#epilogue`）· 高留白收束**：主讲人 `Immanuel` 署名 + 克制的 **专栏 Blog（`/blog`）** 与 **课程体系（`/courses`）** 入口（不放体验第 1 课）。

> **性能与降级边界**：Three.js 与 Canvas 组件全部采用懒加载与 `IntersectionObserver` 按需启停；检测到 `prefers-reduced-motion: reduce` 时自动降级为静态视图，不阻塞首屏 LCP。

---

## 三、Blog、课程交付与案例页的联动升级

### 1. Blog 系统（个人 IP + 直播视频 + 付费转化）
- **列表卡片**：底部增加 **「双列锚点微目录」**（带 `新出现` / `已验证` 状态小圆点），点击直达文章小节。
- **长文结构**：引入「回看校准 → 本期信号 → 本周噪音过滤 → AI 协同透明声明（由知识库与 AI 协助整理，人工审定）」，并在知识库条目支持「支持依据 / 反方边界」对照。
- **直播与视频工作台**：升级 `contentType: "video"` 页面，在播放器下方增加 **判断打点进度条**、章节下拉切换、演讲要点/金句/代码速查表，每条附 `从 XX:XX 开始播放` 跳转按钮，承接后续直播整理归档为视频课程。
- **转化钩子**：右侧栏挂载 **「真实付费课目录剧透 + 诚实微文案」**（直接列出当前课程大纲与腾讯会议直播安排，不做模糊遮罩）。

### 2. 课程体系（`/courses`）与渠道营销
- **交付独特性**：明确展示 **「腾讯会议直播带练（先猜后验）+ 站内活体沙盒 + 老师审校 + Karpathy 三层个人外脑」**。
- **转化与支付设计**：承接完整定价梯度，上线「前 100 名创始会员编号 VIP 卡」、「好友赠课兑换码」与 **「支付宝一次性年付（无自动续费）」** 清晰标注。
- **销售渠道归因**：首访解析 URL 中的 `?ref=` / `utm_source` / `utm_campaign` 并持久化到本地，在用户提交咨询或发起支付时自动透传写入数据库，支撑分销渠道与网络投放结算。

### 3. 案例页（`/cases` → AI 咨询与 FDE 成交引擎）
- **承接表单迁入**：将原首页的 `ProjectIntakeWidget` 与 `HomeInquiryForm` 迁入 `/cases`（与 `/teams` 协同），避免首页硬广压迫感。
- **B2B 交付视角**：每张案例卡片结构化展示「业务卡点 → 控制面架构 → 交付周期（如 2 周原型 / 4 周上线）→ 量化验真指标」，并配 **「预约同款 AI 咨询 / FDE 评估」** 按钮，点击自动带入该案例 ID 预填表单。

---

## 四、分阶段实施路线与工程门禁

| 阶段 | 核心交付范围 | 关键修改文件 | 验收门禁 |
| :--- | :--- | :--- | :--- |
| **Phase 1：破框视觉 + 纯哲学长卷首页改版** | 1. 将 `HeroControlPlane3D` 与 `GenerativeFieldCanvas` 升级为无边框全屏/通栏视觉，去掉开头试学按钮；<br>2. 新增 `SplitLegislativeStage.tsx`（50/50 可拖拽裂屏）、`CodingEverythingThesis.tsx`（去产品化哲学几何演绎）与 `CompoundingLongTermismCanvas.tsx`（36 个月复利模拟器）；<br>3. 改版 `OfficialHomePage.tsx` 为五幕破框长卷，文末仅引导至 `/blog` 与 `/courses`；<br>4. 同步更新 `tests/projectCustomFlow.test.ts` | `OfficialHomePage.tsx`、`HeroControlPlane3D.tsx`、`GenerativeFieldCanvas.tsx`、`SplitLegislativeStage.tsx`、`CodingEverythingThesis.tsx`、`CompoundingLongTermismCanvas.tsx`、`tests/projectCustomFlow.test.ts` | 首页无反复圆角卡片、无开头试学按钮、去产品化讲透哲学与复利，`npm run verify` 与 `npm run build` 全绿 |
| **Phase 2：Blog 与直播视频工作台升级** | 1. 卡片双列锚点微目录；<br>2. 长文「回看 / 噪音过滤 / AI 声明」与知识库正反依据；<br>3. 视频/直播打点进度条与章节直达；<br>4. 侧栏真实课程目录剧透 | `BlogHubPostCard.tsx`、`BlogPostDetailPage.tsx`、`BlogMarkdownRenderer.tsx`、`personalVaultStore.ts` | 现有专栏与知识库单测全绿，`npm run build` 通过 |
| **Phase 3：案例页（`/cases`）→ 咨询 & FDE 引擎** | 1. 迁入定制与咨询表单；<br>2. 案例卡片改版为 B2B 交付指标视角；<br>3. 新增 FDE 服务说明区与一键预填带入上下文 | `CaseLibraryPage.tsx`、`caseStudies.ts`、`HomeInquiryForm.tsx`、`ProjectIntakeWidget.tsx` | 案例预填咨询与提交落库流程测试通过 |
| **Phase 4：课程定价承接、渠道归因与会员特权** | 1. `/courses` 承接完整定价与腾讯会议交付亮点；<br>2. 全站 `?ref=` / `utm_source` 归因透传落库；<br>3. 上线编号 VIP 卡、赠课兑换码与一次性年付标注 | `CoursesCatalogPage.tsx`、`HomePricingSection.tsx`、`BillingModal.tsx`、`billingService.ts`、`app.ts` | 渠道参数全流程透传、`npm run verify` 全绿并部署验证 |
