# AICodingCourse 品牌、视觉与商业化升级开发计划

本文档汇总已确认的产品方向，先分析主讲人介绍如何贴合 **Coding Everything** 理念，再按四个执行阶段列出具体改造范围、涉及文件与验收标准。

---

## 一、个人介绍规划：如何写出贴合「Coding Everything」的 Immanuel 介绍

参考 Fast.ai、Simon Willison 与 Tiago Forte 等 AI 教育者与技术顾问的写法，个人介绍应遵循 **「当下主张 + 四项可核验能力 + 真实交付证明」**，淡化传统软件开发履历与具体雇主名称，把篇幅集中到与 **AI Coding** 直接相关的四项核心能力上：

1. **AI 知识库构建能力**：不仅做问答机器人，更关注写入门禁、权限隔离、引用溯源与 GEO 结构化语料，把企业资料与个人学习变成可长期复用的知识资产。
2. **AI 咨询与企业交付能力**：帮各类型企业在真实业务与投研场景里，把大模型从“聊天演示”推进到可审计的工作流、知识库与全栈 GEO 落地。
3. **数学建模能力**：香港大学金融工程训练出的数理与概率统计功底，遇到复杂问题先建模型、定假设与画边界，再让 AI 在清晰约束内求解。
4. **一线教学与带赛能力**：上海多所名校（卢湾一中心、曹杨二中、WLAS、上海美高）特聘 AI 教师，带队出征 HiMCM 并获“交大荣昶杯”奖项，擅长把高门槛方法做成交互沙盒与可上手教案。

### 建议定稿文案（首页主讲人卡片 · 精炼版）

- **顶部标签**：`INSTRUCTOR & AUTHOR · 主讲人介绍`
- **主标题**：`Immanuel`
- **副标题**：`CodingEverything课程主讲人 · 企业 AI 顾问 · 数学建模与人工智能导师`
- **四枚能力标签（Badge）**：`AI 知识库构建` · `企业 AI 咨询` · `金融工程与数学建模` · `名校特聘 AI 导师`
- **核心正文（约 155 字）**：
  > 我长期专注于四件事：**搭建可溯源的 AI 知识库、带企业把 AI 与 GEO 方案真正落地、用数学建模思维拆清复杂问题，以及在一线把这些方法教给学生。** 拥有香港大学金融工程与上海交大 MBA 背景，长期为各类企业与投研团队提供 AI 咨询与知识库构建服务，并在上海多所名校担任特聘 AI 教师、带队出征 HiMCM 并获奖。算力若无尺度，便只是盲目的概率；唯有人的理性先行立法——以代码为律、以规格为界、以知识为基，AI 才真正成为意志的延伸。

- **下方四格能力卡片（替代原传统开发视角卡片）**：
  1. **AI 知识库架构**：从个人 Obsidian Vault 到企业级私有知识库，建立写入门禁、版本追踪与引用核验。
  2. **企业 AI 咨询与 GEO 交付**：带公司从 0 到 1 完成 AI 工作流改造与全站 SEO/AEO/GEO 落地，拒绝空泛演示。
  3. **数学建模与量化思维**：用概率统计与边界条件约束模型推理，不让“看起来像对的”混过验证。
  4. **一线教学与实战带队**：把复杂方法转化为交互沙盒与真实项目训练，让学习者直接练出可复现的交付能力。

---

## 二、分阶段开发计划

### Phase 1：全站品牌文案、去状态标签与去 GitHub 清理
**目标**：统一站点副标题、主讲人署名与哲学宣言，清除冗余内部状态和外链。

| 序号 | 改造内容 | 涉及文件 | 验收标准 |
| :--- | :--- | :--- | :--- |
| 1.1 | 首页副标题改为 `Coding Everything · 用代码控制面驾驭 AI` | `src/website/shell/WebsiteNavbar.tsx`、`src/lib/seoMeta.ts` | 导航栏、网页标题与 SEO 元信息同步更新 |
| 1.2 | 全站清除 `已实现`、`演示 / 模拟（部分演进中）`、`部分上线`、`已上线` | `src/data/caseStudies.ts`、`src/data/coursesCatalogData.ts`、`CaseStudyCard.tsx`、`CaseLibraryPage.tsx`、`CourseCatalogCard.tsx`、`CourseDetailPage.tsx` | 页面不再渲染任何内部研发/上线状态标签与图例 |
| 1.3 | 主讲人升级为 `Immanuel` 方案，删除所有 GitHub 仓库外链 | `src/data/blogPosts.ts`、`src/data/blogSeoAndImport.ts`、`src/data/caseStudies.ts`、`src/website/features/home/HomeCredibilityAndFaqSection.tsx`、`src/website/data/teensLandingData.ts` | 不再出现 `朱云涛`、`朱老师`、`yuntaozhu` 及任何 GitHub 仓库外链，代表项目改为站内跳转 |
| 1.4 | 替换页脚与边界声明为 Coding Everything 哲学文案 | `src/data/courseCurriculum.ts`、`courseUnitsModel.ts`、`courseWorkspaceStore.ts`、`moduleQuizzes.ts`、`moduleTeachingPackages.ts`、`runtimeKnowledgeBase.ts`、`SiteFooter.tsx` | 原“模拟治理评审，不构成对生产运行系统的实测验证”文案完全清除 |

---

### Phase 2：定价梯度与解锁权益优化
**目标**：拉大单课与畅学卡的价格梯度，让“免费试学 -> 单课/畅学卡 -> 实战陪跑营 -> 企业定制”的决策路径清晰合理。

**建议新版定价结构（对比原价调整）**：

| 档位 | 原定价 | 建议新定价 | 核心教学支持范围 |
| :--- | :--- | :--- | :--- |
| **M1 免费试学** | ¥0 | **¥0** | M1 全套 10 单元讲义、交互沙盒、蓝图工坊与个人 Vault 体验 |
| **单课入门解锁** | ¥299 | **¥149**（单门） | 仅解锁所选单门课程全套单元与测验（与季卡 ¥329 拉开 2 倍+ 梯度） |
| **自学畅学卡** | ¥129/月、¥329/季、¥699/年 | **¥149/月**、**¥349/季**、**¥699/年** | 全站 12 门课程与全模块解锁 + 三源 AI 助教 + 静态审计与评测沙盒 + Vault 永久保留 |
| **实战陪跑营** | ¥2,499 | **¥2,499** | 含全年畅学卡全部权益 + Immanuel / 助教 1v1 提案审校、班级作业批改、结业硬门人工核验 |
| **企业内训定制** | ¥19,800 | **¥19,800 起** | 企业私有知识库落地咨询 + 团队代码规范与 Agent 治理工作坊（按团队规模定制） |

- **涉及文件**：`src/server/services/catalogSeed.ts`、`src/website/data/homeLandingData.ts`、`src/components/lms/BillingModal.tsx`、`src/website/features/home/HomePricingAndCtaSection.tsx`（或对应首页定价区块）。
- **验收标准**：后端种子价格、API `/api/catalog` 返回数据与官网展示卡片完全一致。

---

### Phase 3：首页现代视觉与趣味插画升级
**目标**：摆脱传统说明文档式排版，强化科技美感、交互趣味与第一眼吸引力。

| 序号 | 改造内容 | 涉及文件 / 工具 | 验收标准 |
| :--- | :--- | :--- | :--- |
| 3.1 | 使用 `image-generator` 重制 3 张现代科技插画（主视觉控制面插画、黑盒门禁对比图、第二大脑数字花园工坊） | `src/assets/images/` | 产出 WebP/AVIF 与回退图，风格统一、明亮有层次与趣味性 |
| 3.2 | Hero 区升级：左侧哲学主张与主按钮，右侧嵌入轻量可交互的“代码控制面 vs 黑盒对话”动态预览卡 | `src/website/features/home/OfficialHomePage.tsx` 及相关子组件 | 首屏视觉重心突出，移动端与桌面端均无横向溢出 |
| 3.3 | 中部功能与课程区改用 Bento Grid 不对称网格 + 微渐变高亮边框 | `src/website/features/home/*` | 减少单调的平铺灰框，保持无障碍对比度达标 |

---

### Phase 4：Blog 主讲人专栏优化与全量回归验收
**目标**：提升专栏阅读与转化体验，并跑通全套工程与中文表达门禁。

| 序号 | 改造内容 | 涉及文件 | 验收标准 |
| :--- | :--- | :--- | :--- |
| 4.1 | 升级专栏头部主讲人名片为 `Immanuel` 档案，移除“配套规范仓库”区块与外链 | `src/website/features/blog/hub/BlogHubPage.tsx`、`src/website/features/blog/detail/BlogPostDetailPage.tsx`、`src/website/features/blog/detail/BlogPostRightSidebar.tsx` | 专栏无 GitHub/配套规范仓库入口，突出系列筛选与站内课程导流 |
| 4.2 | 全量工程验证与中文规范校验 | `npm run verify`、`npm run build`、`lint_zh_style.py` | TypeScript 0 错、ESLint 0 错、copy 检查通过、构建产物与文案一致 |

---

### Phase 5：新增《企业级 SEO / AEO / GEO 全景实战》课程与全站 SEO/AEO/GEO 能力升级
**目标**：融合 `yuntaozhu/SEO-project`（含 8 模块教案、Princeton KDD 2024 100 分审计器、`AEOPerformanceTab`、`SEOHeatmapOverlay` 与 12 维交付清单）及 `SNLabat/SEO-GEO-AEO-Skill`、`zubair-trabzada/geo-seo-claude`、`oegeyilmaz9/seo-aeo-geo-ultimate`、`mykpono/ultimate-seo-geo` 四大开源框架，新增第 13 门通用企业实战课程，并把同款 **SEO + AEO + GEO** 能力内置到本系统中。

#### 5.1 新增第 13 门课程：带一家公司完成 GEO 交付
- **目录与定位**：`content/courses/13-enterprise-seo-aeo-geo/`（自动纳入 `coursesCatalogData.ts` 全库目录）。
- **课程名称**：`企业级 SEO / AEO / GEO 全景实战`
- **通用副标题**（替换原《AEO-GEO 全景实战教案 · 从底层算法到商业与医疗合规霸权》）：`带一家公司从 0 到 1 完成传统搜索、答案引擎与生成式引擎全栈交付`
- **八模块 + 实训体系（泛化自 `yuntaozhu/SEO-project`，去除医疗单一偏置）**：
  1. **M1 · 范式迁移（SEO vs AEO vs GEO）**：零点击搜索基准与 Agentic 五步检索流。
  2. **M2 · 意图与短名单争夺战**：14 类商业购买意图、25 题 Prompt Bank 与正反理由对比。
  3. **M3 · 海内外 8 大引擎与信源池画像**：Earned Media（93.5%）、Wikipedia/知乎/行业白皮书等信源权重。
  4. **M4 · Princeton 9 算子与 7 改写**：512-token 自包含切块、关键词密度热力图（1.8%–3.5% 绿区）与反堆砌（>5.5%）。
  5. **M5 · SSR 首字节直出、Schema 与 `/llms.txt`**：三层真相源、JSON-LD（`Organization`/`Course`/`FAQPage`）与 `curl` 验真。
  6. **M6 · 企业合规与行业实体映射（通用化）**：从 B2B SaaS、本地服务到强监管行业（如医疗/金融）的工商、ICP 与权威资质映射，打破 62.2% 大品牌偏置。
  7. **M7 · 跨语种与 1+N 同源事实锁死**：跨平台（官网、公众号、知乎、行业媒体）NAP 与核心数字 100% 一致。
  8. **M8 · GEO OS 与 AEO 波动率看板**：五支柱指标（SoM、Coverage、引用波动率 $\sigma \le 0.85$）与企业交付 12 维清单。

#### 5.2 本系统自身的 SEO / AEO / GEO 功能升级

| 序号 | 改造内容 | 涉及文件 | 验收标准 |
| :--- | :--- | :--- | :--- |
| 5.1 | **AI 爬虫精细化路由与全站发现扩展**：在 `robots.txt` 显式放行 `GPTBot`、`OAI-SearchBot`、`ClaudeBot`、`PerplexityBot`、`Bytespider` 与 `Allow: /courses`；在 `sitemap.xml` 与 `llms.txt` 中补全 13 门课程与公开案例索引 | `src/server/services/blogDiscoveryService.ts` | `/robots.txt`、`/sitemap.xml`、`/llms.txt` 完整覆盖官网、博客、课程与案例，且不泄漏草稿 |
| 5.2 | **全站 AEO/GEO 结构化 Schema 注入**：为课程详情页、首页 FAQ、主讲人与博客文章注入标准 JSON-LD（`Course`、`FAQPage`、`Person`、`Article`） | `src/lib/seoMeta.ts`、`src/website/features/courses/CourseDetailPage.tsx` | 页面 `<head>` 动态注入合法 JSON-LD |
| 5.3 | **内置「SEO / AEO / GEO 100 分体检台」**：移植并升级 `SEO-project` 的 `geoAuditor.ts`（6 维 100 分评分）、关键词密度热力图与 12 维交付核验清单，集成至工作台与博客编辑器 | `src/data/blogSeoAndImport.ts`、新增 `src/data/geoAuditor.ts` 与 `src/components/course/SeoAeoGeoAuditLab.tsx` | 输入企业文案或文章即可输出 0–100 分诊断、热力图分布与可执行整改清单 |
| 5.4 | **首页与课程页 AEO 直答块增强**：按 `tldr_golden_answer` 规范，在首页与课程详情页补全 40–140 字实体自包含直答摘要与对比表格 | `src/website/features/courses/CourseDetailPage.tsx`、`src/website/features/home/*` | 兼具人类可读性与大模型引用提取友好度 |
