# AICodingCourse 系统测试报告与后续优化方案

本文档记录基于 [SYSTEM_TEST_CASES_200.md](file:///g:/antiproject/AICodingCourse/docs/SYSTEM_TEST_CASES_200.md) 执行的实测结果，并列出已定位的问题与后续优化建议。

---

## 一、测试执行总览

| 检查项 | 执行命令 / 方式 | 结果 | 耗时 / 关键数据 |
| :--- | :--- | :--- | :--- |
| 单元测试套件 | `npm test`（`tsx --test tests/*.test.ts`） | 通过 | 128 / 128 通过（含新增回归与边界用例） |
| 公开文案防泄漏 | `npm run check:copy` | 通过 | 未检出内部学术术语泄漏 |
| TypeScript 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 通过 | 0 类型错误 |
| 生产构建 | `npm run build` | 通过（有告警） | 2357 模块构建成功，仅余 `three`（538.24 kB）懒加载分包体积提示 |
| ESLint 代码规范 | `npm run lint` | 通过 | 0 个 error，0 个 warning（已清零） |
| 本地冒烟脚本 | `npm run smoke`（生产模式） | 通过 | 3 / 3 通过（`/api/health`、`/`、`/api/mcp/courseware`） |
| 实时 HTTP 接口探针 | 自研探针脚本（18 组核心用例） | 通过 | 18 / 18 全部通过；Walking Skeleton 公开端点无库均可降级返回 `200` |

> **测试覆盖边界说明**：当前工作区未配置 `.env` 与 Postgres 数据库连接，也未安装 Playwright 浏览器自动化套件。因此，涉及真实数据库读写（计费、订单、班级、个人知识库持久化）与前端真实浏览器交互的用例仍待在完整环境补齐实测。

---

## 二、实测发现的缺陷与隐患

### 1. 阻断级：种子文件残留语法错误（P0）
- **位置**：[agent-design-patterns.ts](file:///g:/antiproject/AICodingCourse/src/data/blogSeedFromResource/agent-design-patterns.ts#L158-L159)
- **现象**：第 158 行模板字符串结尾出现多余的 `,Target:`，导致 `tsx server.ts` 启动时 `esbuild` 报错 `Unexpected "}"` 并直接退出。

### 2. ESLint 存在 15 个错误与 1 个警告（P0）
执行 `npm run lint` 检出以下问题：
- **未使用的变量（2 处 error）**：
  - [ModuleLoopStudio.tsx](file:///g:/antiproject/AICodingCourse/src/components/slides/common/ModuleLoopStudio.tsx#L27)：`KNOWLEDGE_STATUS_LABELS` 定义后未使用。
  - [BlogPostDetailPage.tsx](file:///g:/antiproject/AICodingCourse/src/website/features/blog/detail/BlogPostDetailPage.tsx#L45)：`onStartCustomProject` 赋值后未使用。
- **多余正则/字符串转义 `\$`（13 处 error）**：
  - [ai-coding-tools-workflows-2027.ts](file:///g:/antiproject/AICodingCourse/src/data/blogSeedFromResource/ai-coding-tools-workflows-2027.ts#L110-L117)（8 处）
  - [choose-right-llm-for-ai-agent.ts](file:///g:/antiproject/AICodingCourse/src/data/blogSeedFromResource/choose-right-llm-for-ai-agent.ts#L102-L127)（4 处）
  - [consulting-grade-ai-kb.ts](file:///g:/antiproject/AICodingCourse/src/data/blogSeedFromResource/consulting-grade-ai-kb.ts#L83)（1 处）
- **Fast Refresh 导出混杂（1 处 warning）**：
  - [DepthLens.tsx](file:///g:/antiproject/AICodingCourse/src/website/features/blog/explorable/DepthLens.tsx#L28)：非组件常量/函数与组件混在同一文件导出。

### 3. 无数据库配置时公开只读接口返回 500（P0）
对应测试用例 **TC-051**、**TC-101**、**TC-199**：
- `GET /api/cases` 在读取静态案例的同时查询 `case_showcase_consents` 表；未配置 Postgres 时抛出 `DrizzleQueryError` 并返回 `500`，导致公开案例页无法降级展示静态案例。
- `GET /api/projects/templates` 触发 `catalogSeed` 建库查询并抛出 `500`，未回退至静态公开模板。
- 在 50 并发公开 GET 请求压测（TC-199）中，路由至上述两个接口的 10 个请求全部失败。

### 4. `/api/mcp/courseware` 模块 ID 大小写与前缀不一致（P0）
对应测试用例 **TC-071**：
- [curriculumService.ts](file:///g:/antiproject/AICodingCourse/src/server/services/curriculumService.ts#L38-L40) 中 `isFreeTrialModule` 严格判断 `moduleId === "m1"`。
- 当调用方传入 `m01` 或 `M1` 时，匿名访问 `/api/mcp/courseware?moduleId=m01` 返回 `403`，与讲义目录 `m01-intent-blueprint` 及前端常用标识 `M1` 不一致。

### 5. 未匹配 `/api/*` 路径返回 HTML 404 且 `/api/auth/me` 耗时偏高（P1）
- **TC-014**：请求 `GET /api/non-existent-endpoint` 时，返回了 Express 默认 `text/html; charset=utf-8` 的 404 页面，而非统一的 JSON 错误结构（如 `{ error: "Not Found" }`）。
- **TC-031/033**：无凭证请求 `GET /api/auth/me` 耗时约 `3469 ms` 才返回 `401`，需排查是否受冷启动初始化或多余中间件阻塞影响。

### 6. 前端构建产物体积告警（P2）
执行 `npm run build` 时 Vite 提示部分产物超过 500 KB：
- `dist/assets/three-CSm7mAip.js`：`538.24 kB`（gzip `133.29 kB`）
- `dist/assets/reveal-BIwqc9oa.css`：`629.01 kB`（gzip `442.29 kB`）
- `dist/assets/blogPosts-C3bkxx2u.js`：`277.96 kB`（gzip `114.18 kB`）

---

## 三、后续优化建议（按优先级排序）

### P0：已完成修复
1. **语法与 ESLint 错误清零**：已清理未使用变量与多余 `\$` 转义，拆离 `DepthLens.tsx` 非组件导出，并支持 `BlogEvidenceType` 中的 `"case_study"`；`npm run lint` 与 `tsc --noEmit` 均已 0 报错通过。
2. **Walking Skeleton 公开接口无库降级**：已为 `GET /api/cases`、`GET /api/projects/templates`、`GET /api/kb/approved-additions`、`GET /api/blueprints`、`GET /api/blueprints/:moduleId` 与 `GET /api/catalog` 补充静态数据降级回退。
3. **模块 ID 统一归一化**：已新增 `normalizeModuleId`，使 `m1`、`M1`、`m01`、`M01` 在 `isFreeTrialModule`、`/api/mcp/courseware` 与 `/api/blueprints/:moduleId` 中保持一致。
4. **`/api/*` JSON 404 与鉴权耗时优化**：已挂载 `/api` JSON 404 兜底处理器，并在 `auth.ts` 对非标准 JWT 快速拒绝，将 `GET /api/auth/me` 畸形令牌拦截耗时从 8.6s 降至 3ms 级。

### P1：近期补强（接口健壮性与测试覆盖）
5. **补齐测试数据库与 Playwright E2E**：在本地或 CI 中接入测试用 Postgres 实例（配合 `.env.test`），并补充 Playwright 用例覆盖 [SYSTEM_TEST_CASES_200.md](file:///g:/antiproject/AICodingCourse/docs/SYSTEM_TEST_CASES_200.md) 与 [SYSTEM_TEST_CASES_COMPLETENESS_150.md](file:///g:/antiproject/AICodingCourse/docs/SYSTEM_TEST_CASES_COMPLETENESS_150.md) 中的浏览器交互、OTP 登录流程与计费 Webhook 场景。

### P2：性能与工程体验提升
6. **前端分包瘦身**：`three` 已在 `vite.config.ts` 拆分为独立懒加载 chunk；后续可进一步将 `reveal.js` 样式与博客正文内容按路由拆离，降低单包体积。
7. **自动化门禁**：已在 `package.json` 串联 `npm run verify`（`typecheck` + `lint` + `check:copy` + `test`），与 `.github/workflows/dod-check.yml` 保持一致。
