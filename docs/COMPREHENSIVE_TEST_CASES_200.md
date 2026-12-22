# 全系统 220 项测试用例与验收基准

本文覆盖当前系统全部公开页面、工作台、API 接口、安全策略与 Vercel 预览环境，共计 **220 项测试用例**（`TC-001` 至 `TC-220`）。

---

## A. 首页六幕哲学长卷与视觉交互（`TC-001` – `TC-035`）

| 编号 | 模块 | 测试场景 | 预期结果 |
| :--- | :--- | :--- | :--- |
| TC-001 | `#hero` | 首屏视口高度检查 | 扣除 64px 导航栏后，底部控制栏（`CONTROL PLANE` 与切换开关）首屏可见 |
| TC-002 | `#hero` | 顶部按钮精简检查 | 序幕不包含「体验免费第 1 课」按钮，只保留「向下进入故事 ↓」 |
| TC-003 | `#hero` | Three.js 光纤束渲染 | 默认显示三束青/青柠/靛蓝柔光光纤与光滑圆形光子脉冲，无方块像素点 |
| TC-004 | `#hero` | 无尺度模式切换 | 点击「试试去掉 3 道尺度？」，光纤束转为 `#ff6b00` 高频扰动波，一致性跌至 `18.2%` |
| TC-005 | `#hero` | 恢复控制面模式 | 切回「代码控制面」，光纤束恢复平滑轨道，一致性回到 `99.4%` |
| TC-006 | `#hero` | 鼠标视差交互 | 在 Hero 区域移动指针，相机产生平滑微视差而不阻塞按钮点击 |
| TC-007 | `#hero` | 降级模式 | `prefers-reduced-motion: reduce` 时降级为静态文案提示，不运行动画循环 |
| TC-008 | `#hero` | 离屏暂停 | 滚动离开 Hero 视口后，`IntersectionObserver` 暂停 WebGL 渲染循环 |
| TC-009 | `#copernican-turn` | 哲学叙事展示 | 完整展示“哥白尼式转向：不是向模型祈求，而是为算力立法”段落 |
| TC-010 | `#copernican-turn` | 三场景切换 | 依次点击 `01 需求变更`、`02 跨文件扩展`、`03 复杂判断`，左右对照内容同步更新 |
| TC-011 | `#copernican-turn` | 裂屏居中对齐 | 桌面宽屏下左右两栏文案向中央立法分割线收拢，中间无过大空白 |
| TC-012 | `#copernican-turn` | 拖动立法分割线 | 左右拖动中央手柄（18%–82%），左侧裁剪宽度实时随鼠标移动 |
| TC-013 | `#copernican-turn` | 键盘无障碍拖动 | 聚焦分割线滑块按 `ArrowLeft`/`ArrowRight` 键可步进调整比例 |
| TC-014 | `#copernican-turn` | 移动端自适应 | 窄屏（`<768px`）自动切换为上下堆叠对照，无内容截断 |
| TC-015 | `#method-demo` | 滚动演化标尺 | 向下滚动第二幕时，`1px` 标尺从 `01 混沌概率` 平滑推进至 `03 有序工程` |
| TC-016 | `#method-demo` | p5 流场收敛 | 默认状态下四路流向穿过中央「理性立法门」收束为四条平行轨道 |
| TC-017 | `#method-demo` | 撤去立法门 | 点击「撤去立法门看看」，粒子脱离轨道在噪声中各自漂移 |
| TC-018 | `#method-demo` | 三柱宣言签名 | `01 代码为律`、`02 规格为界`、`03 知识为基` 右侧显示具象代码/规格签名 |
| TC-019 | `#coding-everything` | 去产品化哲学 | 文案聚焦语言与秩序、思维外骨骼、立法时代，不绑架具体课程推销 |
| TC-020 | `#coding-everything` | 几何图解联动 | 悬停或点击 `01` / `02` / `03`，右侧 SVG 几何图形旋转缩放并更新底部标注 |
| TC-021 | `#sovereign-brain` | 双链星图渲染 | 展示 8 个磨砂玻璃节点、柔光贝塞尔突触弧线与三层呼吸轨道环 |
| TC-022 | `#sovereign-brain` | 直线不穿字检查 | 节点胶囊悬浮于突触层上方，连线不穿过节点文字 |
| TC-023 | `#sovereign-brain` | 节点切换与彗尾脉冲 | 点击或悬停任意节点（如 `确定性门禁`），关联弧线亮起并沿线发射彗尾光脉冲 |
| TC-024 | `#sovereign-brain` | 打散孤立状态 | 点击「打散成孤立文件看看」，连线消失、节点转橙并提示无法自动协同 |
| TC-025 | `#long-termism` | 36 个月双曲线 | 清晰对比控制面复利曲线与每 3 个月锯齿归零的提示词曲线 |
| TC-026 | `#long-termism` | 模拟模型换代 | 点击「模拟模型换代」，时间轴步进至下一个 3 月节点并触发画布脉冲闪烁 |
| TC-027 | `#long-termism` | 三项复利引擎指标 | 规则复用率、自动拦截次数、上下文节点数随月份实时联动计算 |
| TC-028 | `#long-termism` | 暂停与手动滑块 | 点击暂停后拖动时间轴（3–36），里程碑解说文字与复利系数同步更新 |
| TC-029 | `#epilogue` | 终幕克制收尾 | 保留主讲人 `Immanuel` 署名与「阅读专栏（Blog）」「查看完整课程体系」入口 |
| TC-030 | `#epilogue` | 零硬推销检查 | 首页不包含价格表、长表单与「体验第 1 课」按钮 |
| TC-031 | 首页整体 | 横向溢出检查 | `1280px` / `1440px` / `1920px` 桌面端无横向滚动条 |
| TC-032 | 首页整体 | 顶部导航一致性 | `WebsiteNavbar` 采用黑曜石毛玻璃底色，无「免费体验 M1」按钮 |
| TC-033 | 首页整体 | 页脚入口完整性 | 页脚包含 `青少年营` 与 `团队内训` 跳转按钮 |
| TC-034 | 首页整体 | 懒加载拆包 | `HeroControlPlane3D` 独立分包并在首屏 Suspense 正常挂载 |
| TC-035 | 首页整体 | 零致命控制台报错 | 加载与交互全程无未捕获 JS 异常 |

---

## B. 专栏 Blog、阅读器与视频工作台（`TC-036` – `TC-075`）

| 编号 | 模块 | 测试场景 | 预期结果 |
| :--- | :--- | :--- | :--- |
| TC-036 | `/blog` 顶栏 | 黑曜石共享宣言头 | 展示 `#050507` 顶栏与「01 公开共享 → 02 存入外脑 → 03 二次生长」三步条 |
| TC-037 | `/blog` 卡片 | 共享知识标签 | 每张文章卡片显示 `共享知识 · 可导出 .md` 标签 |
| TC-038 | `/blog` 卡片 | 双列锚点微目录 | 卡片底部显示 2 列结构微目录，含绿点 `已验证` / 琥珀点 `新出现` 标识 |
| TC-039 | `/blog` 筛选 | 类型筛选 | 切换 `全部内容 / 图文专栏 / 视频讲解 / 专题答疑` 过滤结果准确 |
| TC-040 | `/blog` 筛选 | 体裁筛选 | 切换 `一手实证 / 工程笔记 / 常青综合` 过滤结果准确 |
| TC-041 | `/blog` 筛选 | 搜索框 `?q=` 同步 | 输入关键词后过滤生效且 URL 查询参数同步更新 |
| TC-042 | `/blog` 订阅 | 订阅入口滚动 | 点击「订阅专栏更新」平滑滚动至订阅卡片 |
| TC-043 | `/blog` 导航 | 跳转词库与经验包 | 点击「概念词库」「可挂载经验包」「打开我的知识库」跳转正常 |
| TC-044 | `/blog/:slug` | 三栏阅读布局 | 桌面端左目录、中间 `68ch` 正文、右主讲人专栏三栏并列不重叠 |
| TC-045 | `/blog/:slug` | 阅读主题切换 | 点击「切换黑曜石深色」，偏好写入 `localStorage` (`cc_blog_reading_theme`) |
| TC-046 | `/blog/:slug` | 深色正文对比度 | 黑曜石模式下 `h2/h3/p/li/strong/blockquote/table` 均为高对比浅色字 |
| TC-047 | `/blog/:slug` | 深色双侧栏适配 | 黑曜石模式下左侧 `文章导航` 与右侧 `主讲人专栏/核心概念/系统课目录` 均为 `#0B0D14` 深底 |
| TC-048 | `/blog/:slug` | 切回纸感浅色 | 点击「切换纸感浅色」，恢复 `#FAF9F6` 暖纸背景与白底卡片 |
| TC-049 | `/blog/:slug` | 阅读进度条 | 向下滚动正文，顶部 2px 进度条实时更新并在底部弹出收尾提示 |
| TC-050 | `/blog/:slug` | 核心概念正反依据 | 展开右侧栏「本文核心概念」，同时显示 `支持依据` 与 `反方边界` |
| TC-051 | `/blog/:slug` | 付费课真实目录剧透 | 右侧栏展示 M1–M14 主线、腾讯会议直播带练标识与 `/courses` 直达按钮 |
| TC-052 | `/blog/:slug` | 校准与透明声明 | 正文末尾渲染「校准记录与协同声明」区块 |
| TC-053 | `/blog/:slug` | 双链跳转 | 点击正文内 `[[概念]]` 或文章双链可检索或跳转对应文章 |
| TC-054 | `/blog/:slug` | 存进我的知识库 | 点击保存笔记，写入本地知识库并附带只读出处快照 |
| TC-055 | `/blog/:slug` | 导出 `.md` 与 Marp | 点击下载 Markdown 或 Marp Slides 生成有效文件 |
| TC-056 | `/blog/:slug` | 视频工作台渲染 | `contentType: "video"` 文章渲染 `BlogVideoWorkbench` 播放器与进度条 |
| TC-057 | `/blog/:slug` | 判断打点进度条 | 点击进度条上的章节打点圆点，同步切换当前高亮章节 |
| TC-058 | `/blog/:slug` | 章节下拉与跟随高亮 | 切换下拉选项或勾选「跟随高亮」，列表同步高亮对应条目 |
| TC-059 | `/blog/:slug` | 三视图切换 | 切换「判断与要点 / 原话金句 / 规则与代码速查」内容准确切换 |
| TC-060 | `/blog/:slug` | 时间轴直达播放 | 点击「从 XX:XX 播放」生成带 `?t=秒数` 的视频平台链接 |
| TC-061 | `/blog/:slug` | Markdown 安全白名单 | 所有 `ReactMarkdown` 实例强制经过 `safeMarkdownUrlTransform` 过滤危险协议 |
| TC-062 | `/blog/:slug` | 评论提交与保存 | 登录态下提交评论校验通过并支持将回复存入知识库 |
| TC-063 | `/blog/:slug` | 草稿访问隔离 | 未登录访问未发布草稿 slug 返回 404 或拦截提示 |
| TC-064 | `/blog/:slug.md` | 纯文本镜像 | 服务端接口返回 `text/markdown` 格式的干净文章内容 |
| TC-065 | `/rss.xml` | RSS 订阅输出 | 返回合法 XML RSS Feed，包含已发布文章列表 |
| TC-066 | `/api/blog/feed.json` | JSON Feed 输出 | 返回合法 JSON Feed，包含作者、标签与摘要 |
| TC-067 | `/llms.txt` | AI 索引声明 | 返回全站公开内容与课程索引清单 |
| TC-068 | `/concepts` | 概念词库页 | 正常加载并可按关键词筛选术语释义与边界 |
| TC-069 | `/packs` | 经验包页 | 正常加载可挂载经验包并支持查看关联文章 |
| TC-070 | `/blog` SEO | Meta 与 JSON-LD | 文章页输出 `BlogPosting`（及可选 `FAQ` / `Video`）结构化数据 |
| TC-071 | `/blog` 交互 | 复制引用与金句卡片 | 点击复制引用或金句卡片写入剪贴板并提示成功 |
| TC-072 | `/blog` 交互 | 展开演化谱系 | 点击右侧栏 `ProvenanceDrawer` 可查看版本变更记录 |
| TC-073 | `/blog` 移动 | 移动端目录折叠 | 窄屏显示内联折叠目录「文章结构目录」，点击小节平滑滚动并收起 |
| TC-074 | `/blog` 无障碍 | 表单与按钮可读性 | 所有筛选按钮、搜索框具备清晰标签与键盘焦点环 |
| TC-075 | `/blog` 性能 | 分包懒加载 | 文章详情与导入工作台独立拆包，不阻塞首页首屏 |

---

## C. 课程体系、第二外脑与渠道归因（`TC-076` – `TC-115`）

| 编号 | 模块 | 测试场景 | 预期结果 |
| :--- | :--- | :--- | :--- |
| TC-076 | `/courses` Hero | 黑曜石视觉统一 | 顶部 Hero 为 `#050507` 底色，展示 6 功能区、13 门课与已上线计数 |
| TC-077 | `/courses` Hero | 精简焦点检查 | 已移除上下多余的 3 步卡片与 `MICRO_LOOPS` 灰卡，焦点集中在蜂窝脑图 |
| TC-078 | `/courses` 脑图 | 黑曜石蜂窝质感 | 左图底色 `#080B12`，6 个外脑六边形带发光彩色描边，中心 `Coding Everything` 清晰 |
| TC-079 | `/courses` 脑图 | 莫比乌斯 3D 粒子 | `ThreeMobiusCanvas` 正常渲染 ∞ 字形粒子带且无 `THREE.Clock` 弃用警告 |
| TC-080 | `/courses` 脑图 | 悬停点击联动 | 悬停或点击任意六边形，右侧 `#0B0D14` 详情台同步更新输入输出与课程列表 |
| TC-081 | `/courses` 脑图 | 跳转课程详情 | 点击右侧列表任意专题课标题，跳转至对应 `/courses/:slug` 详情页 |
| TC-082 | `/courses` 脑图 | 定位下方卡片 | 点击「定位到下方『XX』课程卡片」平滑滚动到对应分类区域 |
| TC-083 | `/courses` 筛选 | 吸顶偏移检查 | 向下滚动时 `CoursesFilterBar` 停靠在 `top-16`（64px），不被顶部导航遮挡 |
| TC-084 | `/courses` 筛选 | 功能区与人群筛选 | 切换功能区、适合人群与「仅看已上线工作台」过滤准确 |
| TC-085 | `/courses` 筛选 | 无障碍属性检查 | 复选框 `courses-live-only` 与搜索框 `courses-search-input` 具备 `id/name/aria-label` |
| TC-086 | `/courses` 交付 | 腾讯会议与会员权益 | 清晰展示「腾讯会议直播带练」「支付宝/微信一次性年付（无自动续费）」「好友赠课」 |
| TC-087 | `/courses` 定价 | 承接 `#courses-pricing` | `#courses-pricing` 带 `scroll-mt-20`，展示三档定价卡片与起步路径 |
| TC-088 | `/courses` 归因 | URL 渠道参数捕获 | 访问 `/courses?ref=partnerA&utm_source=live&utm_campaign=q4` 自动持久化至 `localStorage` |
| TC-089 | `/courses` 归因 | 表单提交透传 | 提交咨询/登记表单时，归因标签自动拼入 `[来源:...|ref:partnerA|utm:live|camp:q4]` |
| TC-090 | `/courses` 归因 | 管理端解析兼容 | `parseInquiryAttribution` 正确拆分 `sourcePage`、`trackTab` 与正文 |
| TC-091 | `/courses` 数据 | 14 模块与 13 门课 | `courseMetrics` 与 `coursesCatalogData` 引用完整性 100% 一致 |
| TC-092 | `/courses` 数据 | 逆向关联验证 | 6 个外脑器官覆盖全部 13 门唯一课程，无孤立或重复 slug |
| TC-093 | `/courses/:slug` | 详情页加载 | 正常渲染课程大纲、前置技能、可交付产物与返回目录按钮 |
| TC-094 | `/courses` 导航 | 「学习方案」入口 | 顶部导航点击「学习方案」正确滚动至 `/courses#courses-pricing` |
| TC-095 | `/courses` 导航 | 零横向滚动条 | 桌面与移动端均无横向滚动条 |
| TC-096 | `/teens` | 青少年营隔离 | 独立展示初中/高中进阶对比、HiMCM 工作流与 4 项家长透明原则 |
| TC-097 | `/teens` | M13-Gov 合规声明 | 明确展示 `M13_GOV_SIMULATION_DISCLAIMER` 边界说明 |
| TC-098 | `/teams` | 团队内训独立页 | 覆盖 `ECE-Brain-Meeting` 等企业工程案例与团队内训入口 |
| TC-099 | 课程数据 | 公开/私有隔离 | 客户端 `src/data` 不包含测验答案、评分标准或讲师私有教案 |
| TC-100 | 课程数据 | 术语洁净度 | `scripts/check-copy.mjs` 扫描公开源码与 `dist/` 无内部学术术语泄漏 |
| TC-101 | 课程数据 | 14 模块 DAG 拓扑 | `courseCurriculum` 5 条学习路径满足拓扑序，拒绝非法环路 |
| TC-102 | 课程数据 | 22 个交互沙盘 | `courseCurriculum` 与 `labPracticeEngine` 覆盖全部 22 个实验与 DoD 校验 |
| TC-103 | 课程数据 | 双模式知识库隔离 | `TEAM_KNOWLEDGE_BASE` 与 `RUNTIME_WORKSHOP_KNOWLEDGE_BASE` 严格分离 |
| TC-104 | 课程数据 | 78 本 AI 图书索引 | `AI_BOOKS_KNOWLEDGE_BASE` 覆盖全部 73+5 本书并支持导出 |
| TC-105 | 课程数据 | GEO 合规运行库 | `runtimeKnowledgeBase` 强执行 ACL 过滤、废止文档零召回与无依据拒答 |
| TC-106 | 课程数据 | Track 01/02 序列化 | 公开序列化自动剥离 `internalMotherUnits` 并隐藏 U06–U09 |
| TC-107 | 课程数据 | Track 02 多模型沙盒 | 某分支超时时优雅降级并保留其余分支结果 |
| TC-108 | 课程数据 | Track 03 Dyno Pack A | 证明移除冗余脚手架后通过率提升、延迟下降与成本下降 |
| TC-109 | 课程数据 | Track 03 Dyno Pack B | 证明双向路由降低成本且不损失质量 |
| TC-110 | 课程数据 | 底盘熔断保护 | 预算超限时返回降级结果而不抛出未捕获异常 |
| TC-111 | 课程数据 | 教学包同步 | 公开与私有 `MODULE_TEACHING_PACKAGES` 模块 ID 一致 |
| TC-112 | 课程数据 | 测验题库同步 | 公开与私有 `MODULE_QUIZZES` 题号一致且公开版不含答案 |
| TC-113 | 课程数据 | 错题重练状态 | `buildRetryWrongAnswersState` 仅保留答对题目并定位首道错题 |
| TC-114 | 课程数据 | 认知债阈值 | 高风险阈值单一来源锁定为 `0.55` |
| TC-115 | 课程数据 | 认证状态机 | `Assessment gate` 认证状态机转换准确 |

---

## D. 案例库、AI 咨询与 FDE 评估（`TC-116` – `TC-145`）

| 编号 | 模块 | 测试场景 | 预期结果 |
| :--- | :--- | :--- | :--- |
| TC-116 | `/cases` Hero | 黑曜石视觉统一 | 顶部为 `#050507` 黑曜石视觉，展示 7 步工程实践流程 |
| TC-117 | `/cases` 筛选 | 案例领域筛选 | 按 5 类领域筛选案例卡片准确无误 |
| TC-118 | `/cases` 卡片 | 六段标准化模板 | 每张卡片清晰展示问题、方案、学员角色、交付物、验证方式与当前限制 |
| TC-119 | `/cases` 卡片 | 论文与截图快照 | 含论文链接与实证快照的卡片可跳转 `Case Studio` |
| TC-120 | `/cases` 卡片 | 一键预约 AI 咨询 | 点击「预约同款 AI 咨询 / FDE 评估」平滑滚动至 `#case-consultation` |
| TC-121 | `/cases` 预填 | 定制器上下文预填 | `ProjectIntakeWidget` 自动填入目标、交付物与推荐模块 |
| TC-122 | `/cases` 预填 | 咨询表单上下文预填 | `HomeInquiryForm` 自动切换为企业咨询并填入案例编号与 2 周原型说明 |
| TC-123 | `/cases` FDE | 服务周期与边界展示 | 明确标出 `2 周可验证原型`、`4 周控制面上线`、`源码与规格一并交付` |
| TC-124 | `/cases` 定制 | 模糊输入诚实边界 | 输入模糊需求时，确定性分析器提示补齐约束而非盲目承诺 |
| TC-125 | `/cases` 定制 | 草稿非覆盖保护 | 本地保存定制草稿不覆写已有个人知识库笔记 |
| TC-126 | `/cases` 表单 | 必填校验与冷却期 | 联系方式/内容过短提示错误；提交后触发 30 秒防刷冷却 |
| TC-127 | `/cases` 表单 | 提交回执展示 | 提交成功后展示 `InquiryReceiptNotice`（含工单号与时间） |
| TC-128 | `/cases` 分流 | 双轨隔离检查 | 青少年/家长入口与企业服务入口清晰分离 |
| TC-129 | `/cases` 数据 | 授权作品集回退 | 数据库不可用时 `/api/cases` 优雅降级返回静态授权案例 |
| TC-130 | `/cases` 索引 | 14 模块课程索引 | `CaseCurriculumMatrixSection` 正确渲染并可跳入工作台 |
| TC-131 | `/cases` 模式 | 4 个设计模式卡片 | 展示变化点提问与关联模块跳转 |
| TC-132 | `/cases` 诊断 | KeyMaster 诊断入口 | 点击「体验学习诊断档案」打开对应诊断面板 |
| TC-133 | `/cases` 模板 | 启动 Geo Evidence Lab | 点击启动项目模板正确带入 `geo-evidence-lab` |
| TC-134 | `/cases` 产能 | 转化与延迟计算 | `computeCustomCapacitySummary` 准确计算转化率与延迟分钟数 |
| TC-135 | `/cases` 状态 | 审批流状态机 | 项目定制工作流状态显式转换且可追踪 |
| TC-136 | `/cases` 导出 | 引导模式配额 | `evaluateGuidanceQuotaPolicy` 准确限制 `milestone_gate` 与 `live_1on1` 配额 |
| TC-137 | `/cases` 协作 | 协作偏好映射 | 不同背景与协作偏好正确映射推荐学习路线 |
| TC-138 | `/cases` 限流 | 服务端限流 | 咨询与草稿接口触发 DB 限流保护时不崩溃 |
| TC-139 | `/cases` 样式 | 无横向溢出 | 案例页桌面与移动端无横向滚动条 |
| TC-140 | `/cases` 性能 | 分包渲染 | `CaseLibraryPage` 独立分包并快速响应筛选 |
| TC-141 | `/cases` 标题 | 统一 SEO 标题 | 页面与各子视图 `<title>` 与 OG 元信息一致 |
| TC-142 | `/cases` 安全 | 邮件转义防注入 | 咨询通知邮件内容经过 HTML 转义与非阻塞发送 |
| TC-143 | `/cases` 权限 | 员工审核脱敏 | 公开展示仅显示 `visibility_scope === "public_sanitized"` 记录 |
| TC-144 | `/cases` 联动 | 博客跳案例预填 | 从文章详情「用本文思路做项目」带入文章上下文 |
| TC-145 | `/cases` 移动 | 表单双栏自适应 | 移动端定制器与咨询表单垂直堆叠，输入框宽度正常 |

---

## E. 学习工作台、我的知识库与直播带练（`TC-146` – `TC-185`）

| 编号 | 模块 | 测试场景 | 预期结果 |
| :--- | :--- | :--- | :--- |
| TC-146 | `/app` 导航 | 顶部标签完整性 | 包含课程目录、模块学习、案例工作室、学习诊断、Project Studio、教师课程知识库、我的知识库、直播带练与审校 |
| TC-147 | `/app` 知识库 | 头部不挤压检查 | 标题「我的知识库（笔记整理 & 项目 AI 规则导出）」全宽展示，无竖排挤压 |
| TC-148 | `/app` 知识库 | 工具栏换行不溢出 | 13 个操作按钮在卡片内部自然换行，无向右溢出边界 |
| TC-149 | `/app` 知识库 | 内联代码标签 | 描述中的 `CLAUDE.md` 渲染为 `<code>` 样式标签而非字面反引号 |
| TC-150 | `/app` 知识库 | 四视图切换 | 支持切换 `双栏笔记编辑器 / 空间画布 / 双链图谱 / 知识库体检` |
| TC-151 | `/app` 知识库 | 新建与编辑节点 | 点击「新建节点」创建本地笔记并支持即时编辑保存 |
| TC-152 | `/app` 知识库 | 网页剪藏弹窗 | 打开剪藏弹窗可输入 URL/摘录并存入知识库 |
| TC-153 | `/app` 知识库 | 索引问答 | 可基于当前知识库节点进行本地检索问答 |
| TC-154 | `/app` 知识库 | `kb-lint` 自动体检 | 检测断链、孤岛节点与缺失来源并展示问题计数角标 |
| TC-155 | `/app` 知识库 | D3 双链星图 | 在图谱视图渲染节点关系，支持拖拽与点击定位 |
| TC-156 | `/app` 知识库 | 导出 Karpathy 目录 | 导出包含 Raw / Wiki / Schema 结构的 `.zip` 包 |
| TC-157 | `/app` 知识库 | 导出 `CLAUDE.md` | 生成可直接放入代码仓库的 AI 规则 Markdown 文件 |
| TC-158 | `/app` 知识库 | 导入导出 `.md/.json` | 支持双向导入导出且不静默覆盖已有笔记 |
| TC-159 | `/app` 知识库 | 空状态文案合规 | 空库引导文案使用「积累」而非禁用词，提示清晰 |
| TC-160 | `/app` 直播带练 | 标签命名更新 | 顶部标签显示「直播带练与审校」，无传统「班级与作业」字样 |
| TC-161 | `/app` 直播带练 | 未登录引导 | 显示「登录后查看腾讯会议直播安排与项目审校记录」及登录按钮 |
| TC-162 | `/app` 直播带练 | 登录后加载 | 登录状态下加载带练营期、阶段里程碑与审校记录 |
| TC-163 | `/app` 直播带练 | 产物提交校验 | 服务端静态门禁拦截明文密钥、SQL 拼接、`.skip` 测试作弊与越界改动 |
| TC-164 | `/app` 模块学习 | M1 免费解锁 | 未登录用户可直接学习 M1 全部单元与交互沙盘 |
| TC-165 | `/app` 模块学习 | M2+ 权限门禁 | 未付费用户访问 M2+ 弹出解锁/登录引导 |
| TC-166 | `/app` 模块学习 | 幻灯片模式 | 点击「幻灯片」进入全屏 Reveal/Slide 模式并保留 `PlanPromptSandbox` |
| TC-167 | `/app` 模块学习 | 测验服务端判题 | 单题提交经由服务端接口校验，M1 预览返回解析，M2+ 按权限放行 |
| TC-168 | `/app` 模块学习 | 全文全局检索 | `/` 快捷键或顶部搜索框检索模块、单元与个人知识库（过滤讲师私有文案） |
| TC-169 | `/app` 模块学习 | 导出学习 Markdown | 离线导出学习进度与笔记为干净 Markdown |
| TC-170 | `/app` Studio | Project Studio 白名单 | 模板显示 `allowed_globs` 与 `blocked_paths` 红线限制 |
| TC-171 | `/app` 诊断 | KeyMaster 面板 | 正常渲染学习诊断档案并支持交互操作 |
| TC-172 | `/app` 教师库 | 权限隔离 | 非讲师账号无法访问或修改教师私有讲义与审校台 |
| TC-173 | `/app` 草稿 | 历史草稿迁移 | 登录后检测到本地草稿提示是否导入云端（不自动授予认证） |
| TC-174 | `/app` 导出 | 导出限流与清理 | 顶部「导出 (.md)」与「清草稿」按钮功能正常 |
| TC-175 | `/app` 移动 | 移动端工作台切换 | 窄屏下标签栏可横向滑动，不出现页面整体错位 |
| TC-176 | `/app` 离线 | 无数据库降级 | Postgres 未配置时本地模板与静态课程仍可正常体验 |
| TC-177 | `/app` 样式 | 返回官网入口 | 点击顶部「返回官网」平滑回到首页 `/` |
| TC-178 | `/app` 计数 | 疑问攻克与更新提示 | 顶部状态条正确统计总笔记数、已攻克疑问与来源更新数 |
| TC-179 | `/app` 审批 | AI 整理审批制 | AI 生成的标签与双链草案在点击「确认应用」前绝不改写原文 |
| TC-180 | `/app` 图表 | 阶段进度报告 | 支持生成阶段进度 Markdown 报告 |
| TC-181 | `/app` 规则 | 权限前过滤 | `allowedRoles` 与 `tenantId` 过滤逻辑完整 |
| TC-182 | `/app` 沙盘 | M1 课后自测 | 提交 M1 沙盒任务返回即时结构化反馈 |
| TC-183 | `/app` 账单 | 到期兜底权益 | 订阅到期后仍允许完整查看、检索与导出个人知识库 |
| TC-184 | `/app` 链接 | 外部链接安全 | 所有外部链接带 `noopener noreferrer` |
| TC-185 | `/app` 反馈 | 错题定位 | 提交测验错题后支持一键跳转到对应复盘小节 |

---

## F. 安全、CSP、Auth、API 与 Vercel 线上环境（`TC-186` – `TC-220`）

| 编号 | 模块 | 测试场景 | 预期结果 |
| :--- | :--- | :--- | :--- |
| TC-186 | 安全策略 | CSP 生产强制模式 | 生产环境下输出严格 `Content-Security-Policy`，锁死 `object-src 'none'` 与 `frame-ancestors 'none'` |
| TC-187 | 安全策略 | CSP 开发放行 | 开发环境下仅放行 Vite HMR 所需的 `unsafe-eval` 与 WebSocket |
| TC-188 | 安全策略 | Report-Only 不报升级错 | `report-only` 模式下不输出 `upgrade-insecure-requests`，控制台零该类报错 |
| TC-189 | 安全策略 | `vercel.json` 同步 | `vercel.json` 静态安全响应头与服务端 CSP 策略保持一致 |
| TC-190 | 安全策略 | CSP 违规上报 | `POST /api/csp-report` 正常接收报告并返回 `204` |
| TC-191 | 认证鉴权 | 密码哈希与校验 | `scrypt` 哈希加盐存储，使用 `timingSafeEqual` 恒定时间比对 |
| TC-192 | 认证鉴权 | Session Token TTL | 生产环境 7 天过期，开发环境 30 天过期；篡改签名立即拒绝 |
| TC-193 | 认证鉴权 | `SESSION_SECRET` 强校验 | 生产环境缺失 `SESSION_SECRET` 时 fail-closed 拒绝签发 |
| TC-194 | 认证鉴权 | 邮箱 OTP 限流 | 6 位验证码哈希校验，强制 60 秒发送冷却 |
| TC-195 | 认证鉴权 | 手机 OTP 校验 | 支持中国大陆/E.164 号段规范化、脱敏展示与验证码校验 |
| TC-196 | 认证鉴权 | 注册/登录意图分离 | `validateAuthAccountIntent` 严格区分注册、登录与自动 OTP 流程 |
| TC-197 | 计费权限 | 产品层级与有效期 | `evaluateAccessPolicy` 准确校验单课/全课/营期隔离与有效期 |
| TC-198 | 计费权限 | 管理员与 Webhook 一致性 | `evaluateAdminBootstrapCheck` 与 `validateWebhookOrderConsistency` 拦截越权与金额篡改 |
| TC-199 | 计费权限 | 账单弹窗国内可用性 | `BillingModal` 路由至邮箱/手机 OTP，不依赖海外强卡通道 |
| TC-200 | 国内访问 | 无 Google Fonts CDN | `index.html` 不引用 `fonts.googleapis.com` 或 `fonts.gstatic.com` |
| TC-201 | 数据库 | 连接池 TLS 策略 | Cloud SQL Socket 优先直连，远程 Vercel/Neon 主机启用严格 TLS |
| TC-202 | MCP 审计 | 配置密钥审计 | `auditMcpConfigJson` 检出硬编码密钥、未引用变量与格式错误 |
| TC-203 | MCP 审计 | 作用域变量放行 | 合法 `${env:...}` 配置通过 `auditMcpConfigJson` 检查 |
| TC-204 | 路由引擎 | 模块 ID 规范化 | `m1`/`M1`/`m01`/`M01` 均规范化为 `m1` 并判定为免费试学模块 |
| TC-205 | 路由引擎 | SPA 历史路由回退 | 直接访问 `/blog`、`/cases`、`/courses`、`/teens`、`/teams`、`/app` 均正常渲染 |
| TC-206 | 服务端 API | `GET /api/health` | 返回 `200 OK`，包含 `ok: true`、`curriculumVersion` 与安全响应头 |
| TC-207 | 服务端 API | `GET /api/catalog` | 返回公开课程目录 JSON |
| TC-208 | 服务端 API | `GET /api/blog/posts` | 返回已发布公开文章列表，不含未授权草稿 |
| TC-209 | 服务端 API | `GET /api/cases` | 返回案例列表与脱敏授权高亮作品 |
| TC-210 | 服务端 API | 路由模块化挂载 | `app.ts` 正确挂载全部抽离后的领域子路由 |
| TC-211 | Vercel 预览 | 构建成功状态 | 最新代码部署至 Vercel Preview 状态为 `READY` |
| TC-212 | Vercel 预览 | `/api/health` 线上实测 | `vercel curl /api/health` 返回 `200 OK` 且 `sessionSecretConfigured: true` |
| TC-213 | Vercel 预览 | `/` 首页线上实测 | `vercel curl /` 返回 `200` 且包含最新首页标题与入口脚本 |
| TC-214 | Vercel 预览 | `/blog` 线上实测 | `vercel curl /blog` 返回 `200` |
| TC-215 | Vercel 预览 | `/cases` 线上实测 | `vercel curl /cases` 返回 `200` |
| TC-216 | Vercel 预览 | `/courses` 线上实测 | `vercel curl /courses` 返回 `200` |
| TC-217 | Vercel 预览 | `/api/blog/posts` 线上实测 | `vercel curl /api/blog/posts` 返回 `200` 且为合法 JSON |
| TC-218 | Vercel 预览 | `/api/cases` 线上实测 | `vercel curl /api/cases` 返回 `200` 且为合法 JSON |
| TC-219 | 构建校验 | TypeScript + ESLint | `npm run typecheck && npm run lint` 零错误零警告 |
| TC-220 | 中文规范 | `lint_zh_style.py` | 公开页面与文档扫描结果 `0 ERROR(s)` |
