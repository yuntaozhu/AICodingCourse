---
moduleId: m7
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m7-concept-worked-dialogue" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：按行数夸大 ROI vs 返工率与推理经济学算账
- **失败指令（Bad Prompt）**：
  > `给我写一份周报模板，重点统计每个人用 AI 多生成了多少行代码、采纳率有多高，说明我们研发效率翻了 3 倍。`
  - **AI 实际越界动作**：制造了诱导开发者复制大段冗余代码、拒绝封装公共接口的畸形激励报告。
- **受控 ROI 度量（Good Metrics Spec）**：
  > `按 MTTV、部署返工率、人工 PR Review 净时长与单次任务 Token 成本构建 4 维看板；对模块热图中的高返工节点补充 Strategy/Adapter 边界与简化 ADR，并评估大小模型分层路由省下的推理账单。`
  - **AI 收敛输出**：给出直接定位高返工瓶颈和削减 60% 推理费用的 14 天治债行动方案。

### 真实终端执行演练与预期输出

```bash
# Step 1: 统计近 14 天频繁被一起修改的耦合文件对（寻找隐藏变更爆炸半径）
$ git log --since="14 days ago" --name-only --pretty=format:"" | sort | uniq -c | sort -nr | head -n 10
  18 src/server/routes/legacyOrder.ts
  16 src/web/OrderForm.tsx

# Step 2: 结合返工热点编写 ADR 锁定接口隔离点并配置模型路由比例
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m7-concept-preset-playbooks" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### M7 双层模型路由决策与 KV 前缀缓存排版模板
| 任务分类 | 推荐模型层级 | 上下文排版要求 |
| :--- | :--- | :--- |
| 规则初筛 / 表单字段抽取 / 固定分类 | 轻量快速模型（80% 请求） | 固定 System Prompt 与 Schema 置顶 |
| 跨文件架构变更审查 / 复杂 Trace 归因 | 高推理能力模型（20% 请求） | 仅传入精选 3 文件索引与失败轨迹 |

```text
[前缀冻结区 - 可跨千次请求复用 KV Cache]
1. 全局安全规范 + 固定 JSON Schema 定义 + 术语表
[动态尾缀区 - 严禁提前至前缀]
2. 当前时间戳 / 会话 requestId / 本次用户提问与 Diff
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::

:::concept{id="m7-concept-ce-dyno-subtraction" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### Coding Everything · 测功机口述与换代减法（CE_THICKEN）

**Bad**：`统计本周 AI 多写了多少行，证明效率翻倍。`

**Good**：`导出近 14 天 MTTV、部署返工率、首轮门禁通过率与单任务 Token；对 Top3 耦合文件写 ADR；列出换代后可废弃的 CoT 拐杖规则。`

```bash
git log --since="14 days ago" --name-only --pretty=format:"" | sort | uniq -c | sort -nr | head
```

冷却脱 AI：口述四真指标与一条减法规则。外脑：`ADR-ROI-BASELINE.md` · `_source-kb/m7/links.md`
::::
:::

:::concept{id="m7-concept-ce-routing-table" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### Coding Everything · 路由表与 ADR 最小模板（CE_ROUTING_TABLE）

| 任务类 | 模型层 | 前缀冻结 | 禁止 |
|---|---|---|---|
| 字段抽取 / 分类 | 轻量 | System+Schema 置顶 | 时间戳进前缀 |
| 跨文件架构审查 | 旗舰 | 仅 3 文件索引 | 整仓塞上下文 |
| 换代回归 | 双半区同题 | 固定评测集 | 用 LOC 当通过标准 |

```markdown
# ADR-00X · 模块 X 解耦
- 背景：14 天返工热点
- 决策：抽出 Strategy 接口，AI 只改 adapter 文件
- 后果：换模型时只改路由表，不改业务
- 验真：tsc / test / 返工率周报
```

外脑：`ADR-ROI-BASELINE.md` · `_source-kb/m7/links.md`
::::
:::

