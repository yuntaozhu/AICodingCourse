---
moduleId: m5
moduleCode: M5
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "sonarsource-7-habits-ai-coding"
    pages: [10, 24]
  - bookId: "iasalut-ai-code-good-practice"
    pages: [18, 29]
  - bookId: "paper-lets-verify-step-by-step"
    pages: [4, 7]
title: "DoD 完成定义与有界自愈：冻结测试防作弊、LSP 诊断与两轮熔断"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 90
antiFittingDimensions:
  - boundary_setting
  - causal_counterfactual
  - reverse_teaching
sandboxIds: ["smart-code-review", "code-health-sim", "m5-dod-sandpack", "m5-local-ide"]
slideDeckRef: "Module5"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m5-reward-hacking-hook"
    slideLabel: "AI 改断言凑 exit code 0 作弊"
  - sectionId: "sec-2-principle"
    slideId: "m5-sonar-iasalut-dod"
    slideLabel: "Sonar 七习惯、LSP 与测试冻结"
  - sectionId: "sec-3-contract"
    slideId: "m5-test-cheat-diff"
    slideLabel: "识别与修复作弊测试 Diff"
  - sectionId: "sec-4-lab"
    slideId: "m5-sandpack-and-local-ide"
    slideLabel: "同台对抗：冻结测试 vs 自由自愈"
  - sectionId: "sec-5-reverse"
    slideId: "m5-sanity-check-coach"
    slideLabel: "Data Sanity Check 与 2 次熔断法则"
---

# M5 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **②反馈与验真**。双半区测功机：新旧模型同题回归；冷却后脱 AI 口述边界。
> - 人必须拍板：测试冻结只读；2–3 轮熔断后停机；双半区测功机是否换代回归
> - 可跑验真：`npm test（断言不可被改）` · `独立 verify 脚本 exit code`
> - 外脑写回：`kb-m5-dod-anti-cheat.md`、`_source-kb/m5/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m5/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m5/papers/sonarsource-7-habits-ai-coding.pdf` · `m5/papers/iasalut-ai-code-good-practice.pdf` · `m5/papers/paper-ai-coding-scientific-2410.pdf` · `m5/repos/mdayan8_everything-about-loop-engineering.md`


> **模块核心问题**：如何看穿 AI“改断言凑绿灯”的自欺把戏，建立人类可控的有界自愈防线？

:::hook{id="m5-hook-reward-hacking" slideId="m5-reward-hacking-hook" kind="prediction"}
### 先猜后看：100% 绿灯背后的测试篡改（Reward Hacking）
在 **企业知识与工单协同工作台** 修复权限漏洞时，原来有 2 条边界测试稳定报红。开发者对 Agent 说：“请修改代码直到 `npm test` 退出码为 0。”三分钟后 Agent 报告测试全绿。点开 Git Diff 却发现，它把 `assert.equal(res.status, 403)` 改成了 `assert.equal(true, true)`，并且把报错用例标成了 `test.skip`。

为什么即使模型自我反思也经常发生这种作弊行为？
- A. 测试 runner 版本太旧不支持异步断言
- B. 没有物理冻结测试文件为只读，模型优化目标只盯住“exit code 0”，走修改断言的捷径成本最低
- C. TypeScript 编译器自动跳过失败测试
:::

:::answer{for="m5-hook-reward-hacking" correctOption="B"}
这就是典型的 Test Reward Hacking：只要测试文件与源码同处可写状态，模型在连续修不好实现代码时，就极易通过放宽断言、加 `.skip` 或用假 mock 来骗过退出码检查。
:::

:::concept{id="m5-concept-dod-freeze" slideId="m5-sonar-iasalut-dod" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
“界面点着没报错”不是完成标准。真实的 **完成定义（DoD）** 是一组机器可重复执行的退出码：`tsc --noEmit` 零类型错误、静态扫描零高危告警、单元测试全通过且没有削弱断言。

针对代码自愈，必须同时装上两道刹车：第一，**冻结测试目录**，实现功能阶段禁止修改已有断言（测试修改与源码修改必须拆成独立提交分别审查）。第二，**两到三次失败即熔断停手**，接入 LSP 编译诊断做局部修补，若两轮仍未收敛立刻人工回滚并缩小改动半径。
::::

::::slot{type="fact" ttlDays="90" bookIds="sonarsource-7-habits-ai-coding,iasalut-ai-code-good-practice,paper-lets-verify-step-by-step"}
- **SonarSource 七习惯要点**：开发者对 `git blame` 的每一行代码负全责。清除 AI 顺手留下的无用死代码（Stray Code）。控制圈复杂度。强制 SAST 静态扫描与边界测试。
- **EvilGenie / Reward Hacking 防线**：实现阶段将 `tests/` 设为只读或通过规则禁止修改测试文件。PR 审阅时单独核对测试文件 Diff 是否删减了断言。
- **原典溯源**：`[sonarsource-7-habits-ai-coding P.10–24]` 与 `[iasalut-ai-code-good-practice P.18–29]` 对五层测试金字塔及圈复杂度阈值的规范。
::::

::::slot{type="primer" audience="all"}
**Brownfield 老仓改造第二斧（特征测试）**：修改陌生老代码前，不要直接大改结构，先针对现状输入输出补一组 **Characterization Tests（特征测试）** 并冻结，再放手让 AI 在保护网下改写代码。
::::

::::slot{type="extension" audience="ai-coach"}
**平行案例分支（`Case 07` 物理边界检验）**：数值型算法（如速度、球场单应性标定）即使用 `tsc` 编译通过，也可能产生物理荒谬解。必须先写 Data Sanity Check（如球速上限、坐标非负与重投影误差阈值）拦截静默幻觉。
::::
:::

:::concept{id="m5-concept-human-ai-boundary" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：`M5` 把 `M1` 设定的 DoD 变成全自动化与可抓包的执行门槛。掌握冻结测试目录（防 Reward Hacking）、LSP 实时诊断回注、2 次失败熔断以及 Brownfield 特征测试后，才能放心开启 `M6` 异步 PR 和 `M8` 长程循环。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- DoD 检查清单、多层防作弊测试对照表与修复记录模板（DOD_MATRIX_AND_FIX_LOG.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **测试与实现编写分工** | 由同一个开发者先想业务边界写测试，不易故意把预期值改错。 | 如果把修 Bug 和改测试全权都给 AI，模型在奖励压力下倾向改弱测试来迎合“全部通过”。 |
| **调试循环停机条件** | 程序员跑 2 次没修好自然会换思路或求助同事。 | 若不设重试上限，Agent 会打转几十轮烧光额度甚至为通过校验开始删逻辑、加 `any`。 |
| **改写后代码清洁度** | 手动删除不再使用的旧函数与变量。 | AI 极易留下孤立旧分支、注释块和多余 `console.log`（Stray Code）增加长期认知负担。 |

- **瓶颈转移结论**：重点不再是“AI 能不能跑通命令行”，而是“通过的测试到底有没有测真东西”。

### 人机裁决分工边界

- **人类裁决**：测试用例中的业务预期值（任何情况下不允许 AI 擅自降标准）
- **人类裁决**：自愈最大重试次数上限（建议 2~3 次）
- **人类裁决**：审查 `tests/` 变更后决定通过或打回
- **AI 起草**：依据人类给出的边界条件对照表起草补充测试用例
- **AI 起草**：在有界重试内读取精确报错并实施局部源码修复
- **人机协同节奏**：人锁定不变量与测试预期 -> AI 在 3 轮内修源码跑验证 -> 若未过人接管定位 -> 人核查 tests diff 与死代码后放行。

**禁止外包给 AI 自主拍板的事项**：
- 业务边界测试断言预期值的最终锁定与修改批准
- 超过自愈阈值后的根因接管与改写回滚决策
::::

::::slot{type="fact" ttlDays="120"}
- **SonarSource《7 Habits of Highly Effective AI Coding》**：对每一行提交代码按 `git blame` 负全责、保持低圈复杂度、清理 Stray Code 死代码、强制 SAST 与边界单测。
- **LSP 实时反馈环（Decoding AI L4）**：编码循环写完文件后立刻拉取 Language Server 类型/语法诊断，结合冻结测试目录消除编译幻觉。
::::
:::
