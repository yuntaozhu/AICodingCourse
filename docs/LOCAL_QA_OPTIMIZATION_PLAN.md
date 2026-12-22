# 本地浏览器实测问题清单与 Phase 5 优化开发计划

本文基于 `http://localhost:3000/`（生产构建预览）在 Chrome 浏览器下的全页实测结果整理。Vercel 线上版本尚未更新部署，待本计划中的体验与布局问题修复并验证后，再统一提交 GitHub 并部署至 Vercel 预览环境。

---

## 一、本地实测确认正常的模块

1. **首页五幕叙事与交互（`/`）**：
   - `HeroControlPlane3D`：「试试去掉 3 道尺度？」可在 `99.4%` 控制态与 `18.2%` 漂移态之间切换。
   - `SplitLegislativeStage`：三场景切换与左右内容更新正常。
   - `GenerativeFieldCanvas`：「撤去立法门看看 / 恢复理性立法门」流场收束与发散切换正常。
   - `CodingEverythingThesis`：点击三段命题同步驱动右侧 SVG 几何图形变化。
   - `CompoundingLongTermismCanvas`：暂停/播放、36 个月时间轴拖动与复利曲线正常。
2. **专栏与长文（`/blog`）**：黑曜石顶栏、卡片双列结构微目录、三栏详情布局正常。
3. **案例库与咨询（`/cases`）**：点击「预约同款 AI 咨询 / FDE 评估」可平滑滚动并同时预填左右两套表单。
4. **课程体系（`/courses`）**：黑曜石顶栏、腾讯会议直播交付亮点、六区蜂窝图谱与三档定价卡片正常。
5. **学习工作台（`/app`）**：
   - 「我的知识库」顶部标题恢复全宽，13 个操作按钮自然换行且无横向溢出。
   - 「直播带练与审校」标签及未登录引导文案已同步更新。

---

## 二、实测发现的待修复问题（按优先级排序）

| 优先级 | 页面 / 组件 | 实测问题 | 根因分析 | 修复方案 |
| :--- | :--- | :--- | :--- | :--- |
| **P0（严重）** | `/blog/[slug]`<br>`BlogPostDetailPage.tsx`、`BlogMarkdownRenderer.tsx`、`BlogPostTocSidebar.tsx`、`BlogPostRightSidebar.tsx` | **黑曜石深色阅读模式文字几乎不可读** | `BlogMarkdownRenderer` 内部元素带显式 `text-slate-700`/`text-slate-900` 类名，优先级高于 `.blog-obsidian` 通用选择器；左右两栏在深色模式下仍为白底 | 为 `BlogMarkdownRenderer` 增加 `theme="paper" \| "obsidian"` 显式配色映射，并让左目录与右专栏侧栏同步切换为 `#0B0D14` 深色卡片 |
| **P1（布局）** | `/`、`OfficialHomePage.tsx` | **Hero 底部控制条首屏折叠不可见** | `HeroControlPlane3D` 使用 `min-h-[100svh]`，叠加顶部固定导航栏（`64px`）后，底部「试试去掉 3 道尺度？」开关落在一屏视口之外 | 调整为 `min-h-[calc(100svh-64px)]`，确保首屏一打开就能直接看到并点击开关 |
| **P1（布局）** | `/`、`/courses`、`OfficialHomePage.tsx` | **桌面端底部出现横向滚动条；右侧章节导览（`00`–`05`）遮挡内容** | 部分全宽区域与 SVG 产生微量横向溢出；右侧固定 `right-6` 导览条在 `1280px` 屏宽下压住裂屏右栏文字与流场右侧标签 | 在根容器与分幕容器统一收口溢出（`overflow-x-hidden`）；将右侧章节导览收窄为细圆点指示器或仅在 `2xl`（`≥1536px`）宽屏显示 |
| **P1（布局）** | `/courses`、`CoursesCatalogPage.tsx`、`CoursesFilterBar.tsx` | **吸顶筛选条被顶部导航栏遮挡一半；`#courses-pricing` 锚点定位偏高** | 筛选条使用 `sticky top-0` 且未预留导航栏高度；`#courses-pricing` 缺少 `scroll-mt` | 筛选条改为 `sticky top-16`；`#courses-pricing` 增加 `scroll-mt-20`；统一副标题中的专题课数量口径 |
| **P2（体验与无障碍）** | `/app`、`PersonalVaultWorkspace.tsx`、`HeroControlPlane3D.tsx` | **副标题出现字面反引号；`THREE.Clock` 弃用警告；表单缺少 `id`/`label`** | 文本直接写了 `` `CLAUDE.md` ``；`three@0.187` 提示 `THREE.Clock` 弃用；部分筛选输入框缺少 `aria-label` / `id` | 将 `CLAUDE.md` 改为内联 `<code>` 标签；把 `THREE.Clock` 替换为 `THREE.Timer` 或 `performance.now()` 计时；补全关键表单控件 `id` 与 `aria-label` |

---

## 三、下一步开发与上线顺序（Phase 5）

1. **Step 1（P0 修复）**：彻底解决 Blog 黑曜石阅读模式的文字对比度与左右侧栏深色适配，保证两种阅读主题都清晰舒适。
2. **Step 2（P1 布局收口）**：修复 `/` 与 `/courses` 横向滚动条、Hero 首屏折叠、右侧章节导览遮挡与 `/courses` 吸顶筛选条偏移。
3. **Step 3（P2 细节打磨）**：消除 `THREE.Clock` 警告、`CLAUDE.md` 字面反引号与表单无障碍提示。
4. **Step 4（本地复测 + Vercel 预览实测）**：本地浏览器复测全部 5 项修复通过后，推送 GitHub 并执行 `vercel deploy` 生成预览链接，在真实 Vercel 环境中完成端到端验收。
