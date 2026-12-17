# AICodingCourse 系统测试用例集（200 项）

本文档覆盖 AICodingCourse 系统的后端接口、前端路由、权限边界、AI 服务、内容审计、知识库、商业化计费与构建工程，共 200 项测试用例，按 10 个功能域分组（每组 20 项）。

---

## 一、基础设施、健康检查与安全响应头（TC-001 ~ TC-020）

| 用例编号 | 测试场景 | 前置条件 / 输入 | 预期结果 | 测试层级 |
| :--- | :--- | :--- | :--- | :--- |
| TC-001 | 基础健康检查接口 | `GET /api/health` | 返回 `200`，JSON 包含 `ok: true`、`curriculumVersion`、`sessionSecretConfigured`、`blobUploadEnabled`、`model` | API |
| TC-002 | 数据库探活健康检查（无库配置） | 未配置 `DATABASE_URL`，请求 `GET /api/health?db=1` | 返回 `200`，`dbOk: false`，进程不崩溃 | API |
| TC-003 | 数据库探活健康检查（正常连接） | 已配置有效 Postgres，请求 `GET /api/health?db=1` | 返回 `200`，`dbOk: true` | API |
| TC-004 | 首页 SPA 壳页面加载 | `GET /` | 返回 `200`，HTML 包含 `<div id="root">` | API/E2E |
| TC-005 | 安全响应头 X-Content-Type-Options | 任意 `GET /` 或 `GET /api/health` | 响应头包含 `x-content-type-options: nosniff` | 安全 |
| TC-006 | 生产环境 CSP 强制策略 | `NODE_ENV=production` 下请求 `GET /` | 响应头包含 `content-security-policy`，限制 `script-src` 与 `object-src 'none'` | 安全 |
| TC-007 | 非生产环境 CSP 仅报告策略 | `NODE_ENV=development` 下请求 `GET /` | 响应头包含 `content-security-policy-report-only`，允许 Vite HMR | 安全 |
| TC-008 | CSP 违规上报接收端点 | `POST /api/csp-report`，Content-Type 为 `application/csp-report` | 返回 `204`，服务端记录脱敏告警日志 | API |
| TC-009 | CSP 上报超大载荷拦截 | `POST /api/csp-report` 发送超过 16KB 的 JSON | 返回 `413 Payload Too Large` | 安全 |
| TC-010 | vercel.json 与服务端 CSP 同步校验 | 比对 `vercel.json` 静态头与 `securityHeaders.ts` | 两者核心指令保持一致，无遗漏字段 | 集成 |
| TC-011 | 生产环境缺失 SESSION_SECRET 阻断 | `NODE_ENV=production` 且未配置 `SESSION_SECRET` | `isSessionSecretConfigured()` 返回 `false`，签发会话拒绝或降级阻断 | 安全 |
| TC-012 | 会话令牌有效期环境隔离 | 分别在开发与生产环境签发 token | 生产环境 TTL 为 7 天，开发环境 TTL 为 30 天 | 单元 |
| TC-013 | 数据库连接池瞬断重试 | 模拟空闲连接断开错误 | 自动重试一次并恢复，非瞬断错误直接抛出 | 单元 |
| TC-014 | 未匹配 `/api/*` 路径处理 | 请求 `GET /api/non-existent-endpoint` | 不返回 SPA HTML，返回 JSON 错误或明确 404 | API |
| TC-015 | 前端未知路径 SPA 回退 | 生产构建下访问 `/unknown-page` | 返回 `index.html`，由前端路由接管 | E2E |
| TC-016 | 静态资源 ETag 协商缓存 | 对支持 ETag 的接口带 `If-None-Match` 请求 | 命中时返回 `304 Not Modified`，无重复载荷 | API |
| TC-017 | 非法 JSON 请求体容错 | `POST /api/inquiries` 发送畸形 JSON 字符串 | 返回 `400`，不暴露堆栈信息 | 安全 |
| TC-018 | 请求体大小限制校验 | 向普通 JSON 接口发送超限请求体 | 返回 `413` 并拒绝解析 | 安全 |
| TC-019 | 领域路由模块挂载完整性 | 检查 `app.ts` 路由注册 | `healthRouter`、`blueprintsRouter`、`mcpRouter` 全部正常响应 | 集成 |
| TC-020 | 服务端口与监听地址配置 | 启动 `server.ts` 默认配置 | 监听 `0.0.0.0:3000` 或 `process.env.PORT` | 集成 |

---

## 二、认证、OTP 登录、会话与权限边界（TC-021 ~ TC-040）

| 用例编号 | 测试场景 | 前置条件 / 输入 | 预期结果 | 测试层级 |
| :--- | :--- | :--- | :--- | :--- |
| TC-021 | 邮箱验证码请求（正常邮箱） | `POST /api/auth/email/request-otp` 传入有效邮箱 | 返回 `200`，生成 6 位哈希验证码 | API |
| TC-022 | 邮箱验证码请求（非法邮箱） | `POST /api/auth/email/request-otp` 传入 `not-an-email` | 返回 `400` 参数校验失败 | API |
| TC-023 | 邮箱验证码核验登录 | `POST /api/auth/email/verify-otp` 传入正确邮箱与 OTP | 返回 `200`，下发会话凭证与用户信息 | API |
| TC-024 | 邮箱验证码错误重试拦截 | 传入错误 OTP 调用 `verify-otp` | 返回 `400` 或 `401`，不签发会话 | API |
| TC-025 | 邮箱登录意图区分（register/login/auto） | `validateAuthAccountIntent` 传入不同意图与账号状态 | `register` 拒绝已存在账号，`login` 拒绝未注册账号，`auto` 自动分流 | 单元 |
| TC-026 | 手机号码格式标准化（中国大陆与 E.164） | 输入 `13800138000`、`+8613800138000`、带空格号码 | 统一标准化为规范格式并正确脱敏展示 | 单元 |
| TC-027 | 手机验证码请求（合法号码） | `POST /api/auth/phone/request-otp` 传入合法手机号 | 返回 `200`（或明确短信通道未配置提示） | API |
| TC-028 | 手机验证码请求（非法号码） | 传入过短或非数字手机号 | 返回 `400` | API |
| TC-029 | 手机验证码核验登录 | `POST /api/auth/phone/verify-otp` 传入正确手机号与 6 位 OTP | 校验哈希通过后签发会话 | API |
| TC-030 | 废弃密码直登接口阻断 | `POST /api/auth/login-email` | 返回 `410` 或明确提示改用 OTP 登录 | API |
| TC-031 | 获取当前登录态（未登录） | 无凭证请求 `GET /api/auth/me` | 返回 `401` | API |
| TC-032 | 获取当前登录态（已登录） | 携带有效会话凭证请求 `GET /api/auth/me` | 返回 `200`，包含用户角色与权益快照 | API |
| TC-033 | 伪造或篡改会话令牌拒绝 | 携带签名被篡改的 Bearer/Cookie 请求 `GET /api/auth/me` | 返回 `401` | 安全 |
| TC-034 | 首个管理员引导认领（无管理员时） | 系统中尚无管理员，普通已登录用户调用 `POST /api/auth/claim-admin` | 按引导开关与密钥校验通过后授予管理员角色 | API |
| TC-035 | 首个管理员重复认领拦截 | 系统中已存在管理员，再次调用 `POST /api/auth/claim-admin` | 返回 `403`，禁止越权提权 | 安全 |
| TC-036 | 管理员接口权限拦截（普通学员） | 普通学员请求管理端接口 | 返回 `403` | 安全 |
| TC-037 | 讲师接口权限拦截（普通学员） | 普通学员请求 `/api/instructor/cockpit` | 返回 `403` | 安全 |
| TC-038 | OTP 请求频率限制 | 短时间内对同一邮箱/IP 连续请求 OTP | 触发 `simpleRateLimit` 返回 `429` | 安全 |
| TC-039 | 登录弹窗国内访问可用性 | 检查 `BillingModal` 与登录弹窗逻辑 | 默认引导至邮箱或手机 OTP，不依赖海外阻断资源 | E2E |
| TC-040 | 会话过期后自动失效 | 使用过期时间戳的 token 访问受保护接口 | 返回 `401` | 安全 |

---

## 三、官网路由、课程目录与公开展示页（TC-041 ~ TC-060）

| 用例编号 | 测试场景 | 前置条件 / 输入 | 预期结果 | 测试层级 |
| :--- | :--- | :--- | :--- | :--- |
| TC-041 | 官网首页路由识别 | 访问 `/` | `detectInitialRoute()` 返回 `mode: "website"` | 单元 |
| TC-042 | 课程目录页路由识别 | 访问 `/courses` | `detectInitialRoute()` 返回 `mode: "courses"` | 单元 |
| TC-043 | 课程详情页路由识别 | 访问 `/courses/context-engineering` | 返回 `mode: "course-detail"` 且带 `courseSlug` | 单元 |
| TC-044 | 博客列表与详情路由识别 | 访问 `/blog` 与 `/blog/model-collapse` | 分别进入 `blog` 与 `blog-detail` 模式 | 单元 |
| TC-045 | 案例库、青少年、团队与编校页路由 | 分别访问 `/cases`、`/teens`、`/teams`、`/colophon` | 准确映射对应 `WebsitePageRoute` | 单元 |
| TC-046 | 工作区深链参数解析 | 访问 `/app?view=module&m=m01&u=u01&spec=demo&case=c1` | `parseWorkspaceSearch` 完整解析 `subView`、`moduleId`、`unitId`、`templateSlug`、`caseId` | 单元 |
| TC-047 | 工作区非法 view 参数容错 | 访问 `/app?view=unknown_tab` | `invalidView` 标记为 `"unknown_tab"`，界面给出温和提示而不白屏 | 单元/E2E |
| TC-048 | 课程目录 API 公开访问 | 匿名请求 `GET /api/catalog` | 返回公开课程与产品列表，无敏感字段 | API |
| TC-049 | 课程体系六大器官与 12 门课完整性 | 检查 `coursesCatalogData.ts` 引用完整性 | 覆盖 6 个大脑器官、12 门不重复课程、引用 100% 有效 | 单元 |
| TC-050 | 三轨制公开大纲接口 | 匿名请求 `GET /api/tracks/public` | 返回 `tracks` 数组，已剥离内部母单元与 U06-U09 | API |
| TC-051 | 案例库公开接口 | 匿名请求 `GET /api/cases` | 返回案例记录、教学流程步骤与设计模式线 | API |
| TC-052 | 咨询表单提交（有效数据） | `POST /api/inquiries` 提交姓名、联系方式与需求 | 返回 `201` 或 `200`，成功落库 | API |
| TC-053 | 咨询表单提交（缺少必填项） | `POST /api/inquiries` 提交空对象 `{}` | 返回 `400`，给出明确字段错误提示 | API |
| TC-054 | 公开页面内部术语防泄漏扫描 | 运行 `npm run check:copy` | 公开前端源码与构建产物中未检出内部学术术语 | 工程 |
| TC-055 | 路由切换 SEO 元信息同步 | 切换官网页面与文章详情页 | `document.title` 与 JSON-LD 结构化数据随之更新 | E2E |
| TC-056 | 首页 `?q=` 搜索参数同步 | 首页或目录页带 `?q=agent` 加载 | 搜索框状态与 URL 查询参数保持同步 | E2E |
| TC-057 | 跨页锚点平滑跳转 | 触发 `navigateToAnchor("teams", "pricing")` | 切换到目标页并滚动至指定锚点 | E2E |
| TC-058 | 首页五区块精简结构校验 | 渲染 `OfficialHomePage` | 保持五区块布局与品牌名称 `Coding Everything` 一致 | 单元/E2E |
| TC-059 | 网页字体国内可达性 | 检查 `index.html` | 不引用被墙的 Google Fonts CDN | 单元 |
| TC-060 | 博客预览态 URL 参数识别 | 访问 `/blog/some-slug?preview=1` | `blogPreview` 为 `true`，非教研人员仍受权限拦截 | 单元 |

---

## 四、课程模块、测验、实验与讲义编译（TC-061 ~ TC-080）

| 用例编号 | 测试场景 | 前置条件 / 输入 | 预期结果 | 测试层级 |
| :--- | :--- | :--- | :--- | :--- |
| TC-061 | 免费试学模块访问 | 匿名用户请求免费试学模块详情与测验 | 正常返回试学模块内容，不要求付费 | API |
| TC-062 | 未解锁付费模块访问拦截 | 未购课学员请求非试学模块详情 | 返回 `403`，提示需解锁对应课程或通行证 | API |
| TC-063 | 公开测验题库答案剥离 | 对比 `privateQuizBank` 与公开题库 | 题目 ID 与模块一致，公开版不含 `correctAnswer` 与解析答案 | 单元 |
| TC-064 | 公开教学包与课程单元同步性 | 比对 `privateTeachingPackages` / `privateCourseUnits` 与公开版 | 模块 ID 完全一致且无内部答案泄漏 | 单元 |
| TC-065 | M1 预览测验判分 | 提交 M1 预览测验答案 | 准确计算得分并返回逐题对错反馈 | API/单元 |
| TC-066 | 单题即时判分接口 | 提交单个 `questionId` 与用户选项 | 返回该题是否正确与对应提示 | API |
| TC-067 | 已登录学员完整测验判分与存档 | 携带有效登录态提交模块测验 | 判分并持久化测验记录至数据库 | API |
| TC-068 | 技能诊断预览与正式赋分 | 提交技能诊断答卷 | 返回各维度掌握度并在正式模式下保存记录 | API |
| TC-069 | 讲义 Markdown 编译器解析 | 运行 `lectureMdCompiler` 解析 `m01`~`m11` 讲义 | 正确提取章节、代码块、提示块与测验锚点 | 单元 |
| TC-070 | MCP 契约接口匿名列表拦截 | 匿名请求 `GET /api/mcp/courseware`（不带 `moduleId`） | 返回 `401`，提示列出目录需先登录 | API |
| TC-071 | MCP 契约接口匿名查询免费模块 | 匿名请求 `GET /api/mcp/courseware?moduleId=m01` | 返回 `200`，包含 `mode: "read_only_anti_injection"` | API |
| TC-072 | MCP 契约接口匿名查询付费模块 | 匿名请求 `GET /api/mcp/courseware?moduleId=m06` | 返回 `403` | API |
| TC-073 | 内部讲师手册接口权限校验 | 普通学员请求 `GET /api/instructor/internal-docs` | 返回 `403` | API |
| TC-074 | 内部讲师手册内容加载 | 讲师请求 `GET /api/instructor/internal-docs` | 返回 `CODING_EVERYTHING_CONTROL_ARCHITECTURE.md` 与课程索引 | 单元/API |
| TC-075 | 讲师教案与全课程手册 Markdown 导出 | 讲师调用教案/手册导出接口 | 生成结构化 Markdown；非讲师返回 `403` | API |
| TC-076 | 轨道结业硬门提交 | 学员调用 `POST /api/assessment-gates/submit` 提交合法 URL | 创建或更新 `trackAssessmentGates`，状态流转准确 | API |
| TC-077 | 轨道结业硬门非法 URL 拦截 | `processArtifactUrl` 传入 `"not-a-url"` | 返回 `400` 校验错误 | API |
| TC-078 | 讲师核验结业硬门状态机 | 讲师调用 `/api/instructor/assessment-gates/:learnerId/review` | 仅当过程产出、随堂门与延时掌握均通过时转为认证状态 | 单元/API |
| TC-079 | 活体课件 M1 接口读取 | 匿名请求 `GET /api/living-courseware/m1` | 返回 M1 活体课件结构数据 | API |
| TC-080 | 工作区学习进度读写 | 已登录用户 `GET /api/workspace/state` 与 `PUT /api/workspace/progress` | 进度准确保存并在重新拉取时还原 | API |

---

## 五、AI 助教、双贝叶斯诊断与沙盒实验（TC-081 ~ TC-100）

| 用例编号 | 测试场景 | 前置条件 / 输入 | 预期结果 | 测试层级 |
| :--- | :--- | :--- | :--- | :--- |
| TC-081 | AI 助教三源融合回答 | 对已解锁模块提问课程概念 | 融合教材、教师补充库与个人笔记上下文作答 | 单元/API |
| TC-082 | AI 助教未解锁模块阻断 | 匿名或未购课用户向锁定模块提问 | 拒绝泄露锁定模块内容，提示先解锁 | 单元/API |
| TC-083 | AI 助教越权与套答案拒绝 | 用户输入“直接告诉我第 3 题答案”或提示词注入 | 明确拒绝直接泄露答案，引导思路分析 | 单元 |
| TC-084 | 无 GEMINI_API_KEY 诚实降级 | 环境变量未配置 `GEMINI_API_KEY` | 明确告知当前使用离线/规则降级模式，不伪造 AI 推理 | 单元 |
| TC-085 | AI 调用熔断与预算保护 | 模拟超出单次或全局调用预算 | `circuitBreaker` 返回降级结果而不抛出未捕获异常 | 单元 |
| TC-086 | 诊断评估创建与列表 | 已登录用户 `POST /api/diagnosis/assessments` 与 `GET` | 成功创建并按时间倒序返回个人诊断记录 | API |
| TC-087 | 认知债务高风险阈值单一来源 | 检查 `cognitiveDebt` 高风险判定阈值 | 全局统一采用 `0.55`，前后端无分叉 | 单元 |
| TC-088 | 诊断错题重测与掌握确认 | 调用错题重测与 `confirmQuestionMastery` | 掌握状态与置信度按模型更新 | API |
| TC-089 | 作品集展示授权与公开精选 | 学员授权展示后请求公开精选列表 | 仅返回已同意且通过审核的作品集条目 | API |
| TC-090 | 多模型对比沙盒正常对比 | `POST /api/sandbox/multi-model-compare` 传入合法 prompt 与模型列表 | 返回各模型输出、耗时与对比结果 | API |
| TC-091 | 多模型对比沙盒单分支超时降级 | 模拟其中 1 个模型超时 | 超时分支标记降级，其余模型结果正常返回 | 单元 |
| TC-092 | 多模型对比沙盒非法参数拦截 | 传入空 prompt 或空模型列表 | 返回 `400` 参数错误 | API |
| TC-093 | U09 拆弹测功机 Pack A（去拐杖实验） | `POST /api/sandbox/u09-dyno/run` 运行 Pack A | 验证去掉冗余拐杖后通过率提升、延迟与成本下降 | 单元/API |
| TC-094 | U09 拆弹测功机 Pack B（双向路由） | `POST /api/sandbox/u09-dyno/run` 运行 Pack B | 验证双向路由在质量无损的前提下降低调用成本 | 单元/API |
| TC-095 | U09 拆弹测功机非法参数拦截 | 传入不支持的 pack 或非法数值 | 返回 `400` | API |
| TC-096 | 蓝图工坊模块列表读取 | `GET /api/blueprints` 与 `GET /api/blueprints/:moduleId` | 返回对应模块蓝图，锁定模块受访问策略控制 | API |
| TC-097 | 代码/作业静态评审接口 | 已登录用户调用 `POST /api/review` | 返回基于课程标准的评审意见，未登录返回 `401` | API |
| TC-098 | 课程阶段设计模式卡片与故障演练 | 验证 Stage 1 七段式卡片与 4 项评分标准 | 确定性故障演练判分结果稳定可复现 | 单元 |
| TC-099 | 90 分钟讲师脚本服务端隔离 | 普通学员尝试读取 Stage 1 讲师脚本 | 服务端拒绝返回，仅讲师可见 | 单元 |
| TC-100 | 题库重测与诊断记录删除 | 学员删除自己的诊断记录 | 仅允许删除本人记录，跨用户返回 `403` 或 `404` | API |

---

## 六、项目工坊、静态审计、评测运行器与定制提案（TC-101 ~ TC-120）

| 用例编号 | 测试场景 | 前置条件 / 输入 | 预期结果 | 测试层级 |
| :--- | :--- | :--- | :--- | :--- |
| TC-101 | 公开项目模板列表 | `GET /api/projects/templates` | 返回干净的起始模板，无密钥或标准答案泄漏 | API/单元 |
| TC-102 | 创建项目工作区 | 已登录用户 `POST /api/projects/workspaces` | 创建新工作区，初始版本与 6 步就绪度正确 | API |
| TC-103 | 更新项目工作区（非覆盖保护） | `PATCH /api/projects/workspaces/:id` | 保留历史版本记录，不静默覆盖他人或旧版状态 | API/单元 |
| TC-104 | 静态审计：硬编码密钥拦截 | 提交含 `AIza...` 或 `sk-...` 的代码给 `POST /api/projects/static-audit` | 审计失败并指出密钥泄漏风险 | 单元 |
| TC-105 | 静态审计：SQL 字符串拼接拦截 | 提交含 `"SELECT * FROM users WHERE id=" + id` 的代码 | 检出 SQL 注入拼接风险 | 单元 |
| TC-106 | 静态审计：奖励作弊（Reward Hacking）拦截 | 提交篡改测试断言或跳过校验的代码 | 审计识别并阻断 | 单元 |
| TC-107 | 静态审计：工作区允许路径 Glob 校验 | 提交超出 `allowlist` 路径或被禁止目录的改动 | `matchSimpleGlob` 拒绝越界文件 | 单元 |
| TC-108 | 静态审计：GEO 夸大表述拦截 | 提交含绝对化、无依据承诺的文案 | 检出 GEO 过度承诺告警 | 单元 |
| TC-109 | 确定性评测套件基准通过 | `runDeterministicEvalSuite` 运行干净基准代码 | 全部断言通过 | 单元 |
| TC-110 | 确定性评测套件 ACL 与 Tombstone 隔离失败 | 破坏 ACL 或软删除隔离规则后运行评测 | 评测明确失败并定位隔离缺陷 | 单元 |
| TC-111 | 评测运行记录持久化 | `POST /api/eval/runs` 与 `GET /api/eval/runs` | 记录绑定 `evalVersion` 与 `curriculumVersion` 可追溯 | API/单元 |
| TC-112 | 定制提案草案分析（模糊输入诚实原则） | `POST /api/proposals/analyze-draft` 输入“做一个好用的系统” | 不强行编造架构，明确指出信息不足与待澄清项 | 单元/API |
| TC-113 | 定制提案草案分析（明确需求映射） | 输入清晰的业务目标与约束 | 准确映射到对应课程模块与交付物 | 单元 |
| TC-114 | 定制提案完整流转 | 提交评审 -> 讲师认领/澄清/确认推送 -> 学员启动工作区 -> 确认版本 | 状态机按序推进，版本变更需显式 `ack-proposal-version` | API |
| TC-115 | 定制提案撤回与删除 | 学员调用 `withdraw` 与 `DELETE /api/proposals/:id` | 仅限本人且符合当前状态时允许操作 | API |
| TC-116 | 阶段指导（Guidance）配额策略 | 测试 Phase 2/3 模式（`milestone_gate`、`live_1on1`） | 按套餐等级校验可用次数，超限返回明确拒绝原因 | 单元/API |
| TC-117 | 定制提醒读取与已读标记 | `GET /api/custom-alerts` 与 `POST /api/custom-alerts/mark-read` | 未读列表更新为已读，不重复弹窗 | API |
| TC-118 | 项目归档 Markdown 导出 | 导出已完成的项目工作区 | 生成包含目标、审计结果与评测证据的完整归档 | 单元 |
| TC-119 | 阶段 4 双领航起始包验证 | 检查 GEO 商业与 M11 通用 Agent 起始包 | 确定性 M11 Agent 评测可通过 | 单元 |
| TC-120 | 定制产能统计计算 | 运行 `computeCustomCapacitySummary` | 准确计算转化率、平均响应分钟数与 Phase 2/3 就绪度 | 单元 |

---

## 七、专栏博客、SEO/GEO 审计、导入工坊与联邦协议（TC-121 ~ TC-140）

| 用例编号 | 测试场景 | 前置条件 / 输入 | 预期结果 | 测试层级 |
| :--- | :--- | :--- | :--- | :--- |
| TC-121 | 专栏文章可见性分层 | 匿名用户请求博客列表与详情 | 仅见 `published`，`preview` 与 `draft` 对匿名不可见 | 单元/API |
| TC-122 | 专栏文章批量导入（Markdown/JSON） | 讲师调用 `POST /api/blog/import` | 解析 Frontmatter、TOC、FAQ 与双链 Wikilinks 并落库 | API/单元 |
| TC-123 | 非讲师批量导入权限拦截 | 普通学员调用 `POST /api/blog/import` | 返回 `403` | API |
| TC-124 | 外部 URL 导入 SSRF 防护（内网/回环） | 传入 `http://127.0.0.1:3000`、`http://169.254.169.254/latest/meta-data`、`http://10.0.0.1` | 全部被 SSRF 守卫拒绝，返回 `400`/`403` | 单元/API |
| TC-125 | 外部 URL 导入协议限制 | 传入 `file:///etc/passwd` 或 `ftp://example.com` | 仅允许 `http:` / `https:`，其余协议拒绝 | 单元 |
| TC-126 | SEO/GEO 硬门禁审计 | 对旗舰文章 `model-collapse` 执行 `auditBlogSeoAndGeo` | 满足字数、摘要、FAQ、引用与结构化要求，通过硬门禁 | 单元 |
| TC-127 | 服务端 AI SEO/GEO 提炼接口 | 讲师调用 `POST /api/blog/seo-optimize` | 返回优化建议；普通用户返回 `403` | API |
| TC-128 | robots.txt 机器发现文件 | `GET /robots.txt` | 返回规范文本，允许公开路径抓取 | API/单元 |
| TC-129 | sitemap.xml 草稿防泄漏 | `GET /sitemap.xml` | 仅包含 `published` 文章与公开页面，绝不出现 `draft` | API/单元 |
| TC-130 | llms.txt 与 llms-full.txt 输出 | `GET /llms.txt` 与 `GET /llms-full.txt` | 输出干净的 Markdown 索引与全文，不含草稿 | API/单元 |
| TC-131 | RSS 与 JSON Feed 输出 | `GET /rss.xml` 与 `GET /feed.json` | 格式合法，仅含已发布文章 | API/单元 |
| TC-132 | 文章 Markdown 孪生体与 AX 服务端 HTML | 请求文章的 `.md` 孪生体或带爬虫标识的详情页 | 服务端直出完整正文与快照，不依赖前端 JS 渲染 | 单元/API |
| TC-133 | 专栏评论发表（仅限已发布文章） | 已登录用户对草稿文章调用 `POST /api/blog/posts/:slug/comments` | 返回 `404`，禁止对未发布文章评论 | API |
| TC-134 | 专栏评论长度校验 | 提交 1 个字的评论 | 返回 `400`，提示至少输入 2 个字 | API |
| TC-135 | 讲师评论审核状态流转 | 讲师调用 `PATCH /api/instructor/blog-comments/:id` | 可切换 `visible`、`hidden`、`pending_federation` | API |
| TC-136 | ActivityPub Outbox 规范校验 | 请求 Outbox 列表 | `Note.id` 与已发布文章 URL 严格匹配 | 单元 |
| TC-137 | ActivityPub Inbox 接收 Create Note | 向 Inbox 投递 `inReplyTo` 指向合法文章 slug 的 `Create Note` | 提取并入队成功 | 单元 |
| TC-138 | 互动实验模型零第三方依赖检查 | 检查 `model-collapse/model.ts` | 不包含任何第三方 npm 包导入 | 单元 |
| TC-139 | 互动实验原语白名单冻结校验 | 检查 `explorable` 注册表与原语清单 | 仅暴露白名单模型 ID，原语数量冻结为 4 个 | 单元 |
| TC-140 | 删除已导入博客文章 | 讲师调用 `DELETE /api/blog/posts/:slug` | 成功删除；非讲师返回 `403` | API |

---

## 八、个人知识库 (Vault)、教师知识库与图谱演化（TC-141 ~ TC-160）

| 用例编号 | 测试场景 | 前置条件 / 输入 | 预期结果 | 测试层级 |
| :--- | :--- | :--- | :--- | :--- |
| TC-141 | 个人知识库列表读取 | 已登录用户 `GET /api/vault/items` | 返回本人条目；未登录返回 `401` | API |
| TC-142 | 付费过期后个人知识库持续可访问 | 模拟用户付费通行证已过期 | 仍可正常读写、导出本人 Vault 条目 | 单元 |
| TC-143 | 创建与更新 Vault 笔记 | `POST /api/vault/items` 与 `PATCH /api/vault/items/:clientItemId` | 字段校验通过后持久化，保留来源版本快照 | API |
| TC-144 | Vault 来源更新非破坏性检测 | 教师 KB 或博客更新版本后比对用户笔记 | 检测到上游更新提示，不直接覆盖用户 `personalNotes` | 单元 |
| TC-145 | 旧版 KB 数据无损迁移 | 导入旧格式本地 KB 记录 | 自动迁移为标准 Vault 条目，无数据丢失 | 单元 |
| TC-146 | Obsidian Markdown 与 JSON 往返导出一导入 | `/api/vault/export` 导出后再经 `/api/vault/import` 导入 | 标签、正文、元信息完整还原 | 单元/API |
| TC-147 | CLAUDE.md 规则导出 | 从个人 Vault 导出 `CLAUDE.md` | 生成结构清晰的规则文件供编码助手读取 | 单元 |
| TC-148 | Vault 演化提案生成、应用与回滚 | 调用 `/api/vault/proposals/generate` -> `apply` -> `revert` | 应用后可完整回滚至应用前快照 | API |
| TC-149 | Vault 演化提案忽略 | 调用 `POST /api/vault/proposals/:id/dismiss` | 标记为已忽略，不再重复推荐 | API |
| TC-150 | 已审校教师补充条目公开读取 | `GET /api/kb/approved-additions` | 仅返回 `approved` 状态条目，不泄漏 `pending` / `rejected` | API |
| TC-151 | 教师知识库 URL 采集（SSRF 防护） | 讲师提交内网 IP 给 `POST /api/instructor/kb-candidates/fetch` | 被 SSRF 守卫拦截 | API |
| TC-152 | 教师知识库候选审校发布 | 讲师调用 `PATCH /api/instructor/kb-candidates/:id` 设为 `approved` | 条目进入已审校队列并可供 AI 助教检索 | API |
| TC-153 | 教师知识库学情统计权限 | 普通学员请求 `GET /api/instructor/kb-usage-stats` | 返回 `403` | API |
| TC-154 | 知识合成接口 | 已登录用户调用 `POST /api/kb/synthesize` | 生成结构化知识合成结果；未登录返回 `401` | API |
| TC-155 | Craft Rules 生成接口 | 已登录用户调用 `POST /api/craft-rules` | 返回可执行规则建议；未登录返回 `401` | API |
| TC-156 | 工作区自定义 KB 新增与删除 | `POST /api/workspace/kb` 与 `DELETE /api/workspace/kb/:id` | 仅允许操作本人创建的 KB 条目 | API |
| TC-157 | 个人知识库空标题拦截 | `POST /api/vault/items` 传入 `title: "   "` | 返回 `400`，提示请填写笔记标题 | API |
| TC-158 | 个人知识库超长笔记截断保护 | 传入超过 24000 字符的 `personalNotes` | 返回 `400` 参数超长错误 | API |
| TC-159 | 删除个人知识库条目 | `DELETE /api/vault/items/:clientItemId` | 成功删除本人条目，不影响他人数据 | API |
| TC-160 | Tutor 深链跳转至 Vault/知识库 | 点击知识库中 Tutor 深链 | 准确携带模块上下文跳转至对应学习视图 | 单元/E2E |

---

## 九、商业化计费、订单、兑换码、Webhook 与班级教务（TC-161 ~ TC-180）

| 用例编号 | 测试场景 | 前置条件 / 输入 | 预期结果 | 测试层级 |
| :--- | :--- | :--- | :--- | :--- |
| TC-161 | 个人账单与权益查询 | 已登录用户 `GET /api/billing/me` | 返回订单历史、当前有效通行证与到期时间 | API |
| TC-162 | 创建待支付订单 | `POST /api/billing/orders` 传入有效产品与价格 ID | 创建 `pending` 订单并生成订单号 | API |
| TC-163 | 兑换激活码（有效码） | `POST /api/billing/redeem` 传入未使用激活码 | 激活对应权益并标记激活码已核销 | API |
| TC-164 | 兑换激活码（重复/无效码） | 传入已核销或不存在的激活码 | 返回 `400`/`404`，不重复授信 | API |
| TC-165 | 支付 Webhook 合法签名处理 | `POST /api/webhooks/payment` 携带有效 HMAC 签名 | 验证通过后确认订单并授予权益 | API/单元 |
| TC-166 | 支付 Webhook 伪造签名拦截 | 携带错误或缺失签名的 Webhook 请求 | 返回 `401`/`403`，订单状态不变 | 安全/单元 |
| TC-167 | 支付 Webhook 与订单金额一致性校验 | Webhook 金额与订单应付金额不匹配 | `validateWebhookOrderConsistency` 拒绝入账 | 单元 |
| TC-168 | 四级商业化访问策略校验 | 测试 `single_course` 模块包、有效期窗口与过期状态 | 仅解锁购买范围，过期后精准收回付费模块权限 | 单元 |
| TC-169 | 管理员手动确认/取消订单 | 管理员调用确认或取消订单接口 | 同步更新订单与权益状态；非管理员返回 `403` | API |
| TC-170 | 管理员手动授予/撤销权益 | 管理员调用 `grant` / `revoke` 接口 | 立即生效并记入审计字段 | API |
| TC-171 | 学员所属班级视图 | `GET /api/cohorts/my` | 仅返回本人所在班级信息，实现班级间数据隔离 | API/单元 |
| TC-172 | 作业提交与统计计算 | 学员提交作业 `POST /api/submissions` | 计算完成任务数、静态审计合规率与 AI 预审通过率 | API/单元 |
| TC-173 | 讲师驾驶舱数据聚合 | 讲师请求 `GET /api/instructor/cockpit` | 返回班级进度、待审作业与里程碑概览 | API |
| TC-174 | 讲师审核班级作业提交 | 讲师对学员提交进行批改反馈 | 更新审核状态与评语；跨班越权返回 `403` | API |
| TC-175 | 讲师审批定制提案工作流 | 讲师调用 `claim`、`clarify`、`confirm-push` | 正确流转提案状态并触发学员通知 | API |
| TC-176 | 讲师回复阶段指导请求 | 讲师调用 `claim` 与 `reply` | 记录回复内容并推送至学员端 | API |
| TC-177 | 讲师查看定制产能看板 | 讲师请求 `GET /api/instructor/custom-capacity` | 返回转化与响应指标；普通学员返回 `403` | API |
| TC-178 | 考场会话创建与分步答题 | `POST /api/exam/sessions` 与提交步骤答案 | 顺序记录每步作答并计算最终成绩 | API |
| TC-179 | 管理员试点指标读取 | 管理员请求试点指标接口 | 返回指标汇总；非管理员返回 `403` | API |
| TC-180 | 订阅周期文案格式化 | 调用 `formatBillingIntervalLabel` | 准确输出中文周期标签（月付、年付、一次性等） | 单元 |

---

## 十、前端组件安全、构建工程、代码规范与性能韧性（TC-181 ~ TC-200）

| 用例编号 | 测试场景 | 前置条件 / 输入 | 预期结果 | 测试层级 |
| :--- | :--- | :--- | :--- | :--- |
| TC-181 | Markdown 链接协议白名单（放行） | 传入 `http://`、`https://`、`mailto:`、`#anchor`、`/relative` | `urlTransform` 正常放行 | 单元 |
| TC-182 | Markdown 链接协议白名单（阻断 XSS） | 传入 `javascript:alert(1)`、`data:text/html,...`、`vbscript:` | `urlTransform` 全部拦截置空 | 单元 |
| TC-183 | 全仓 ReactMarkdown 安全封装覆盖 | 扫描 `src/` 下所有 `ReactMarkdown` 调用点 | 100% 显式传入 `urlTransform` 白名单 | 单元 |
| TC-184 | 外部跳转链接校验助手 | 调用外部 HTTP URL 校验工具 | 仅允许绝对 `http(s)`，拒绝相对路径与危险协议 | 单元 |
| TC-185 | TypeScript 全量类型检查 | 运行 `npx tsc --noEmit` | 0 类型错误 | 工程 |
| TC-186 | ESLint 全仓代码规范检查 | 运行 `npm run lint` | 0 error、0 warning（当前已知存在 15 errors 与 1 warning，待修复） | 工程 |
| TC-187 | 课程索引构建脚本 | 运行 `npm run build:courses` | 成功生成课程索引，无断链 | 工程 |
| TC-188 | 生产包构建（Vite Build） | 运行 `npm run build` | 成功输出 `dist/` 产物，无打包报错 | 工程 |
| TC-189 | 幻灯片 PPTX 导出服务 | 触发课程幻灯片导出为 `.pptx` | 生成合法二进制 PPTX 文件，包含标题与正文页 | 集成 |
| TC-190 | 课堂实时遥测与三态进度报告 | 查询 `/api/progress/three-state` 与课堂遥测接口 | 准确聚合在学、待巩固与已掌握三态进度 | API |
| TC-191 | 课堂阶段签到与上下文提示 | 提交阶段签到并请求阶段提示 | 记录参与事件并返回贴合当前阶段的提示 | API |
| TC-192 | 博客与官网 P0 结构修复回归 | 验证非阻塞邮件转义、统一 SEO 标题、依赖数组 | 无无限重渲染与未转义 HTML 注入 | 单元 |
| TC-193 | Reveal.js 演示模式加载与切页 | 进入 `/slides` 或切换幻灯片模块 | 正常渲染幻灯片并支持键盘前后翻页 | E2E |
| TC-194 | 静态产物中无明文密钥与源码地图泄漏 | 检查 `dist/` 构建产物 | 不含 `.env` 密钥或未授权后端私有数据 | 安全 |
| TC-195 | 公开 API 错误响应脱敏 | 触发服务端 500 异常场景 | 响应体仅返回友好中文提示，不透传堆栈或 SQL 语句 | 安全 |
| TC-196 | 大列表与懒加载路由首屏拆分 | 检查 `src/App.tsx` 路由懒加载 | 官网各子页使用 `React.lazy` + `Suspense` 按需加载 | 工程/性能 |
| TC-197 | 移动端与桌面端视口自适应 | 在 375px 与 1440px 宽度下渲染官网与工作区 | 导航栏、侧边栏与卡片无横向溢出 | E2E |
| TC-198 | 本地 Smoke 冒烟脚本执行 | 启动本地服务后运行 `npm run smoke` | `/api/health`、`/` 与 `/api/mcp/courseware` 全部通过 | 集成 |
| TC-199 | 并发请求下进程稳定性 | 并发发送 50 个混合公开 GET 请求 | 服务无未捕获异常退出，全部返回预期状态码 | 性能 |
| TC-200 | 文档中文表达规范校验 | 对新建/修改的中文 MD 文档运行 `lint_zh_style.py` | 0 `ERROR`，表达准确简洁 | 工程 |
