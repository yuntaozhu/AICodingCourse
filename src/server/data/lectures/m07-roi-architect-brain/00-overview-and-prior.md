---
moduleId: m7
moduleCode: M7
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "beyond-vibe-coding"
    pages: [104, 118]
  - bookId: "designing-ml-systems"
    pages: [215, 228]
  - bookId: "ai-powered-bi"
    pages: [42, 55]
title: "ROI 度量、推理服务经济学与架构大脑：用真实指标破除代码行数幻觉"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 60
antiFittingDimensions:
  - active_sampling
  - boundary_setting
  - reverse_teaching
sandboxIds: ["efficiency-assessment", "velocity-heatmap"]
slideDeckRef: "Module7"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m7-loc-vanity-hook"
    slideLabel: "按代码行数发奖金的返工灾难"
  - sectionId: "sec-2-principle"
    slideId: "m7-true-metrics-adr"
    slideLabel: "METR 幻觉差、DORA J 曲线与推理经济学"
  - sectionId: "sec-3-contract"
    slideId: "m7-decouple-adr-diff"
    slideLabel: "Strategy 解耦、大小模型路由与 ADR"
  - sectionId: "sec-4-lab"
    slideId: "m7-heatmap-and-flow"
    slideLabel: "KV Routing 经济学与耦合度热图"
  - sectionId: "sec-5-reverse"
    slideId: "m7-roi-audit-reverse"
    slideLabel: "14 天架构治债与 ROI 处方"
---

# M7 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **②反馈与验真 · ③决策与审批**。换代减法 / 快慢变量：外脑与 ADR 才是资产，非代码行数。
> - 人必须拍板：KPI 禁用虚荣 LOC；ADR 是否立项；换代减法保留/废弃规则
> - 可跑验真：`MTTV / 返工率看板查询` · `git log 耦合热点`
> - 外脑写回：`ADR-ROI-BASELINE.md`、`_source-kb/m7/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m7/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m7/official/extra-dora-metrics.md` · `m7/repos/aicodingresearch_aicoding.md` · `m7/repos/pinchbench_skill.md` · `m5/papers/paper-ai-coding-scientific-2410.pdf`


> **模块核心问题**：怎样摆脱“写得飞快却返工不断”的 70% 困境，用真指标和规则资产打造研发复利？

:::hook{id="m7-hook-loc-vanity" slideId="m7-loc-vanity-hook" kind="prediction"}
### 先猜后看：虚荣指标引发的代码膨胀
一家研发团队引入 AI 编程工具后，把“人均每日提交代码行数（LOC）与自动补全采纳率”写入季度考核。三个月后，**企业知识与工单协同工作台** 的代码库体积膨胀了 4 倍，AI 复制出了 5 份相似的鉴权与限流片段，且全部调用最贵的旗舰模型接口。最终新功能上线周期拖慢了一半，部署返工率飙升到 45%。

用下列哪一组指标代替“代码行数”才真正衡量工程提效？
- A. 单日对话轮数与提示词字数
- B. 发现缺陷平均耗时（MTTV）、部署返工率（Rework Rate）、首次验证通过率与单位任务推理成本
- C. 仓库里 `.ts` 文件的总数
:::

:::answer{for="m7-hook-loc-vanity" correctOption="B"}
在 AI 时代生成代码近乎零边际成本，把“写了多少行”当 KPI 只会奖励重复复制和臃肿膨胀。衡量 ROI 必须看缺陷发现耗时（MTTV）、部署返工率、首次门禁通过率以及单位任务模型调用成本。
:::

:::concept{id="m7-concept-roi-brain" slideId="m7-true-metrics-adr" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
引入 AI 编程后，团队效率往往先经历一段下滑再回升（**DORA 生产力 J 曲线**）：如果只加速了代码生成，没有同步升级测试门禁、模块解耦和代码评审纪律，增加的代码量就会直接转化为维护债务。

架构师在后台除了盯研发效率，还要管好**推理服务成本账**：并非所有请求都要打到昂贵的大模型，简单分类、格式清洗与已知模板校验交给小模型或本地确定性规则，复杂架构规划与边界推断再调用旗舰模型，配合固定前缀的 KV Cache 命中率控制，能压低一半以上 Token 账单。
::::

::::slot{type="fact" ttlDays="90" bookIds="beyond-vibe-coding,designing-ml-systems,ai-powered-bi"}
- **真实 ROI 四项核心指标**：MTTV（发现问题平均时长）、Deployment Rework Rate（变更上线后因故障返工比例）、First-Pass Verification Rate（首轮过静态与单测率）、人工评审时长。
- **推理经济学三要素（源自 `rohitg00 Phase 17`）**：KV Cache 前缀复用降成本、Continuous Batching 提升并发吞吐、以及按任务复杂度分层路由（Model Routing）控制 TTFT/TPOT 延迟。
- **原典溯源**：`[designing-ml-systems P.215–228]` 对线上漂移监控、持续评估以及技术指标贴合业务 ROI 的方法论。`[ai-powered-bi P.42–55]` 对看板决策指标的选择。
::::

::::slot{type="primer" audience="all"}
**Brownfield 老仓改造第三斧（限制变更半径）**：遇到一改就崩三处的紧耦合模块，先抽出清晰的 Strategy / Adapter 接口层并写一份 10 行的架构决策记录（ADR），把 AI 的后续修改锁在单个适配文件里。
::::

::::slot{type="extension" audience="indie-dev"}
**独立开发者的跨项目复利**：把每次踩坑提炼成通用校验工具、`.mdc` 规则与可复用路由模板，而不是在每个新项目里重新花两周踩同一批坑。
::::
:::

:::concept{id="m7-concept-human-ai-boundary" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：`M7` 站在架构师与技术负责人视角，统合 `M1`–`M6` 的度量指标与经济账。通过破除代码行数虚荣指标、引入 MTTV/返工率/推理前缀缓存成本分析与架构解耦 ADR，为进入 `M8` 长程工程与企业推广提供理性决策依据。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 可比 ROI 基线对照表与短周期工程改进实验计划（ROI_BASELINE_EXPERIMENT.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **前 70% vs 后 30% 曲线** | 前期搭建偏慢但从头就熟悉结构，后期修收尾稳定。 | 前 70% 原型像坐火箭。若缺工程护栏，后 30% 边界并发调试直接陷入“改一处崩三处”。 |
| **个人/团队成功指标** | 看功能交付上线周期、线上故障率与研发维护成本。 | 极易被“每天生成 3000 行代码/90% 采纳率”误导，忽视返工、Review 拥堵与技术债膨胀。 |
| **经验复利形式** | 个人靠脑记或博客零散收藏代码片段。 | 把踩过的坑直接变成结构化 `.mdc`、核查清单与真实项目知识库，越用 AI 越听话。 |

- **瓶颈转移结论**：真正的效能上限不在于调多快的模型，而在于团队验证耗时（MTTV）与返工率的长期下行。

### 人机裁决分工边界

- **人类裁决**：真实 ROI 评估指标体系（MTTV、首次审查通过率、7 天内返工率）
- **人类裁决**：发现跨 70% 拐点返工上升时果断停下来补架构与测试护栏
- **人类裁决**：个人与团队知识库哪些条目标为“已验证”、哪些应“废弃”
- **AI 起草**：依据真实 Git 提交日志汇总改后重改热点文件分布
- **AI 起草**：帮人类从一周调试记录中归类最频繁返工的根因标签
- **人机协同节奏**：人定义真实基线指标 -> 周期采集返工与验证耗时 -> 人识别高摩擦阶段 -> AI 助凝练预防规则 -> 人验收更新知识库。

**禁止外包给 AI 自主拍板的事项**：
- 技术债偿还与新功能上线节奏之间的商业权衡决策
- 组织绩效考核口径设计（禁止用虚荣生成行数奖惩工程师）
::::

::::slot{type="fact" ttlDays="120"}
- **METR vs 主观体感差（~40%）**：允许使用 AI 后资深程序员在复杂老仓平均慢了 19%，主观却以为快了 20%–24%，根因在于认知负载从“写代码”转移成了“审阅与调试返工”。
- **Inference Economics（`rohitg00 Phase 17`）**：推理系统成本取决于 **TTFT（首字延迟）**、**KV Cache 前缀命中率**、**Continuous Batching** 以及是否对路由/分类等简单子任务做了大小模型分级。
::::
:::
