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

1. **首页与理念层**：新增独立 **《Coding Everything 宣言页》（`/manifesto`）**，用三段式短句（控制面主权、确定性验真、个人外脑资产）承接自然流量与专栏读者。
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

## 三、分阶段开发计划

| 阶段 | 目标 | 核心改动文件 | 验收标准 |
| :--- | :--- | :--- | :--- |
| **Phase 1：理念宣言页与 `.md` 全站暴露** | 新增 `/manifesto` 路由与 Markdown 镜像出口，在首页与导航加入入口 | `routeRegistry.ts`、`ManifestoPage.tsx`、`seoMeta.ts` | 访问 `/manifesto` 与 `/manifesto.md` 均返回 200 |
| **Phase 2：知识库“正反证据（Conviction）”与“溯源账本（In & Out）”视图** | 在个人知识库编辑器新增“正方依据 / 反方边界”字段与来源溯源时间线 | `personalVaultStore.ts`、`PersonalVaultWorkspace.tsx` | 兼容旧笔记，不覆盖 `personalNotes`，单测全绿 |
| **Phase 3：商业漏斗升级（编号 VIP 卡 + 赠课机制 + 明确非自动续费提示）** | 在定价页与 `BillingModal` 加入“前 100 名编号卡”展示、赠课入口与一次性年付说明 | `HomePricingSection.tsx`、`BillingModal.tsx`、`billingService.ts` | `npm run verify` 与支付流程测试通过 |
| **Phase 4：Chrome 登录实测 `alpha.rewired.mx` 内部交互** | 开启 Chrome 远程调试并使用 Google 登录后，补全内部工作台交互细节对照 | `docs/REWIRED_BENCHMARK_AND_UPGRADE_PLAN.md` | 完成登录后界面实录并微调 Phase 2/3 |
