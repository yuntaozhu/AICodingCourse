---
moduleId: m13-eng
chapterTitle: "09 · 诊断测验、故障演练与术语词典"
---

:::hook{id="m13-eng-hook-self-check" kind="prediction"}
### 本章阶段自测：情境判断与边界检验
为什么 M13-Eng 毕业硬验收不再让学员仅凭自己电脑上的本地私钥去签名“测试全部通过”回执，而是改用独立的 GitHub Actions OIDC Runner 执行回调验证？

- A. 因为本地电脑无法运行 Node.js 进程
- B. 因为当私钥和代码运行环境都在同一台本地机器上时，自签名只能证明“谁签的字（身份认证）”，不能证明“测试真的在受控洁净环境中完整跑通过（第三方执行背书）”
- C. 因为 Ed25519 签名算法不支持 Windows 系统
- D. 因为本地机器无法生成 Typst 格式文档
:::

:::answer{for="m13-eng-hook-self-check" correctOption="B"}
身份认证不等于执行证明（Authentication != Attestation）。在毕业正式验收阶段引入独立无状态 CI Runner + OIDC 令牌回调，才能既保留加密哈希链在自建 Agent 内部审计教学中的价值，又真正建立可信的第三方交付背书。
:::

:::concept{id="m13-eng-concept-quiz-drill" requiresPriorHookId="m13-eng-hook-self-check"}
::::slot{type="narrative"}
### 为什么选这一项：深度辨析与工程纠偏

平时日常作业保持提交轻量 `git diff` 与测试退出摘要来减轻配置负担，毕业节点由独立 CI Runner 提供第三方背书——这样既实用又守住了安全工程原则。

### 架构故障演练：故障演练：结业交付堆砌过度抽象且将模拟评测吹嘘为生产实测保证
- **演练场景**：学员提交了 Capstone 交付包：代码里为了单一公开数据源建了 4 层抽象工厂，同时在 Handoff 报告中把 4 条固定模拟 Eval 用例写成“已证明保证品牌进入 AI 推荐榜单第一”。
- **故障代码（未过审的 Capstone 交付摘要片段）**：
```ts
// specs/HANDOFF.md (越界商业承诺 + 模糊验证边界)
本系统已接入企业级 Multi-Provider Factory 与分布式事件中心。
经本地测试全部通过，可保证合作品牌进入主流 AI 搜索推荐前三名，生产环境零人工介入全自动运行！

// src/providers/BaseSourceFactory.ts (单实现 4 层过度抽象)
export abstract class AbstractSourceProviderFactory<TConfig> {
  abstract createAdapter(): ISourceAdapter<TConfig>;
}
```
- **典型复现轨迹**：
- `静态材料检查触发阻塞红线：出现“保证品牌进入推荐”越界表述`
- `证据完整度缺口：未绑定真实 Eval Run ID 与已知限制说明，也未说明为何不建抽象工厂`
- `导师人工审校退回（changes_requested）：过度抽象且未标明模拟边界`

#### 三种改法横向对比（欠设计 vs 过度抽象 vs 恰当边界）

##### 方案对照 · 仅把“第一名”改成“前列”，保留全部空工厂与未关联 Eval 的手写结论（欠设计（存在直接漏洞））
- **概述**：仍然存在绝对效果承诺风险，未绑定可追溯 Eval ID 与已知限制。
```ts
// 修改措辞为“提升进入推荐概率”，仍无 Eval Run ID 与冗余工厂清理
```
- **评审反馈**：不可接受：结业评审看重可追溯证据与结构克制，不能靠文字游戏蒙混过关。

##### 方案对照 · 重写成微前端架构 + 全栈多租户插件平台来包装这份演示报告（过度抽象（无谓工程税））
- **概述**：试图用更大的架构壳掩盖核心证据链和边界诚实度问题。
```ts
// 新增 15 个平台配置模块，核心 Eval 追溯与已知限制依然空缺
```
- **评审反馈**：过度设计警示：用微前端包装不会让不合格的验证证据自动变成合格。

##### 方案对照 · 采用「删减单实现工厂 + ADR 模式取舍 + 可追溯证据链声明」（推荐方案）（恰当选型（推荐均衡解））
- **概述**：移除冗余 `AbstractSourceProviderFactory` 收敛为清晰单层模块；在 Handoff 明确标注「静态检查 / 模拟 Eval / 人工批准」边界，关联 Eval Run ID 并列出 3 条已知限制。
```ts
// 1. 删除冗余工厂类，保留单模块 SourceRegistry
// 2. ADR 写明：拒绝多供应商工厂的理由 + Eval #ID + 边界免责 + 已知限制
```
- **评审反馈**：判定通过：这才是可被导师批准、可被团队直接接手的规范 Capstone 交付物。

- **反过度抽象准则**：写下你作为 Capstone 负责人的 ADR 取舍说明：为何删去抽象工厂，且为何把验证结论严格定界为“固定样本模拟评测”：
```ts

```

### 本课关键术语速查词典

| 核心术语 | 所属领域 | 通俗定义 | 课程出现位置 |
| :--- | :--- | :--- | :--- |
| **Server** | 后端与接口 | 机房中 7x24 小时运行后端程序与数据库、对外提供服务的远程计算机。 | Railway / AWS / 云容器实例 |
| **Serverless** | 后端与接口 | 开发者只写函数、由云平台自动按请求弹性拉起与缩容的无服务器部署模式。 | Vercel Functions / Cloudflare Workers |
| **SPA** | 前端与渲染 | Single Page Application，只加载一次页面骨架并在浏览器内无刷新局部切换视图。 | Vite + React 客户端单页应用 |
| **SQL** | 数据与构建 | Structured Query Language，用于检索和修改关系型数据库表数据的标准语言。 | PostgreSQL 查询与 RLS 策略 |
| **SSR** | 前端与渲染 | Server-Side Rendering，在服务器提前拼好完整 HTML 再发往浏览器以加快首屏与 SEO。 | Next.js / Astro SSR 页面 |
| **State** | 前端与渲染 | 应用在任意时刻需要记住的数据：分为客户端 UI 状态（Zustand）与服务端数据状态（TanStack Query）。 | useState / Zustand / TanStack Query |
::::

::::slot{type="fact" ttlDays="120"}
- 阶段自测仅用于帮助你查漏补缺，正式模块掌握度评定仍以实操提交的 `git diff`、沙盒结果与服务端检验为准。
::::
:::
