---
moduleId: m3
moduleCode: M3
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "beyond-vibe-coding"
    pages: [72, 78]
  - bookId: "building-genai-fastapi"
    pages: [34, 41]
  - bookId: "database-internals"
    pages: [110, 118]
title: "从蓝图到真实交付：轻量三层结构、rawBody 验签与并发幂等锁"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - boundary_setting
  - causal_counterfactual
  - reverse_teaching
sandboxIds: ["vibe-stack-map", "arch-decision-sim", "m3-mvp-sandpack", "m3-pglite-webhook"]
slideDeckRef: "Module3"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m3-70-percent-cliff"
    slideLabel: "Webhook 伪造与并发重试漏洞"
  - sectionId: "sec-2-principle"
    slideId: "m3-vertical-slice"
    slideLabel: "Bootstrapper vs Iterator 与垂直切片"
  - sectionId: "sec-3-contract"
    slideId: "m3-webhook-auth-diff"
    slideLabel: "rawBody + timingSafeEqual + 23505"
  - sectionId: "sec-4-lab"
    slideId: "m3-mvp-sandpack-pglite"
    slideLabel: "鉴权修补与 PGlite 唯一锁验证"
  - sectionId: "sec-5-reverse"
    slideId: "m3-handoff-deliverable"
    slideLabel: "上线前六项自查与 Handoff"
---

# M3 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **①意图与权限 · ②反馈与验真**。人守信任边界；伪造请求必须红灯。
> - 人必须拍板：信任边界（Webhook 签名）；幂等键策略；上线六项中人不可委派项
> - 可跑验真：`伪造 body 负向验真` · `并发重试唯一锁` · `npx tsc --noEmit`
> - 外脑写回：`WEBHOOK_LAUNCH_CHECKLIST.md`、`_source-kb/m3/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m3/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m3/official/res-owasp-llm-top10.md` · `m3/repos/datawhalechina_vibe-vibe.md` · `m3/repos/Tencent_AICGSecEval.md`


> **模块核心问题**：独立完成全栈产品切片时，为什么必须由人死守服务端信任边界与排障节奏？

:::hook{id="m3-hook-webhook-bypass" slideId="m3-70-percent-cliff" kind="prediction"}
### 先猜后看：支付回调里的双重漏洞
在 **企业知识与工单协同工作台** 开通团队版订阅时，开发者用 AI 迅速生成了下单页和回调接口 `/api/billing/webhook`。回调代码先用 `req.body.isPaid === true` 判断是否发货，并在内存里建了一个 `new Set<string>()` 记录处理过的订单号防重复。

如果外部攻击者直接向 `/api/billing/webhook` 发送伪造 JSON，或者支付网关在 50ms 内并发重试两次回调，会出现什么后果？
- A. 前端已经隐藏了调试按钮，普通用户找不到接口路径
- B. 伪造请求能直接开通会员，且内存 `Set` 在多实例与并发下无法防重放，还会被时序检查绕过
- C. 只要在路由前面加上 `express.json()` 解析就能自动拦截非法 JSON
:::

:::answer{for="m3-hook-webhook-bypass" correctOption="B"}
服务端接口对公网暴露，不能靠隐藏前端按钮防伪造。没有 `rawBody` 原始字节验签和恒定时间比对（`timingSafeEqual`）就会被伪造请求击穿。没有数据库唯一主键约束（捕获错误码 `23505`），并发重试就会多次发货。
:::

:::concept{id="m3-concept-vertical-slice" slideId="m3-vertical-slice" requiresPriorHookId="m3-hook-webhook-bypass"}
::::slot{type="narrative"}
独立产品做不完，通常是因为一上来同时铺 10 个页面却没有一条完整跑通鉴权与持久化。**垂直切片**要求每次只挑一条真实用户动作，把界面表单、服务端鉴权、数据库唯一约束和错误恢复从头穿到尾，再扩第二个功能。

面向 **Bootstrapper（原型验证期）** 与 **Iterator（生产演进期）** 切换时，第一条绝对红线是区分「模型约束输出」与「服务端信任边界」：即便前置校验通过、JSON 结构合法，涉及价格、权限和回调验签的数据也必须完全由服务端核验与落库。
::::

::::slot{type="fact" ttlDays="90" bookIds="beyond-vibe-coding,building-genai-fastapi,database-internals"}
- **Veracode GenAI 安全报告（2025–2026）**：AI 代码语法正确率超过 95%，但仍有 **38%–45%** 的生成任务包含可检测安全漏洞，权限边界与日志注入高发。
- **Webhook 生产规范**：验签中间件必须在 `express.json()` 之前保留原始 `Buffer`（`rawBody`），校验 300 秒时间戳防重放后用 `crypto.timingSafeEqual` 比对等长字节。幂等性靠插入事件表主键捕获 Postgres **`23505`** 唯一冲突实现原子锁。
- **原典溯源**：`[beyond-vibe-coding P.72–78]` 对原型向生产迁移风险的论述。`[database-internals P.110–118]` 对并发事务与唯一约束原子性的原理阐释。
::::

::::slot{type="primer" audience="all"}
**AI 应用契约基础（区分 Structured Outputs 与业务信任）**：在调用大模型或第三方接口时，Schema 约束只能保证字段名和类型长得对，绝不代表里面的 `tenantId`、`amount` 或 `role` 可以跳过服务端权限核查。
::::

::::slot{type="extension" audience="ai-coach"}
**多模态混合存储三分法（源自 GeneArnold）**：`Case 07` 或工单附件里的图片与视频，必须外置到对象存储或静态指针，严禁把 `<BLOB>` 二进制塞进业务数据库行或直接灌入模型上下文。
::::
:::

:::concept{id="m3-concept-human-ai-boundary" requiresPriorHookId="m3-hook-webhook-bypass"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：`M3` 把 `M1` 规格契约与 `M9` 三层全栈地图合并为可交付的第一条商业垂直切片。通过本课的 `rawBody` 验签与 `23505` 幂等实战后，你提交的后端鉴权与唯一约束证据将解锁后续 `M12` 企业知识库实战。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 端到端垂直切片交付清单、三层架构草图与人工 Review 卡点（E2E_VERTICAL_SLICE_BLUEPRINT.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **产品功能串通速度** | 独立开发者需花数天搭建认证、数据库表与前端联调样板。 | AI 能在数小时内铺平端到端骨架，独立完成登录、存储与界面切片。 |
| **安全脆弱点分布** | 有经验的全栈默认在后端查库验权，不易犯低级绕过错误。 | AI 常为了“赶紧跑通演示”把权限拦截或支付成功状态只写在前端路由参数里。 |
| **遇错调试习惯** | 习惯查后端日志、网络状态码与 git diff 逐步收窄。 | 新手极易陷入“无脑把报错贴回对话连续重试”，越改破坏越多模块。 |

- **瓶颈转移结论**：主要障碍从“写不出前后端全栈代码”变为“看不出安全边界被放宽了，以及连错 3 次不知及时止损回退”。

### 人机裁决分工边界

- **人类裁决**：哪条请求必须服务端验签/查 Session，绝不信任客户端参数
- **人类裁决**：连续修错超过 2~3 次时立即 Checkpoint 回滚而不是继续叠补丁
- **人类裁决**：上线前数据权限隔离与幂等锁测试是否全部通过
- **AI 起草**：前后端数据 Schema、路由骨架与常规表单验证样板
- **AI 起草**：根据完整报错与服务端日志给出候选根因排查路径
- **人机协同节奏**：人锁定三层安全契约 -> AI 起草垂直切片 -> 人用 curl 模拟越权/假回调试探 -> AI 修补服务端校验 -> 人类终审。

**禁止外包给 AI 自主拍板的事项**：
- 付费状态、管理员角色判断与配额扣减的最终信任源设计
- 线上真实数据库迁移回滚策略与用户隐私字段暴露审查
::::

::::slot{type="fact" ttlDays="120"}
- **Structured Outputs 与服务端边界（`rohitg00 Phase 11`）**：即使启用了模型 JSON Schema 约束解码，输出合法 JSON 也仅代表格式合规，不代表权限或金额合法。
- **Stripe 安全铁律**：必须使用原始字节流 `rawBody: Buffer` 配合恒定时间比对函数 `crypto.timingSafeEqual`，并用唯一索引防并发重放。
::::
:::
