# 基于 500 项测试报告的下一阶段开发方案

本方案直接依据 [BLOG_300_TEST_REPORT.md](file:///g:/antiproject/AICodingCourse/docs/BLOG_300_TEST_REPORT.md)（累计 **500 项**自动化与 HTTP 集成测试，通过 **479 项 / 95.8%**，暴露 **21 项**失败与结构性短板）制定，按 **缺陷清零 → 测试基线固化 → 生产加固与扩容** 三个阶段推进。

---

## 一、Stage A：缺陷清零与 500/500 全绿（P0 · 立即执行）

本阶段集中修复测试报告中暴露的 5 个真实工程问题，预计改动集中在 6 个文件内，风险可控。

| 编号 | 对应测试失败项 | 问题根因 | 具体改造方案 | 目标文件 | 验收标准 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A-1** | `[G18-6]` | `karpathy-3layer-kb-starter` 经验包引用了错误 slug `durable-ai-kb-markdown-git` | 修正为真实文章 slug `durable-ai-knowledge-base-markdown-and-git`；在质量检查脚本中新增 `BLOG_PACKS` 断链硬门禁 | `src/data/blogPacks.ts`、`scripts/check-blog-quality.mjs` | `G18-6` 通过，且后续任何经验包引用错误 slug 时 `check:blog` 直接报错拦截 |
| **A-2** | `[G11-9]` | `markdownToSafeHtml` 未清洗 `[label](javascript:...)` 的纯文本残余 | 在 `inlineFormat` 中增加显式清洗规则，将 `javascript:`、`vbscript:`、`data:` 协议链接降级渲染为纯文本 `label` | `src/server/services/blogDiscoveryService.ts` | `G11-9` 通过，`?ax=1` 无脚本页面不再残余任何危险协议字符串 |
| **A-3** | `[G13-3]` | `computeBlogBacklinks` 漏计了正文 `/blog/<slug>` 内链与 `relatedSlugs` 关联 | 扩展回链提取逻辑，同时扫描 `[[slug]]`、`/blog/<slug>` 内链与 `relatedSlugs`（严格去重、禁止自链），并重跑 `npm run build:blog` | `src/data/blogSeoAndImport.ts`、`src/data/blogIndex.generated.ts` | `G13-3` 通过，枢纽文章 `why-ai-coding-stalls-at-70-percent` 回链数准确反映站内真实引用 |
| **A-4** | `[G11-2]`、`[G19-30]` | `llms.txt` 品牌写法存在空格差异；裸 Express 未执行 `build:registry` 时 `/r/index.json` 返回 404 | 在 `llms.txt` 中统一品牌名与标准别名；在 `app.ts` 为 `/r/index.json` 增加服务端动态兜底（静态文件不存在时直接由 `BLOG_PACKS` 返回标准 JSON） | `src/server/services/blogDiscoveryService.ts`、`src/server/app.ts` | `G11-2` 与 `G19-30` 通过，冷启动与裸测环境下 `/r/index.json` 恒返回 `200` |
| **A-5** | `[G17-1..15]` | `loader.ts` 仅依赖 Vite 宏 `import.meta.glob`，在纯 Node/`tsx` 环境下返回空数组 | 明确同构加载边界：在 `loader.ts` 中当 `import.meta.glob` 不存在时按需兼容或通过统一注册表导出，消除 Node 测试与浏览器行为分叉 | `src/data/ontology/loader.ts`、`tests/blogExtended200Suite.test.ts` | `G17-1..15` 全部通过，两套测试总计达成 **500/500（100%）** |

---

## 二、Stage B：测试基线固化与浏览器端到端覆盖（P1）

目前 500 项测试已经完整覆盖数据层、编译层、MCP 协议层与 Express HTTP 层，但**前端真实浏览器交互**尚未纳入自动化守护。

| 编号 | 核心任务 | 具体实施内容 | 验收标准 |
| :--- | :--- | :--- | :--- |
| **B-1** | **500 项测试接入 CI 门禁** | 在 `package.json` 新增 `test:blog` 脚本（串联 `blogOntology.test.ts`、`blog300Suite.test.ts` 与 `blogExtended200Suite.test.ts`），并接入 `npm run verify` | 每次发布新文章或改组件前一键跑通 506 项测试，防止回归 |
| **B-2** | **桌面端核心交互 E2E 用例** | 补充 Playwright 端到端测试，实测以下 5 条高频路径：<br>1. 顶部 3 意图入口切换与宽屏自动隐藏侧栏；<br>2. 点击图谱节点打开右侧 `440px` 追问抽屉（验证 `scrollY` 不跳动、`Esc` 关闭）；<br>3. 点击回答中的节点胶囊联动高亮左侧结构图；<br>4. 全文精读模式划词弹出 2 键轻浮层；<br>5. `L0 / L1 / L2` 三级语义缩放与「已用上 / 留个问号」状态持久化 | 5 条桌面核心路径在无头 Chromium 中 100% 通过 |
| **B-3** | **移动端（375px）防劫持与单手底栏 E2E** | 在 375×812 视口下验证：无横向滚动条、图谱自动降级为原生竖向卡片流、底部「看结构 / 问 AI / 导出」三键窄栏可正常触发底部半屏抽屉 | 移动端 375px 视口零横向溢出、零滚动劫持 |

---

## 三、Stage C：生产数据库落地、真实模型压测与内容扩容（P2）

| 编号 | 核心任务 | 具体实施内容 | 验收标准 |
| :--- | :--- | :--- | :--- |
| **C-1** | **PostgreSQL 新表迁移上云** | 在 `.env.local` 与 Vercel 环境变量确认 `DATABASE_URL` 后执行 `npm run db:push:vercel`，正式启用 `blog_ontology_ask_cache`（7 天 TTL 预置缓存）与 `blog_ontology_rate_limits`（持久化每日限流） | 预置追问二次点击命中 DB 缓存（`<100ms`），冷启动后限流计数不丢失 |
| **C-2** | **双 Key 流式追问与迷思遥测实测** | 配置 `DOUBAO_API_KEY` 与 `GEMINI_API_KEY` 后，实测 SSE 首字输出延迟、豆包超时自动回退 Gemini，以及讲师后台「读者迷思热力表」真实聚合展示 | SSE 首字延迟 `<1.5s`，断掉豆包 Key 后无缝切至 Gemini |
| **C-3** | **高流量存量文章 Ontology 扩容** | 在现有 15 篇本体基础上，优先为剩余 30 篇中阅读量最高的 10–15 篇长文补齐 `.ontology.yaml` 并编译五端产物，扩大跨文章概念演化图谱与按目标拼装路线的覆盖面 | 全站核心长文 Ontology 覆盖率突破 55%（25–30 篇），`check:blog` 保持 `0 ERROR` |

---

## 四、建议推进节奏

1. **先做 Stage A（约 15 分钟）**：一次性修掉测试报告定位的 5 个问题，立刻把 500 项测试拉到 **500/500 全绿**。
2. **再做 Stage B（B-1 先行，B-2/B-3 随后）**：把 500 项测试锁进 `npm run verify`，防止后续改代码引入回归。
3. **最后做 Stage C**：待配置好线上 `DATABASE_URL` 与双 Key 环境变量后，完成数据库建表与线上联调。
