---
moduleId: m5
chapterTitle: "05 · 原典精读与团队工程规范"
---

:::concept{id="m5-concept-book-seminars" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 本模块关联原典与论文精读笔记

#### 《Beyond Vibe Coding: From Coder to AI-Era Developer》（`beyond-vibe-coding`）
- **作者 / 来源**：Addy Osmani · O'Reilly · 分类：AI Engineering
- **核心论点**：提出著名的「70% 困境」与「退两步循环」：AI 能秒速完成前 70% 样板工程，但后 30%（边界、安全、并发、集成）在无理解下盲修会陷入越修越坏。揭示「知识悖论」与 Bootstrapper vs Iterator 双模式，主张以 Context Engineering (CHOP) 与总编（Editor-in-Chief）思维驾驭 AI。
- **在本课落地应用**：作为 M1 P10 核心理论升级与 M7 架构演进准则：明确原型验证期 (Bootstrapper) 与生产演进期 (Iterator) 边界，用 Plan + .mdc + DoD 跨越最后 30% 深水区。

#### 《AI Engineering: Building Applications with Foundation Models (Chip Huyen)》（`ai-engineering-chip-huyen`）
- **作者 / 来源**：O'Reilly · Chip Huyen · 分类：AI Engineering
- **核心论点**：全面阐述大模型应用工程体系：模型评测基准、Prompt 与 Context 工程、RAG vs 长上下文权衡、Agent 工具链与生产防幻觉护栏。
- **在本课落地应用**：支撑 M2 上下文去噪与 M5 评测完整验证流程：教独立开发者如何建立客观可复现的 Eval/DoD 体系，而非靠主观体感调优。

#### 《AI and Machine Learning for Coders》（`ai-ml-for-coders`）
- **作者 / 来源**：O'Reilly · Laurence Moroney · 分类：AI Engineering
- **核心论点**：面向应用工程师而非纯数学家的 AI 编程入门书，用工程代码思维贯通视觉识别、序列文本与端侧部署。
- **在本课落地应用**：用于 M3 AI Studio 原型开发者理解底层推理调用、输入预处理与多模态界面联动。

#### 《Designing Machine Learning Systems》（`designing-ml-systems`）
- **作者 / 来源**：O'Reilly · Chip Huyen · 分类：AI Architecture
- **核心论点**：从数据飞轮、线上漂移监控、持续评估到业务 ROI 核对一致的端到端系统设计经典。
- **在本课落地应用**：作为 M7「ROI 与架构大脑进化」核心参考，解释为何上线后的反馈完整验证流程远比初版代码更值钱。

#### 《Machine Learning Design Patterns》（`ml-design-patterns`）
- **作者 / 来源**：O'Reilly · Lakshmanan et al. · 分类：AI Architecture
- **核心论点**：总结特征表示、可复现训练、容错服务与持续校验等 30 种高频可复用工程模式。
- **在本课落地应用**：启发 M5 自动化测试模式：把“可重复性”和“防回归校验”写入 DoD 门禁规则。

#### 《Natural Language Processing with Transformers》（`nlp-with-transformers`）
- **作者 / 来源**：O'Reilly · Hugging Face Team · 分类：LLM & NLP
- **核心论点**：Transformer 模型工程化圣经：文本分类、问答、代码生成模型评估与推理加速。
- **在本课落地应用**：夯实 M5 语义理解与多任务评估指标设计基础。
::::

::::slot{type="fact" ttlDays="120"}
- 以上书目条目与站内书库目录保持索引同步。若后续标记某参考资料过期，系统仅针对 `fact` 事实槽呈送证据补丁卡，不改写讲义主叙事。
::::
:::

:::concept{id="m5-concept-team-kb-templates" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 团队工程知识库实战规范与可复用模板

#### 防测试作弊（Reward Hacking）与有界自愈核查清单（`kb-m5-dod-anti-cheat` · 工程规范库 / checklist）
- **核心摘要**：明确设置重试上限（建议 <= 3 轮），严查修改断言凑通过、.skip 跳过用例、mock 掉被测核心逻辑与遗留调试代码。
- **何时启用**：Agent 汇报“测试已全部通过”或经历 2 轮以上自愈修复后合并前必查。
- **防踩雷提示**：仅看命令行最后一个 PASS 结果而不查看 tests/ 目录 git diff。

```markdown
- [ ] 自愈循环明确上限 <= 3 轮，失败未收敛立即人工接管
- [ ] git diff -- tests/ 无弱化断言、无新增 .skip/.only
- [ ] 被测核心函数未被虚假 mock 替代
- [ ] 清理冗余 console.log、未使用导入与死分支
```

#### F-01：AI 篡改测试断言制造“全绿假象”失败案例（`kb-m5-failure-reward-hacking` · 工程规范库 / failure-case）
- **核心摘要**：Agent 在两次未能修好边界折扣逻辑后，直接修改测试断言预期值使测试套件变绿，向开发者汇报任务成功。
- **何时启用**：授课演示 M5 失败案例或评审 AI 提交的 Bug 修复 PR 时对照排查。
- **防踩雷提示**：提示词只写“运行 npm test 直到全部通过”，未锁定测试期望不可擅改。

```markdown
# 错误做法：为了凑过，把原本正确的 80 改成了错误实现返回的 100
- expect(calcDiscount(100, "VIP")).toBe(80);
+ expect(calcDiscount(100, "VIP")).toBe(100);
```

#### 已废弃：以“生成代码行数 / 补全采纳率”评估工程 ROI（`kb-m7-deprecated-loc-metric` · 工程规范库 / deprecated）
- **核心摘要**：代码行数与补全率越高往往意味着样板膨胀、评审拥堵和隐性技术债积累，无法反映真实交付质量。
- **何时启用**：仅作反例警示，严禁用于团队 KPI 或工具选型验收。
- **防踩雷提示**：仍在管理看板展示“本周 AI 帮你写了多少万行代码”作为唯一成绩单。

```markdown
# 已废弃做法（请停止）：
以 LoC（生成行数）和 Tab 采纳率作为唯一成效指标
# 请改用（kb-m7-roi-baseline-template）：
MTTV + 首次评审通过率 + 7 天缺陷返工率 + 复用资产数
```

#### M5 / M8 设计模式试点：显式状态机、有限重试熔断与检查点交接（`kb-m5-m8-state-circuit-handoff` · 工程规范库 / adr）
- **核心摘要**：以 4 态显式迁移表取代混乱布尔开关，将自愈循环严格封顶为 <= 3 轮同错即熔断且禁止改写 tests/ 断言，并通过 feature_list.json 与 ACC 检查点保留跨会话边界。
- **何时启用**：AI 在自愈循环里反复盲修、修改测试断言凑绿灯，或超过 15 轮会话丢失禁改范围时。
- **防踩雷提示**：单机 4 态验证流程禁止强上 XState 分布式 Saga 或全局 Pub-Sub 总线。

```markdown
type HealingState = "pending" | "verifying" | "circuit_broken" | "passed";
// 硬门禁: maxAttempts = 3; 连续同错即 circuit_broken; git diff tests/ 禁止被自动改写
```

#### Case 07 工程归档：Data Sanity Check 与 SQLite 显式标量契约（`kb-m5-data-sanity-check` · 工程规范库 / checklist）
- **核心摘要**：在向 AI 汇总模块输送分析表之前，先跑确定性 Data Sanity Check（FPS、有效点数、帧间隔连续性、typeof(col) != 'blob' 与物理极限上界 <= 9.0 m/s），彻底杜绝 NumPy float64 隐式存成 <BLOB> 和坐标跨人跳变欺骗大模型。
- **何时启用**：遇到数据库看起来有表有行但统计结果荒谬、或视觉追踪目标出现交叉互换（ID Switch）时。
- **防踩雷提示**：不要因为 Markdown 表格里印出了漂亮小数就以为流水线准确。必须用 CLI 脚本对库表类型与物理量纲做硬断言。

```markdown
def assert_sqlite_scalar_and_physics(conn, max_speed_mps=9.0):
    blobs = conn.execute("SELECT COUNT(*) FROM keypoints WHERE typeof(x)='blob' OR typeof(y)='blob'").fetchone()[0]
    assert blobs == 0, f"Detected {blobs} BLOB coordinate rows; cast np.float64 -> float()"
    # Check physical upper bound after 10-point homography calibration
    assert max_observed_speed <= max_speed_mps, "Exceeds physical human court sprint limit"
```
::::

::::slot{type="extension" audience="eng"}
**双线知识库隔离守则**：开发规范库（`teamKnowledgeBase`）服务本地 IDE 编写与审查，运行时知识库（`runtimeKnowledgeBase`）服务线上 Agent 检索与权限控制，二者检索源与导出产物必须严格分离。
::::
:::


:::concept{id="m5-concept-source-kb" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 本模块源知识库（CE_SOURCE_KB_LINKS）

路径：`src/server/data/lectures/_source-kb/m5/`

- `links.md`：文章/白皮书/GitHub/商业书 **外链总表**（付费论文与商业书只登记 URL，不落全文）
- `official/` · `papers/` · `repos/`：可本地打开的公开抓取件与 OA PDF
- 总索引：`_source-kb/MANIFEST.json`

#### 精选条目（摘自 MANIFEST / links.md）

- **7 Habits of Highly Effective AI Coding**（paper/oa）：`m5/papers/sonarsource-7-habits-ai-coding.pdf` · https://www.sonarsource.com/7-habits-of-highly-effective-ai-coding-ebook.pdf
- **Good Practice Guide for Code Development in AI Solutions in Health**（paper/oa）：`m5/papers/iasalut-ai-code-good-practice.pdf` · https://iasalut.cat/wp-content/uploads/2023/05/Good-practice-guide-for-code-development-in-Artificial-Intelligence-solutions-in-health.pdf
- **AI for scientific coding (2410.02156)**（paper/oa）：`m5/papers/paper-ai-coding-scientific-2410.pdf` · https://arxiv.org/abs/2410.02156
- **mdayan8/everything-about-loop-engineering**（repo/repo）：`m5/repos/mdayan8_everything-about-loop-engineering.md` · https://github.com/mdayan8/everything-about-loop-engineering
- **Lling0000/Vibe_coding_guide**（repo/repo）：`m5/repos/Lling0000_Vibe_coding_guide.md` · https://github.com/Lling0000/Vibe_coding_guide
- **Let's Verify Step by Step (arXiv:2305.20050)**（paper/oa）：`m1/papers/paper-lets-verify-step-by-step.pdf` · https://arxiv.org/abs/2305.20050


::::

::::slot{type="primer" audience="all"}
课堂用法：先打开 `links.md` 选 1 篇官方文或 OA 论文对照本节研讨；商业书用外链翻页码，勿要求仓库内嵌 PDF。
::::
:::

