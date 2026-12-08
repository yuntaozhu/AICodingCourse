---
moduleId: m7
chapterTitle: "03 · 高危反例与因果重排"
---

:::misconception{id="m7-misc-loc-kpi" severity="high" mcpGuardrail="禁用代码行数与补全采纳率作为工程绩效指标；新增多处相似 AI 逻辑前必须抽象单一接口并配置任务级模型路由" antiPattern="禁止复制粘贴相同业务逻辑到多个文件，禁止全部简单文本处理无脑绑定最贵推理模型"}
**虚荣指标驱动的拷贝膨胀**：AI 每次复制粘贴 80 行代码只需要 2 秒，如果绩效鼓励代码量，团队会迅速失去整理与删减冗余代码的动力。

```ts twoslash file=misconception.ts
// @errors: 2322
type ValidEngineeringKpi = "MTTV" | "REWORK_RATE" | "FIRST_PASS_RATE";
const vanityKpi: ValidEngineeringKpi = "DAILY_LINES_OF_CODE";
void vanityKpi;
```
:::

:::misconception{id="m7-misc-vanity-and-cache-bust" slideId="m7-heatmap-and-flow" severity="critical" mcpGuardrail="团队效能度量必须以 MTTV、部署返工率与人工审阅净时长为准；提示词前缀保持静态稳定以最大化 KV Cache 命中率" antiPattern="禁止将日均生成代码行数或补全采纳率设为考核指标，禁止把时间戳或随机 ID 拼在长系统提示词最开头"}
**两类常见假ROI：代码膨胀 + 前缀缓存全部失效**：激励代码行数只会诱导复制黏贴；而把每轮随机变化的参数放在 Prompt 开头，则让后端服务端长上下文缓存每次都从第 1 个 Token 重新算起。

```ts twoslash file=misconception-2.ts
// @errors: 2345
declare function evaluateTeamRoi(metric: { trackReworkRate: true; vanityLocWeight: 0 }): void;
// 给予代码行数权重会诱导团队膨胀垃圾代码
evaluateTeamRoi({ trackReworkRate: true, vanityLocWeight: 0.5 });
```
:::

:::concept{id="m7-concept-triage-guide" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 常见翻车模式与分诊规则

- **经典报错场景**：考核工程师“使用 AI 生成代码占比”，导致大家疯狂用 AI 生成冗长样板拉高指标。
- **看似正常实则危险**：前期 Demo 3 天就写出来了，团队立刻承诺下周正式上线，结果后 30% 边缘报错修了两周。
- **上下文或工具失灵**：把过时未维护的旧规则直接跨项目盲目复用，造成新框架里到处报错冲突。
- **止损处置规则**：严格执行 `kb-m7-deprecated-loc-metric`（废除 LoC 指标）与 `kb-m7-roi-baseline-template`。

**临床分诊三问（出现异常时依次核对）**：
1. 本周用 AI 后，是写初稿变快了，还是真正“一次通过少改返工”变多了？
2. 过去一个月写过的好规则和避坑经验，现在能 30 秒找到复用到下一个项目吗？

### 因果重排原理解析（为什么顺序错了就会失败）

- **为什么先建 14 天返工与 MTTV 基线再引入架构改造？** 没有对照基准线，任何“觉得更快了”都逃不过 METR 所揭示的 40% 主观幻觉差。
- **为什么耦合热图排查与接口收敛在路由优化之前？** 先削减模块间改一处崩三处的爆炸半径，再搭配大小模型路由，才能同时降低人工审阅时长与推理账单。
::::

::::slot{type="fact" ttlDays="90"}
- DORA Productivity J 曲线表明：团队刚开始接入 AI 工具时若缺少 DoD 与规范投入，前 2 周极易出现效率先降后升或长期返工上升。
::::
:::

:::parsons{id="m7-parsons-roi" title="按架构治债与 ROI 优化顺序排列以下动作（含 2 个干扰项）"}
1. `建立 MTTV、部署返工率与人工审阅耗时三项基线指标`
2. `利用耦合度热图识别一改就崩三处的高返工核心文件`
3. `抽离单一 Adapter 接口边界并补充简短 ADR 决策说明`
4. `按任务复杂度配置大小模型路由与稳定前缀 KV Cache 复用`
#distractor `把“人均每日提交代码行数增长 200%”设为研发考核红线`
#distractor `关闭所有静态检查以追求短期表面吞吐量`
:::

:::parsons{id="m7-parsons-adr-debt" title="扩展练习：14 天存量仓降债与 ROI 处方落地顺序（含 2 项干扰）"}
1. `抓取近 14 天线上回滚率、PR 审阅耗时与缺陷修复周期作为基准线`
2. `利用耦合热图定位改动一处导致多处测试损坏的高风险模块`
3. `将重复业务分支收敛为统一接口并用简明 ADR 记录边界约定`
4. `配置大小模型路由与前缀缓存策略后开展同周期指标复测`
#distractor `将每日 AI 代码生成行数作为程序员季度绩效主要加分项`
#distractor `把团队全部非结构化任务强行切给最贵最高延迟模型运行`
:::
