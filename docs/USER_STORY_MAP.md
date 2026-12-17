# AICodingCourse 系统用户故事地图（完整版）

本文档为 AICodingCourse 的完整用户故事地图，包含 **5 类参与者**、**6 个主干活动（Backbone）**、**18 个用户任务（User Tasks）** 与 **60 张用户故事卡（`US-001` ~ `US-060`）**，并按 **Walking Skeleton / Release 1 / Release 2 / 降级与机器泳道** 四条泳道切分。每张故事卡均绑定实际路由、接口与 [SYSTEM_TEST_CASES_200.md](file:///g:/antiproject/AICodingCourse/docs/SYSTEM_TEST_CASES_200.md) / [SYSTEM_TEST_CASES_COMPLETENESS_150.md](file:///g:/antiproject/AICodingCourse/docs/SYSTEM_TEST_CASES_COMPLETENESS_150.md) 测试用例编号。

---

## 一、全局用户故事地图结构图

```mermaid
flowchart TB
  subgraph B["主干活动流（Backbone）"]
    direction LR
    A1["1. 认知与试学<br/>官网 / 专栏 / M1 试学"] --> A2["2. 评估与定界<br/>KeyMaster 诊断 / 定制提案"]
    A2 --> A3["3. 交互学练<br/>讲义 / 测验 / 沙盒 / 助教"]
    A3 --> A4["4. 工程交付<br/>项目工坊 / 审计 / 评测"]
    A4 --> A5["5. 知识留存<br/>个人 Vault / Obsidian"]
    A5 --> A6["6. 教务、计费与生态<br/>班级 / 硬门 / 商业化 / 联邦"]
  end

  subgraph R0["泳道 0：Walking Skeleton（无数据库也可运行）"]
    direction LR
    S01["US-001~004<br/>官网/目录/案例/博客公开访问"] --> S02["US-011~012<br/>工作区入口与公开模板浏览"]
    S02 --> S03["US-021~023<br/>M1 试学/活体课件/蓝图/沙盒"]
    S03 --> S04["US-031<br/>公开项目模板静态降级"]
    S04 --> S05["US-041<br/>本地暂存与离线队列"]
    S05 --> S06["US-051~053<br/>llms.txt / sitemap / MCP m1"]
  end

  subgraph R1["泳道 1：Release 1（核心学习与商业化主线）"]
    direction LR
    S11["US-005~007<br/>邮箱/手机 OTP 登录与会话"] --> S12["US-013~016<br/>KeyMaster 诊断与 0.55 债务预警"]
    S12 --> S13["US-024~027<br/>完整测验/三源助教/解锁拦截"]
    S13 --> S14["US-032~035<br/>工作区持久化/静态审计/Eval"]
    S14 --> S15["US-042~045<br/>个人 Vault 持久化与过期保留"]
    S15 --> S16["US-054~056<br/>订单/激活码/Webhook 授信"]
  end

  subgraph R2["泳道 2：Release 2（教研协同、定制辅导与联邦）"]
    direction LR
    S21["US-008~010<br/>咨询线索与管理员首启认领"] --> S22["US-017~020<br/>定制提案分析与阶段指导"]
    S22 --> S23["US-028~030<br/>讲师内部手册/教案导出/考场"]
    S23 --> S24["US-036~040<br/>提案审批流/作品集脱敏精选"]
    S24 --> S25["US-046~050<br/>Vault 演化提案与教师 KB 采集"]
    S25 --> S26["US-057~060<br/>班级批改/三态硬门/博客导入与联邦"]
  end

  B --> R0
  R0 --> R1
  R1 --> R2
```

---

## 二、主干活动一：认知、入口与身份准入（`US-001` ~ `US-010`）

| 故事编号 | 版本泳道 | 角色 | 用户故事（做什么 + 为什么） | 对应页面 / 接口 | 验收标准与降级要求 | 关联用例 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| US-001 | Walking Skeleton | 匿名访客 | 访问官网首页、青少年页与团队页，快速理解六大器官与课程体系 | `/`、`/teens`、`/teams` | 5 区块清晰展示，无被墙字体依赖，CSP 头生效 | `TC-004`、`TC-041`、`TC-058`、`TC-059` |
| US-002 | Walking Skeleton | 匿名访客 | 浏览 12 门课程目录与详情页，按方向筛选目标课程 | `/courses`、`/courses/:slug`、`GET /api/catalog` | 12 门课引用 100% 有效，支持 `?q=` 搜索同步 | `TC-042`、`TC-043`、`TC-049`、`TC-056` |
| US-003 | Walking Skeleton | 匿名访客 | 查看公开案例库与三轨制大纲，评估课程实战深度 | `/cases`、`GET /api/cases`、`GET /api/tracks/public` | 未配置 Postgres 时 `GET /api/cases` 降级返回静态案例 | `TC-045`、`TC-050`、`TC-051` |
| US-004 | Walking Skeleton | 匿名访客 | 阅读已发布专栏文章与编校说明，校验作者方法论 | `/blog`、`/blog/:slug`、`colophon` | 仅展示 `published`，`draft`/`preview` 对匿名隐藏 | `TC-044`、`TC-060`、`TC-121` |
| US-005 | Release 1 | 访客 / 学员 | 通过邮箱 OTP 验证码注册或登录，无需记忆复杂密码 | `POST /api/auth/email/request-otp`、`verify-otp` | 区分 `register`/`login`/`auto` 意图，受限流保护 | `TC-021`~`TC-025`、`TC-038` |
| US-006 | Release 1 | 访客 / 学员 | 通过中国大陆或 E.164 手机号 OTP 登录，适配国内访问场景 | `POST /api/auth/phone/request-otp`、`verify-otp` | 自动标准化并脱敏手机号，废弃旧密码直登接口 | `TC-026`~`TC-030`、`TC-039` |
| US-007 | Release 1 | 已登录学员 | 进入系统自动恢复会话并加载个人权益快照 | `GET /api/auth/me` | 伪造或非标准 JWT 10ms 内快速返回 `401` | `TC-031`~`TC-033`、`TC-040` |
| US-008 | Release 2 | 潜在企业客户 | 在团队页或博客详情页提交咨询线索，预约企业内训或定制方案 | `POST /api/inquiries` | 校验必填字段，畸形 JSON 返回 `400` 不泄漏堆栈 | `TC-017`、`TC-052`、`TC-053` |
| US-009 | Release 2 | 教务管理员 | 在新环境无管理员时完成首个管理员引导认领 | `POST /api/auth/claim-admin` | 已有管理员后永久锁死认领入口，防止提权 | `TC-034`、`TC-035`、`TC-300` |
| US-010 | Release 2 | 已登录用户 | 通过 `/app` 深链参数直达指定模块、单元或案例视图 | `/app?view=...&m=...&u=...` | 非法 `view` 参数不白屏，弹出温和提示并回退 | `TC-046`、`TC-047`、`TC-239` |

---

## 三、主干活动二：评估、诊断与定制立项（`US-011` ~ `US-020`）

| 故事编号 | 版本泳道 | 角色 | 用户故事（做什么 + 为什么） | 对应页面 / 接口 | 验收标准与降级要求 | 关联用例 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| US-011 | Walking Skeleton | 访客 / 学员 | 进入 `/app` 工作台，按三段主线导航清晰定位当前阶段 | `/app` 顶部三段导航 | 导航清晰分组：学习诊断 / 实战留存 / 班级教务 | `TC-046`、`TC-250` |
| US-012 | Walking Skeleton | 匿名访客 | 在双贝叶斯沙盒调整先验、猜测与失误参数，直观理解诊断原理 | `DualBayesianSandboxLab` | 边界值不产生 `NaN` 或 `Infinity` | `TC-201`~`TC-204`、`TC-216` |
| US-013 | Release 1 | 学习者 | 创建 KeyMaster 诊断评估并提交错题记录，独立于课程测验存档 | `POST /api/diagnosis/assessments` | 按创建时间倒序展示，跨用户访问返回 `403`/`404` | `TC-086`、`TC-207`、`TC-211`、`TC-225` |
| US-014 | Release 1 | 学习者 | 查看认知债务指标，当风险达到 `0.55` 阈值时收到重测提醒 | `cognitiveDebt.ts` | 前后端统一使用 `0.55` 单一阈值判定 | `TC-087`、`TC-205`、`TC-206` |
| US-015 | Release 1 | 学习者 | 对薄弱题目进行重测并确认掌握，动态刷新掌握概率 | `recordQuestionReassessment`、`confirmQuestionMastery` | 仅重测通过后允许确认掌握，记录重测次数 | `TC-088`、`TC-209`、`TC-210` |
| US-016 | Release 1 | 学习者 | 使用 AI 诊断分析，未配置 API Key 时获得规则级诚实反馈 | `analyzeDiagnosticAssessmentWithAi` | 缺失 `GEMINI_API_KEY` 时明确声明降级模式 | `TC-208` |
| US-017 | Release 2 | 定制学员 | 提交自定义项目草案，系统帮助拆分目标并映射对应课程模块 | `POST /api/proposals/analyze-draft` | 模糊输入时拒绝编造架构，明确提示待补充项 | `TC-112`、`TC-113` |
| US-018 | Release 2 | 定制学员 | 将提案提交评审、显式确认讲师推送的新版本，或撤回/删除提案 | `/api/proposals/*` | 讲师推新版后需显式 `ack-proposal-version`，防覆盖 | `TC-114`、`TC-115`、`TC-334` |
| US-019 | Release 2 | 定制学员 | 按套餐配额发起阶段指导（`milestone_gate` / `live_1on1`） | `/api/guidance` | 按档位校验配额，超额返回明确提示 | `TC-116`、`TC-290` |
| US-020 | Release 2 | 定制学员 | 接收提案与指导提醒并标记已读，避免遗漏讲师反馈 | `GET /api/custom-alerts`、`mark-read` | 标记后未读计数清零，不重复弹窗 | `TC-117` |

---

## 四、主干活动三：交互学练、沙盒与 AI 助教（`US-021` ~ `US-030`）

| 故事编号 | 版本泳道 | 角色 | 用户故事（做什么 + 为什么） | 对应页面 / 接口 | 验收标准与降级要求 | 关联用例 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| US-021 | Walking Skeleton | 访客 / 学员 | 免费试学 M1 模块讲义、活体课件与蓝图工坊，先体验再决策 | `GET /api/living-courseware/m1`、`/api/blueprints/m1` | 付费模块严格返回 `403`，M1 兼容 `m1`/`m01`/`M1` | `TC-061`、`TC-062`、`TC-079`、`TC-226` |
| US-022 | Walking Skeleton | 访客 / 学员 | 在多模型对比沙盒与 U09 拆弹测功机中对比延迟、成本与拐杖删减效果 | `/api/sandbox/multi-model-compare`、`/api/sandbox/u09-dyno/run` | 单分支或全部分支超时均结构化降级，不返回 `500` | `TC-090`~`TC-095`、`TC-333` |
| US-023 | Walking Skeleton | 访客 / 学员 | 在专栏文章内体验 4 种可探索互动原语（如模型坍塌实验） | `InlineVar` / `ParamExplorer` / `CausalGraph` / `DepthLens` | 模型计算零第三方依赖，原语白名单冻结为 4 个 | `TC-138`、`TC-139` |
| US-024 | Release 1 | 已购课学员 | 阅读 `m01`~`m13` 模块讲义并同步保存学习进度与三态报告 | `GET /api/workspace/state`、`PUT /api/workspace/progress` | 进度幂等保存，三态聚合空数据不报错 | `TC-069`、`TC-080`、`TC-190`、`TC-223` |
| US-025 | Release 1 | 已购课学员 | 完成单题即时判分、模块测验与技能诊断并存档成绩 | `/api/quiz/*` | 公开题库绝对剥离标准答案与解析 | `TC-063`~`TC-068` |
| US-026 | Release 1 | 已购课学员 | 向 AI 助教提问，获得融合教材、教师补充库与个人笔记的回答 | `POST /api/tutor/ask` | 拒绝套取答案、拒绝提示词注入、不泄漏锁定模块 | `TC-081`~`TC-084` |
| US-027 | Release 1 | 已购课学员 | 切换 Reveal.js 全屏演示模式并导出 PPTX 讲义留档 | `/slides`、`pptxExportService` | 支持键盘翻页与返回原模块上下文，中文导出不乱码 | `TC-189`、`TC-193`、`TC-261`、`TC-273` |
| US-028 | Release 2 | 已购课学员 | 参与课堂实时签到、获取阶段提示并查看课堂遥测 | `classroomService` | 仅讲师可创建课堂会话，学员仅能本人签到 | `TC-191`、`TC-245`、`TC-246` |
| US-029 | Release 2 | 已购课学员 | 进入独立考场会话完成分步答题与成绩结算 | `POST /api/exam/sessions` | 严格顺序校验步骤，非法步骤号返回 `400` | `TC-178`、`TC-342` |
| US-030 | Release 2 | 讲师与助教 | 查阅内部控制面架构手册、90 分钟教案与全课程 Markdown 手册 | `GET /api/instructor/internal-docs` | 普通学员返回 `403`，内部术语不泄漏至公开前端 | `TC-054`、`TC-073`~`TC-075`、`TC-099` |

---

## 五、主干活动四：工程交付、审计与作品集（`US-031` ~ `US-040`）

| 故事编号 | 版本泳道 | 角色 | 用户故事（做什么 + 为什么） | 对应页面 / 接口 | 验收标准与降级要求 | 关联用例 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| US-031 | Walking Skeleton | 访客 / 学员 | 浏览干净的公开项目起始模板（含 GEO Lab 等），了解交付边界 | `GET /api/projects/templates` | 无 Postgres 时自动回退静态种子，不返回 `500` | `TC-101`、`TC-282` |
| US-032 | Release 1 | 学习者 | 创建并更新个人项目工作区，追踪 6 步流程就绪度 | `/api/projects/workspaces` | 保留版本历史记录，跨用户更新返回 `403`/`404` | `TC-102`、`TC-103`、`TC-287` |
| US-033 | Release 1 | 学习者 | 提交代码变动执行静态审计，拦住密钥、SQL 拼接、越界修改与作弊 | `POST /api/projects/static-audit` | 50KB 文本 200ms 内完成扫描，精确执行 Glob 白名单 | `TC-104`~`TC-108`、`TC-296`~`TC-298` |
| US-034 | Release 1 | 学习者 | 运行确定性评测套件并持久化绑定 `evalVersion` 的评测结果 | `POST /api/eval/runs`、`GET /api/eval/runs` | 验证 ACL 与 Tombstone 隔离，隔离失效立即判失败 | `TC-109`~`TC-111`、`TC-343` |
| US-035 | Release 1 | 学习者 | 调用服务端代码评审、知识合成与规则生成（`.mdc` / `AGENTS.md`） | `POST /api/review`、`POST /api/craft-rules` | 受 AI 熔断器保护，无密钥时提示使用离线模板 | `TC-085`、`TC-097`、`TC-155`、`TC-330` |
| US-036 | Release 2 | 学习者 | 将完成的项目工作区导出为完整 Markdown 交付归档 | `buildProjectArchiveMarkdown` | 包含目标、静态审计记录与评测证据 | `TC-118` |
| US-037 | Release 2 | 定制讲师 | 在教师工作台认领定制提案、发起澄清并确认推送方案 | `/api/instructor/proposals/*` | 仅讲师/助教可操作，状态机按序流转 | `TC-175` |
| US-038 | Release 2 | 定制讲师 | 认领并回复学员阶段指导请求，查看定制产能看板 | `/api/instructor/guidance/*`、`custom-capacity` | 统计转化率与响应分钟数，普通学员返回 `403` | `TC-120`、`TC-176`、`TC-177` |
| US-039 | Release 2 | 学习者 | 授权将诊断或项目作品脱敏展示至公开案例库，并可随时撤回 | `/api/portfolio/consents` | `hide_source_code` 生效，未经员工审核不公开 | `TC-089`、`TC-212`~`TC-215` |
| US-040 | Release 2 | 学习者 | 在工作区完成 Stage 1 设计模式故障演练与 Stage 4 通用 Agent 评测 | `DesignPatternPilotStudio` | 确定性故障演练与 M11 评测结果可稳定复现 | `TC-098`、`TC-119` |

---

## 六、主干活动五：个人知识库与教师知识库（`US-041` ~ `US-050`）

| 故事编号 | 版本泳道 | 角色 | 用户故事（做什么 + 为什么） | 对应页面 / 接口 | 验收标准与降级要求 | 关联用例 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| US-041 | Walking Skeleton | 访客 / 学员 | 断网时在工作区继续记笔记与保存进度，操作暂存离线队列 | `offlineQueue.ts` | 联网后按 FIFO 重放，遇 `401` 停止重试且不丢数据 | `TC-231`~`TC-233` |
| US-042 | Release 1 | 学习者 | 在阅读页通过快速笔记浮窗或 Canvas 对话台随时摘录笔记 | `VaultQuickNotePopover`、`CanvasConvoVaultView` | 自动预填当前 `moduleId` 与 `unitId` | `TC-235`、`TC-236` |
| US-043 | Release 1 | 学习者 | 增删改个人 Vault 条目，即使付费通行证过期也永久保留访问权 | `/api/vault/items` | 过期后仍可读写导出，空标题与超长文本校验拦截 | `TC-141`~`TC-143`、`TC-157`~`TC-159` |
| US-044 | Release 1 | 学习者 | 将旧版 KB 无损迁移至 Vault，并检测上游教材/博客更新而不覆盖个人笔记 | `vaultService` | 上游更新仅给提示，绝不静默覆盖 `personalNotes` | `TC-144`、`TC-145` |
| US-045 | Release 1 | 学习者 | 导出 `CLAUDE.md` 规则文件，或进行 Obsidian Markdown/JSON 往返导入导出 | `/api/vault/export`、`import` | 重复导入按 `clientItemId` 去重，支持空库与 Emoji | `TC-146`、`TC-147`、`TC-286`、`TC-339`、`TC-340` |
| US-046 | Release 2 | 学习者 | 生成个人 Vault 演化提案，按需应用、回滚或忽略 | `/api/vault/proposals/*` | 应用后保留快照，支持完整 `revert` 回滚 | `TC-148`、`TC-149` |
| US-047 | Release 2 | 讲师与助教 | 从外部 URL 采集前沿资料进入教师知识库候选队列 | `POST /api/instructor/kb-candidates/fetch` | 严格过 SSRF 守卫（拦截内网/回环/元数据地址） | `TC-151` |
| US-048 | Release 2 | 讲师与助教 | 审校候选知识条目并发布，使其同步服务于公开目录与 AI 助教 | `PATCH /api/instructor/kb-candidates/:id` | 公开接口 `/api/kb/approved-additions` 不泄漏待审条目 | `TC-150`、`TC-152` |
| US-049 | Release 2 | 讲师与助教 | 查看教师知识库学情统计，识别学员高频困惑点 | `GET /api/instructor/kb-usage-stats` | 普通学员请求返回 `403` | `TC-153` |
| US-050 | Release 2 | 学习者 | 查看已审校教师知识库并使用深链直接跳转至 Tutor 深入追问 | `CourseKnowledgeView` | 检索支持中英文过滤，Tutor 深链携带模块上下文 | `TC-160`、`TC-240` |

---

## 七、主干活动六：商业化计费、教务认证与开放生态（`US-051` ~ `US-060`）

| 故事编号 | 版本泳道 | 角色 | 用户故事（做什么 + 为什么） | 对应页面 / 接口 | 验收标准与降级要求 | 关联用例 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| US-051 | Walking Skeleton | 外部 Agent | 抓取 `robots.txt`、`sitemap.xml`、`llms.txt`、`rss.xml`、`feed.json` 与 `.md` 孪生体 | `blogDiscoveryService` | 草稿文章绝不出现在任何机器发现清单中 | `TC-128`~`TC-132`、`TC-309`~`TC-313` |
| US-052 | Walking Skeleton | 外部 Agent | 通过只读防注入 MCP 契约接口获取 M1 课程规则契约 | `GET /api/mcp/courseware?moduleId=m1` | 匿名列出目录返回 `401`，匿名查询付费模块返回 `403` | `TC-070`~`TC-072` |
| US-053 | Walking Skeleton | 运维 / 监控 | 通过健康检查与 CSP 上报接口观测服务与安全策略状态 | `GET /api/health`、`POST /api/csp-report` | 无库探活返回 `dbOk: false` 不崩溃，未匹配 API 返回 JSON `404` | `TC-001`~`TC-014` |
| US-054 | Release 1 | 学员 | 查看个人账单与当前通行证有效期，创建待支付订单 | `GET /api/billing/me`、`POST /api/billing/orders` | 敏感账单接口禁止公共 CDN 缓存 | `TC-161`、`TC-162`、`TC-349` |
| US-055 | Release 1 | 学员 | 兑换激活码解锁课程包或通行证 | `POST /api/billing/redeem` | 并发兑换同一激活码仅 1 次成功，禁止重复授信 | `TC-163`、`TC-164`、`TC-278`、`TC-326` |
| US-056 | Release 1 | 支付网关 / 管理员 | 接收支付 Webhook 核验 HMAC 签名与金额一致性，或由管理员手动确认/授信 | `POST /api/webhooks/payment`、管理端接口 | 原始字节验签、重复投递幂等、4 级策略精准控制有效期 | `TC-165`~`TC-170`、`TC-327`~`TC-329` |
| US-057 | Release 2 | 班级学员 / 讲师 | 学员在所属班级提交作业，讲师在驾驶舱按班级隔离审阅与统计 | `/api/cohorts/my`、`/api/submissions`、`/api/instructor/cockpit` | 跨班越权返回 `403`，空班级返回全零统计不报错 | `TC-171`~`TC-174`、`TC-341` |
| US-058 | Release 2 | 学员 / 讲师 | 学员提交轨道结业产出链接，讲师核验随堂门与延时掌握状态 | `/api/assessment-gates/*` | 仅过程产出、随堂门、延时掌握三项全通过才予认证 | `TC-076`~`TC-078`、`TC-218`~`TC-222` |
| US-059 | Release 2 | 讲师与助教 | 批量导入 Markdown/JSON 文章或从外部 URL 抓取文章，并过 SEO/GEO 硬门禁 | `/api/blog/import`、`import-url`、`seo-optimize` | 拦截批量超限、重定向 SSRF 与 IPv6 内网地址 | `TC-122`~`TC-127`、`TC-304`~`TC-308` |
| US-060 | Release 2 | 已登录读者 / 联邦节点 | 对已发布专栏发表互动评论或通过 ActivityPub Inbox 投递回复，由讲师审核 | `/api/blog/posts/:slug/comments`、ActivityPub | 禁止对草稿评论，Markdown 全量过 `urlTransform` 防 XSS | `TC-133`~`TC-137`、`TC-181`~`TC-183`、`TC-301`~`TC-303` |
