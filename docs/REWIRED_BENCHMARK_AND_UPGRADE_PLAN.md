# 对标 Rewired（rewired.mx / alpha.rewired.mx）的产品、视觉与商业模式升级方案

本文基于对 `https://rewired.mx/`（`/index.md`、`/manifesto.md`、`/membership.md` 与页面资源）及 `https://alpha.rewired.mx/` 入口结构的实测调研，结合 `AICodingCourse` 现有教学工作台与知识库能力，提出可落地的产品改造与商业化升级计划。

> **调研边界说明**：`rewired.mx` 全站公开页及 Markdown 镜像已完整获取；`alpha.rewired.mx/` 触发 `307` 跳转至 Clerk 登录页（支持 Google 登录），因当前环境未开启 Chrome 远程调试端口，登录后内部交互界面将在下一轮开启远程调试并登录后补充实测。

---

## 一、Rewired 实测剖析：值得借鉴的四项核心设计

### 1. 定位与哲学叙事（Manifesto 驱动）
- **核心标语**：*Where ideas get rewired. Research and community for people building and investing in AI.*
- **三段式宣言（`/manifesto`）**：
  1. **技术加速（e/acc）**：把进度赌在“更好的解释（Better Explanations）”上；
  2. **AI 共生（AI Symbiosis）**：人不被 AI 取代，只会被拒绝进化的人取代；
  3. **主权个体（Sovereignty of Capacity）**：财务独立 + 建造能力独立。
- **对本项目的启示**：我们的 `Coding Everything` 哲学（人用代码、规格与知识库驾驭模型）与“主权个体”高度契合，但首页缺少一张**独立且可分享的“工程宣言页（/manifesto）”**作为理念入口与口碑传播锚点。

### 2. AI 原生内容分发（`/index.md` 镜像 + Liquid Glass 视觉风格）
- **技术实测**：`rewired.mx` 的每个页面都在 `<head>` 中声明 `<link rel="alternate" type="text/markdown" href="/index.md"/>`，所有核心页面（`/index.md`、`/manifesto.md`、`/membership.md`）均可直接返回干净 Markdown，天然适配 AI 爬虫与个人知识库剪藏。
- **视觉与字体**：采用 `Bebas Neue`（高冲击力展示标题）+ `Manrope`（现代无衬线正文）+ `Space Mono`（等宽标签与数据）+ `Noto Sans SC`（中文混排），搭配 `liquid-glass-pill` 磨砂胶囊与光纤纹理底图（`wires-mobile.webp`）。

### 3. `alpha.rewired.mx` 的六模块研究工作台心智模型
从 `rewired.mx/index.md` 披露的 Alpha 入口结构可见，其将内容消费拆分为 6 个可回溯的知识单元：
1. **Conviction（信念演进）**：追踪一个判断的演化过程，同时展示支持证据与反方论据（Counter-case）；
2. **Flashes（快讯 + 原文并排）**：AI 动态解读与原始信源并列展示；
3. **Markets（情绪 vs 硬数据）**：将市场情绪与硬指标对照追踪；
4. **In & Out（溯源账本）**：把一条公开发表的判断反向追溯到“读了什么 → 学到什么 → 发布了什么”；
5. **Weekly（每周一篇深度长文）**：高信噪比免费漏斗入口；
6. **Lives（直播/音视频笔记直达时间轴）**：从笔记点击直接跳到视频对应时间点。

### 4. 三层商业模式与“三期试读”转化漏斗（`/membership.md`）

| 档位 | 定价 | 包含权益 | 转化与留存机制 |
| :--- | :--- | :--- | :--- |
| **Free** | `$0` 永久 | Weekly 长文 + Lives 回放与笔记 | “先看三期，如果第三期没有让你停下来重新审视某个判断，就不必留下” |
| **Standard** | `$199/年`（原价 `$299`） | Free 全部 + 每日简报 + Conviction / In & Out + 线上 Workshop 免费 + 线下 50% 折扣 + 同期群讨论 | 支持 Stripe 自动续订 **与支付宝一次性年付（不自动扣费）** |
| **Premium** | `$499/年`（原价 `$699`） | Standard 全部 + 市场快讯 + Rewired Index 因果链研究报告 + Index Dashboard | 面向高净值研究者与投资人 |

**三个高转化设计细节**：
1. **前 100 名付费会员编号实体/数字 VIP 卡**：绑定线下活动与限定特权，制造早期稀缺感；
2. **邮件赠送会员（Gift a membership）**：允许老会员按邮箱为朋友购买赠送；
3. **全球城市线下 Meetup（Luma）**：Palo Alto / Vancouver / Hong Kong / Shanghai / Tokyo 小型问答聚会，把线上内容转为高信任线下社群。

---

## 二、AICodingCourse 更新建议与对比缺口

1. **首页与理念层（不单设 `/manifesto`，直接改版当前首页）**：
   - 把 **Coding Everything 三段式宣言（01 代码为律 / 02 知识为基 / 03 人机共生）** 直接融入首页核心视觉区，结合 Three.js、CSS3 3D 与生成式流场表现“用代码驾驭概率”。
   - 原本铺在首页的长篇案例介绍与详细课程说明，统一迁移到 `/cases` 与 `/courses` 页面，首页只留高对比视觉与直达入口。
2. **专栏与产品工作台层**：
   - 借鉴 **Conviction（正反证据对照）** 与 **In & Out（输入 → 提炼 → 产出溯源）**，在个人知识库与专栏卡片中强化“支持证据 / 反方边界 / 原始来源”三栏结构；
   - 借鉴 `rewired.mx` 的 **全站页面 `.md` 镜像**，除博客详情 `/blog/:slug.md` 外，为首页、课程总览与宣言页补充 `<link rel="alternate" type="text/markdown">` 与 `/llms.txt` 联动。
3. **商业化与支付体验层**：
   - 保留现有梯度的同时，明确标注 **“支付宝一次性年付（无自动续费）”** 消除国内用户对自动扣款的顾虑；
   - 增设 **“早期创始会员编号卡（前 100 名）”** 与 **“好友赠课兑换码”**；
   - 将“免费第 1 课 30 分钟全景体验 + 3 篇代表作试读”做成明确的转化承诺（类似 *Read three issues. Then decide.*）。
4. **视觉与现代感层**：
   - 在首页与导航区引入轻量玻璃态胶囊标签（`backdrop-blur` + 细边框）与更克制的等宽数据角标，延续当前浅色高对比专业基调的同时提升现代科技感。

---

## 四、补充深挖：视觉 Token、路由边界与会员状态机

基于对 `rewired.mx` 样式表与 `alpha.rewired.mx` 路由树的进一步实测，提炼出四项可直接复用的工程细节：

1. **双域名 SEO 隔离与字体分工**
   - 公开营销站（`rewired.mx`）：允许搜索引擎收录，使用 `Bebas Neue`（展示大标题）+ `Manrope`（正文）+ `Space Mono`（等宽标签）+ `Noto Sans SC`（中文混排）。
   - 会员工作台（`alpha.rewired.mx`）：显式输出 `<meta name="robots" content="noindex, nofollow"/>`，切换为 `Geist Variable` + `Geist Mono Variable` 与深浅双色自适应（`#111111` / `#f0f0f0`）。
2. **`alpha.rewired.mx` 完整 10 个路由模块**
   - 除首页披露的 `conviction`、`daily`、`inout`、`lives`、`market`、`weekly` 外，还包含 `preview`（试读预览）、`watchlist`（个人关注追踪）、`share`（卡片分享）与 `settings`（VIP 卡与账号设置）。
3. **高质感克制交互细节**
   - 眉题胶囊带 `#ff6b00` 呼吸状态点；主按钮采用圆角全胶囊（`9999px`）+ `Space Mono` 大写标签 + `--accent-lime` 箭头，按压缩放 `scale(0.97)`。
   - 前景色阶统一用 `color-mix(in oklab, var(--foreground) X%, transparent)`（`fg-100 / 80 / 60 / 40`），避免硬编码过多灰色色号。
4. **可取消的周期升降档状态机（`pending-switch-row`）**
   - 在会员管理面板内直接展示“待生效的升/降档计划、生效日期与一键取消”按钮，减少客服工单。

---

## 五、`alpha.rewired.mx` 登录后内部交互实测（Free 账号实录）

已通过 Chrome 登录后实测 `https://alpha.rewired.mx/`（账号 `Free · 0 USD`），核心发现如下：

1. **App Shell 与导航分层**
   - 左侧固定可折叠侧边栏（约 `240px`）+ 顶部面包屑 + `⌘K` 全局命令面板，支持 Dark（默认）/ Light 双主题切换。
   - 侧边栏明确区分三态：已解锁条目带未读数（`Weekly 4`、`Lives 28`），未解锁条目带锁图标（`Daily`、`Conviction`、`In / Out`），未上线模块（`Workshop`、`Meetup`、`Rewired Index` 子项）置灰并标 `即将上线`。
2. **Home 与 Weekly 阅读器设计**
   - Home 精选卡底部设有 **双列锚点微目录**（带绿点 `新出现`、琥珀点 `加强` 状态标签），点击直接跳到文章对应小节。
   - Weekly 详情页采用 `65ch` 阅读列宽 + 右侧粘性进度目录，内容固定包含「回看（校准上期观察）→ 本周信号（关联历史判断句）→ 本周噪音（过滤热词）→ AI 协同透明声明」。
3. **Lives 视频结构化工作台**
   - 视频下方进度条直接标出 **判断打点白点**，附带 `01 / 07` 章节切换、`跟随视频` 同步高亮、以及「本场判断 / 对方观点 / 推荐书单 / 预测 32 条折叠表 / 原话金句」并支持点击 `从 XX:XX 开始播放`。
4. **「真实目录剧透 + 诚实微文案」付费墙**
   - 未解锁的 `Daily` 页面与 Home 右侧栏不搞模糊遮罩，而是直接展示当天真实的「今晚的日报」标题与 1/2/3 子标题，底部配一句坦诚说明：「标题是真实的、每天在变；标题后面的内容一律不显示。」

---

## 六、首页视觉叙事与现代化改版蓝图（四幕故事主线）

为了让人一眼产生兴趣并愿意继续关注，首页不能只是功能清单，而要讲清一个**有冲突、有转折、有实证、有归属的完整故事**：**《从“第 70% 失控”到“以代码为算力立法”》**。

详细案例与课程细则迁往 `/cases` 与 `/courses`；首页只用 **Three.js + p5.js 算法流场 + CSS3 3D** 把这四幕故事“演”出来：

| 故事章节（对应区块） | 叙事冲突与心理钩子 | 视觉技术栈与交互演绎 | 内容减负与分流 |
| :--- | :--- | :--- | :--- |
| **序幕（`#hero`）**<br>《为什么强模型还是在第 70% 失控？》 | 10 分钟跑出原型，第 50 份文件却开始口径漂移、越改越乱——问题不在模型笨，而在算力没有尺度 | **Three.js**（`HeroControlPlane3D`）+ CSS3 胶囊：默认「3 道标尺环锁定自由涌动内核」；提供 **「试试去掉 3 道尺度？」** 开关，一点即刻看着粒子四散失控，拉回即恢复秩序 | 删去 8 格小卡片与 4 栏长统计，只留 1 句副标题 + 双胶囊 CTA |
| **第一幕（`#method-demo`）**<br>《理性先行立法：只锁边界，不锁路径》 | 既然不能靠“在聊天框求模型”，人该站在哪里？站在立法位——以代码为律、以规格为界、以知识为基 | **p5.js 算法流场**（`GenerativeFieldCanvas`）+ 大字水印：左侧涌入杂乱的 `数理建模 / 商业 GEO / 文献综述 / 全栈产品`，穿过中央 **「理性立法门」** 后收束为 4 条平行有序轨道，对应 `01 代码为律 / 02 规格为界 / 03 知识为基` | 替代一整屏的方法论解释长文，细节归入 `/courses` |
| **第二幕（能力装备）**<br>《一套控制面，长出六种跨界解法》 | 学会这套控制面之后，能把日常哪些事做成确定性系统？ | **CSS3 3D 透视卡片**（`preserve-3d`）：2×3 极简卡片展示 6 件“装备”（30 分钟沙盒 / 三层外脑 / `kb-lint` / D3 图谱 / 咨询案例 / 直播专栏），悬停亮出 `HUMAN GATE ✓` 与 10 字「人定边界 · AI 执行」 | 4 个标杆案例的长篇剖析全数迁往 `/cases` |
| **第三幕（`#pricing`）**<br>《别听我们夸，先试 1 课 + 读 3 篇》 | 如何让人不抗拒转化？先用免费体验和真实目录建立信任 | **CSS3 玻璃态 + 真实目录剧透**：突出「免费 M1 沙盒 + 腾讯会议直播带练」，右侧直接剧透最新专栏真实目录（1/2/3）与诚实微文案，并展示前 100 名 VIP 编号卡与支付宝一次性年付 | 删去重复推销文案 |
| **第四幕（`#custom-project` & `#inquiry`）**<br>《写下你的下一章》 | 读完故事后，个人想系统练、企业想做咨询/FDE、观众想追直播怎么办？ | **主讲人简版 IP 卡 + 双 Tab 紧凑面板**：左侧展示主讲人背景与直播/专栏关注入口，右侧把「个人定制路径」与「企业 AI 咨询/FDE 评估」收拢为可切换双 Tab（保留 5 个 DOM 锚点） | 整体文字密度与页面长度压缩约 45% |

> **性能与首屏边界**：`HeroControlPlane3D`（Three.js）与 `GenerativeFieldCanvas`（生成式流场）均采用动态懒加载与 `IntersectionObserver` 按需激活，确保不阻塞首屏 HTML 渲染与 LCP。

---

## 七、分阶段开发计划

| 阶段 | 目标 | 核心改动文件 | 验收标准 |
| :--- | :--- | :--- | :--- |
| **Phase 1：首页 3D 视觉与现代化改版（Three.js + 流场 + CSS3 3D）** | 新增 `HeroControlPlane3D.tsx` 与 `GenerativeFieldCanvas.tsx`，按上表改版首页 5 区块并把长文细节迁至 `/courses` 与 `/cases` | `OfficialHomePage.tsx`、`HeroControlPlane3D.tsx`、`GenerativeFieldCanvas.tsx`、`HomePhilosophyAndBenchmarksSection.tsx`、`HomeCredibilityAndFaqSection.tsx` | 保留 5 个 DOM 锚点，`prefers-reduced-motion` 可降级，`npm run verify` 与 `npm run build` 全绿 |
| **Phase 2：专栏卡片微目录、噪音过滤与 AI 协同声明** | 在专栏卡片底部增加双列小节锚点微目录，在长文/知识库强化“正反证据对照（Conviction）”与 AI 协同透明声明 | `BlogHubPostCard.tsx`、`personalVaultStore.ts`、`PersonalVaultWorkspace.tsx` | 兼容旧笔记，不覆盖 `personalNotes`，单测全绿 |
| **Phase 3：商业漏斗升级（真实目录剧透 + 编号 VIP 卡 + 赠课）** | 在定价页与付费引导栏采用“真实目录剧透 + 诚实微文案”，加入“前 100 名编号卡”、赠课入口与一次性年付说明 | `HomePricingSection.tsx`、`BillingModal.tsx`、`billingService.ts` | `npm run verify` 与支付流程测试通过 |
| **Phase 4：Chrome 登录实测 `alpha.rewired.mx` 内部交互（已完成）** | 已完成 Free 账号登录后全量界面实录（Home / Weekly / Lives / Daily / Settings） | `docs/REWIRED_BENCHMARK_AND_UPGRADE_PLAN.md` | 已记录并同步至 Phase 2/3 设计 |
