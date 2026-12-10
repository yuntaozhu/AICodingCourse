---
moduleId: m6
chapterTitle: "02 · 沙盒实验室与同台对抗"
---

:::sandbox{id="m6-sandbox-bugbot" engine="deterministic" sandboxId="smart-code-review" slideId="m6-bugbot-health-labs"}
结合 Lab 04、Lab 10、Lab 12 与 Lab 13 沙盘：模拟调高并发生成量时 Review 队列的拥堵曲线，并演练如何在混合评论中挑出真实权限缺陷。
:::

:::concept{id="m6-concept-bakeoff-lab" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 关联交互沙盒与实验验收规范（源自课程实装标准）

#### Lab 04 · Bugbot 实时评审台（`bugbot-review` · 预计 12 分钟）
- **实验目标**：体验独立上下文 AI PR 评审如何捕获边界缺陷、权限越权与逻辑回退。
- **初始状态**：内置 PR Diff 示例与审查规则面板。
  - 交付产物：经人工复核确认的有效评审问题清单
  - 验收准则：能区分高危安全缺陷与低价值格式建议
  - 典型失误：盲目一键采纳 AI 的误报修改
  - 安全边界：部分界面支持可选 Gemini API 增强分析。无 Key 时自动使用本地内置规则演练。

#### Lab 10 · DevOps vs AI-First 仪表盘（`devops-ai-first` · 预计 10 分钟）
- **实验目标**：对比传统研发流与 AI-Native 研发流在评审、合并与缺陷回流上的瓶颈转移。
- **初始状态**：交互式阶段耗时与瓶颈参数仪表盘。
  - 交付产物：识别评审瓶颈转移的分析结论
  - 验收准则：能指认编码提速后若不升级验证门禁反而会拉高评审拥堵的关键节点
  - 典型失误：只追求生成速度而删减 CI 测试与人工审查
  - 安全边界：图表为教学演示模型，真实优化应采信团队 Git/CI 历史数据。

#### Lab 12 · Smart Code Review 沙盘（`smart-code-review` · 预计 12 分钟）
- **实验目标**：在模拟 Diff 中分辨隐蔽 bug、性能退化与测试作弊，并选择准确修复策略。
- **初始状态**：带标注与未标注风险的模拟代码变更集。
  - 交付产物：人工 + AI 联合 Code Review 检查要点
  - 验收准则：不漏过 SQL/XSS/权限校验缺失等高危 Diff
  - 典型失误：只看代码格式整齐就直接批准合并
  - 安全边界：核心安全变更永远保留人类最终签署权。

#### Lab 13 · Code Health 演化模拟器（`code-health-sim` · 预计 10 分钟）
- **实验目标**：观察无规范 Vibe Coding 与有 DoD 门禁约束下代码库健康度的多轮演化差异。
- **初始状态**：可控演进轮次与护栏开关模拟面板。
  - 交付产物：关于规则投入与技术债拐点的演练观察结论
  - 验收准则：验证开启测试门禁与规则约束可显著抑制熵增
  - 典型失误：项目初期图快不设规范导致后期改一处崩三处
  - 安全边界：教学仿真曲线用于建立长期工程直觉。

### 排队论瓶颈与 10 轮代码健康退化曲线（Lab 04 + 10 + 12 + 13）

- **Review 队列拥堵规律（Lab 10）**：当 8 个后台 Agent 把编码速度提升 10 倍，人工 Review 若不能加速，积压等待时长会按队列利用率趋近 100% 呈指数飙升。
- **无护栏熵增实验（Lab 13）**：在 `code-health-sim` 中关闭“独立审校”和“单 PR 限行”，连续合并 10 轮后圈复杂度与返工率会突破可维护临界线，证明“生成越多未必交付越快”。

### 实验过程说明

### 四大实验室联动：`devops-ai-first` → `bugbot-review` → `smart-code-review` → `code-health-sim`

1. 在 **Lab 10 (`devops-ai-first`)** 调整并发 Agent 数量，观察“编写耗时归零”后 PR Review 排队时间如何暴涨。
2. 在 **Lab 04 (`bugbot-review`)** 与 **Lab 12 (`smart-code-review`)** 练习甄别 4 条混杂风格建议与致命越权的评论——记住 AI 常对格式吹毛求疵，却放过竞态扣款漏洞。
3. 在 **Lab 13 (`code-health-sim`)** 模拟无审查门禁连续合并 10 轮后台 PR，亲眼见证圈复杂度与返工率曲线突破临界点。

#### 渐进式三阶段实验任务
- **Stage A（基准观测）**：将高并发代理数充足而不配独立审校，观察返工率和 Queue 延迟暴涨。
- **Stage B（施加边界约束）**：开启单 Issue 拆单和全新只读 `Code-Reviewer` 会话。
- **Stage C（极值与破坏测试）**：混合 1 条安全漏洞与 2 条风格误报，检验审查者能否准确留真去假。
::::

::::slot{type="fact" ttlDays="90"}
- `kb-m6-async-pr-convention` 规定：异步 Agent 产出不得直推 `main`。单 PR 超过 400 行逻辑变更且无测试伴随，自动打回重拆。
::::
:::
