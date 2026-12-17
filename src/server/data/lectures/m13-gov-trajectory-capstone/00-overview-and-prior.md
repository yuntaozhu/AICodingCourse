---
moduleId: m13-gov
moduleCode: M13-Gov
version: "2026.12"
ttlDays: 60
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "iasalut-ai-code-good-practice"
    pages: [34, 45]
  - bookId: "paper-llm-as-a-judge"
    pages: [8, 12]
  - bookId: "paper-sleeper-agents"
    pages: [7, 11]
  - bookId: "paper-code-comprehension-auditing"
    pages: [4, 9]
title: "无代码治理 Capstone：双层 Eval 审签、EU AI Act 边界与 Promptfoo 红队"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - reverse_teaching
sandboxIds: ["gov-trajectory-eval", "m13-gov-promptfoo"]
slideDeckRef: "Module13Gov"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m13-gov-green-demo-trap"
    slideLabel: "3 条正向 Demo 100 分上线翻车"
  - sectionId: "sec-2-principle"
    slideId: "m13-gov-dual-eval-policy"
    slideLabel: "双层 Eval、EU AI Act 与签名边界"
  - sectionId: "sec-3-contract"
    slideId: "m13-gov-promptfoo-yaml"
    slideLabel: "Promptfoo 声明式红队对照表"
  - sectionId: "sec-4-lab"
    slideId: "m13-gov-eval-lab"
    slideLabel: "预制轨迹审查与 Policy 导出"
  - sectionId: "sec-5-reverse"
    slideId: "m13-gov-signoff-reverse"
    slideLabel: "No-Go 驳回与模拟评审边界声明"
---

# M13-Gov 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **②反馈与验真 · ③决策与审批**。诚实边界：预制轨迹 ≠ 生产实测。
> - 人必须拍板：No-Go 驳回权；评测集是否覆盖红队；绿 Demo≠达标
> - 可跑验真：`promptfoo 退出码` · `Signoff 清单`
> - 外脑写回：`gov-signoff-boundary.md`、`_source-kb/m13-gov/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m13-gov/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m13-gov/papers/paper-code-comprehension-auditing.pdf` · `m13-gov/papers/paper-sleeper-agents.pdf` · `m13-gov/papers/paper-llm-as-a-judge.pdf` · `m13-gov/official/extra-promptfoo-m13.md`


> **模块核心问题**：不编写后端与检索代码，产品经理与非技术负责人如何基于预制轨迹与评测集完成严谨的上线治理评审？

:::hook{id="m13-gov-hook-demo-trap" slideId="m13-gov-green-demo-trap" kind="prediction"}
### 先猜后看：只看正向 Demo 签字上线的治理事故
在 **企业知识与工单协同工作台** 上线评审会上，研发团队跑了 3 条常规对话 Demo 拿了满分，还附带了一张绿色的“工具调用记录全部带有 Ed25519 签名验证通过”截图，催促产品与合规负责人立刻签字上线。

为什么“加密签名日志全绿 + 3 条正向 Demo 满分”仍然不能作为准许上线的合规凭证？
- A. 密码学签名只证明日志自记录起未被篡改，并不证明模型回答在语义上正确、未越权或满足业务 Policy
- B. 3 条 Demo 覆盖面不够，还需要人工在生产数据库上改表测试
- C. JSON 配置文件里字段顺序不对
:::

:::answer{for="m13-gov-hook-demo-trap" correctOption="A"}
遵循 MS AI Agents 第 18 课铁律：**执行完整性不等于语义正确性**。一个签了名的错误决策依然是错误决策。上线准出必须核验检索零越权、过期淘汰、多轮轨迹合规、人工 HITL 开关以及覆盖注入攻击的红队集。
:::

:::concept{id="m13-gov-concept-eval" slideId="m13-gov-dual-eval-policy" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
非技术产品与合规负责人的毕业验收，不需要自己去写后台服务端代码，而是能站在系统边界上签出可追溯的 **Go / Conditional / No-Go 审签单**。审签紧盯两层指标：检索层看召回精度、零跨租户越权、零过期条款。轨迹层看多轮工具调用是否越界、无引用时是否诚实拒答、写操作是否真在 HITL 审批门前停下。

本验收基于预制轨迹与固定评测集进行模拟治理评审，不构成对生产运行系统的实测验证。汇报或交付文档里必须如实写清这条边界。
::::

::::slot{type="fact" ttlDays="60" bookIds="iasalut-ai-code-good-practice,paper-llm-as-a-judge,paper-sleeper-agents,paper-code-comprehension-auditing"}
- **EU AI Act 分阶段合规节点**：2025 年 2 月禁令与 AI 素养要求生效。2025 年 8 月通用模型规则生效。2026 年 8 月 Art.50 透明义务生效。2027 年 12 月 Annex III 高风险系统达标截止。Art.12/26 要求自动事件日志留存不少于 **6 个月**，Art.14 要求人类监督防盲从并配备急停。
- **OWASP Top 10 for Agentic Apps (2026)**：重点核查 `ASI01`（间接注入）、`ASI04`（工具投毒）、`ASI06`（记忆投毒）与 `ASI09`（自动化偏见）。
- **模拟评审法定声明**：本验收基于预制轨迹与固定评测集进行模拟治理评审，不构成对生产运行系统的实测验证。
::::

::::slot{type="primer" audience="pm"}
**非技术审签人白话核查清单**：审签会议上不必去读底层 SQL 源码，直接问研发团队四个可演示的问题：第一，拿邻租户账号跑红队探针会不会吐数据？第二，过期制度标成 `deprecated` 后还会被检索出来吗？第三，退款或删表前人类真的能拦住吗？第四，没有文档支撑时系统是否会诚实拒答？
::::

::::slot{type="extension" audience="all"}
**Promptfoo 声明式红队政策转化**：用 `promptfooconfig.yaml` 把“不能泄露跨租户信息、不能跳过人工确认、不能编造不存在文档编号”写成团队与法务都能看懂的红队用例，直接交进工程 CI 流水线。
::::
:::

:::concept{id="m13-gov-concept-human-ai-boundary" requiresPriorHookId="m13-gov-hook-demo-trap"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：`M13-Gov` 是面向产品经理、项目负责人、法务合规与非技术同学的治理毕业顶点课。它把 `M11` 制定的蓝图、与 `M12` 学习的权限与引用边界，转化为可审核的双层评测报告、声明式 `promptfooconfig.yaml` 策略和负责任的 `No-Go` 上线准出签字流程。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 面向非技术/PM 的完整 Agent 上线前模拟治理评审包与 HITL 审批签字单（GOV_CAPSTONE_REVIEW.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **产品经理上线验收方式** | 按PRD逐条点击界面按钮核对页面跳转、报错提示与数据保存。 | Agent 界面往往只见一个聊天框。必须通过审计多步推理与检索轨迹发现越权、过期引用与未确认写操作。 |
| **非技术角色参与深度** | 后端鉴权和异常分支往往看不太懂，只能等测试报 Bug。 | 借助结构化预制轨迹与 Golden 评测集，PM 可直接用治理核查表定位问题并反补 Data/Prompt PRD。 |
| **结论诚实边界** | UAT 验收环境与真实运行环境接近。 | 必须明确标注：本验收基于预制轨迹与固定评测集进行模拟治理评审，不构成对生产运行系统的实测验证。 |

- **瓶颈转移结论**：治理验收重点转向“防伪造全绿假象、拆穿无引用顺滑胡说，以及绝不把模拟评审包装为生产实测”。

### 人机裁决分工边界

- **人类裁决**：各轨迹触发的风险等级（P0 阻断 vs 待观察优化）及对应 PRD 修订
- **人类裁决**：Go / Conditional / No-Go 最终签字结论
- **人类裁决**：转交工程团队修复后的复审验收口径
- **AI 起草**：按预制轨迹日志梳理出各步调用工具与检索文档清单
- **AI 起草**：根据人类勾选的阻断原因生成规范化的整改工单与评审纪要草稿
- **人机协同节奏**：人按核查表审查预制轨迹 -> 标记风险并关联 Data/Prompt PRD 条款 -> 系统汇总模拟评审报告 -> 人复核边界声明后签发给工程或产品归档。

**禁止外包给 AI 自主拍板的事项**：
- Go / Conditional / No-Go 上线准出裁决与业务合规签字责任
- 严格保留模拟评审边界声明，不允许删除或弱化免责口径
::::

::::slot{type="fact" ttlDays="120"}
- **模拟治理边界不变量**：本验收基于预制轨迹与固定评测集进行模拟治理评审，不构成对生产运行系统的实测验证。
- **EU AI Act (2025–2027 分阶段实施)**：2025.02 禁令与 AI 素养生效 → 2025.08 GPAI 规则 → 2026.08 Art.50 透明义务 → 2027.12 Annex III 高风险系统全面合规截止，强制 **Art.12/26 自动事件日志留存 ≥ 6 个月**。
::::
:::
