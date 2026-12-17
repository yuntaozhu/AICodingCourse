---
moduleId: m7
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m7-concept-design-patterns" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

#### Strategy / Adapter 解耦与模型路由
- **适用变化点**：高返工模块与「一律打旗舰模型」的账单膨胀并存；需要把业务策略与模型供应商解耦。
- **缺少该模式的风险**：虚荣 KPI（LOC/补全采纳率）奖励复制粘贴；换模型时全仓改提示词。
- **抽象引入代价**：要写短 ADR、维护路由表与 KV 前缀冻结区。
- **小规模最简替代方案**：个人周末脚本可先手工选模型，不必上完整路由中台。
- **客观验收**：MTTV / 部署返工率 / 首轮门禁通过率 / 单任务 Token 成本四指标可查询；ADR 10 行以上。
::::

::::slot{type="fact" ttlDays="90"}
- 工程模式自检四问照旧。Coding Everything：虚荣 LOC 让渡判断；外脑与 ADR 才是资产；换代减法清理拐杖层。
::::
:::

:::concept{id="m7-concept-case-clinic" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 真实工程案例诊所与迁移路径

#### CASE 01 · LOC 奖金制引发的四倍膨胀
- **实际问题起点**：把「人均日提交行数」写入考核后，工单工作台鉴权/限流被复制 5 份，全部打最贵模型；上线周期反而变慢，返工率升至 45%。
- **系统构建产物**：废除 LOC KPI；上线 MTTV / Rework / First-Pass / 人工评审时长看板；大小模型路由（80% 轻量 / 20% 旗舰）；高耦合热点抽 Strategy 并写 ADR。
- **客观核验方式**：
  ```bash
  git log --since="14 days ago" --name-only --pretty=format:"" | sort | uniq -c | sort -nr | head -n 10
  # 看板：MTTV、Deployment Rework Rate、First-Pass Verification Rate
  ```
- **当前边界与诚实限制**：课堂基线实验不可包装成「已证明本公司 ROI 翻倍」。

#### CASE 02 · 换代减法：拐杖规则清理
- **实际问题起点**：为迁就旧模型写了 12 条「多解释一步」类 CoT 拐杖；换代后延迟与费用上升，正确率无增益。
- **系统构建产物**：快变量（提示词/路由）与慢变量（架构 ADR）分离；换代清单：保留 / 微调 / 废弃；禁止把思维链话术固化进 `.mdc`。
- **客观核验方式**：A/B 同题测功（新旧模型）对比退出码与人工评审时长；废弃规则从 alwaysApply 移除并记入外脑。
- **当前边界与诚实限制**：减法是治理动作，须人拍板，不可由 Agent 自行删生产规则。

#### 跨场景迁移要点
- 指标选真东西；路由省钱；ADR 锁半径；写回 `ADR-ROI-BASELINE.md` 与 `_source-kb/m7/links.md`。
::::

::::slot{type="primer" audience="pm"}
产品/负责人只问：我们还在奖励行数吗？返工率周报在哪？换模型时谁负责做减法清单？
::::
:::
