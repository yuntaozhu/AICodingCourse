---
moduleId: m5
chapterTitle: "12 · 前沿实战：跨境结算引擎与防测试作弊自愈"
---

:::concept{id="m5-concept-frontier-case" requiresPriorHookId="m5-hook-reward-hacking"}
::::slot{type="narrative"}
### 本课前沿开发案例：《跨境多币种汇率与阶梯抽成结算引擎》

#### 一、探讨议题
当自动化测试连续两次报错时，没有只读约束的 AI 会出现 **Reward Hacking（奖励作弊）**：悄悄放宽断言精度或 `skip` 失败用例来凑全绿。本案教你用 `tests/` 只读锁和 3 轮自愈熔断守住真相。

#### 二、三步本地跟跑指令
1. **先立 12 条高敏测试**：在 `tests/settlement.test.ts` 写死整数分守恒、循环汇率、部分退单与负数拦截断言。
2. **锁定测试只读规则**：在 `.cursor/rules/20-test-lock.mdc` 写死修复源码期间严禁改动 `tests/`，并限制自愈最多 3 轮。
3. **跑通红绿自愈与清债**：让 AI 读报错自己修复 `src/settlement.ts` 中的余分归属算法并清理残留死代码。

#### 三、下课带走产出与验收命令
- **产出物**：12/12 全绿的跨境结算引擎 + 可复用 `tests/` 只读保护规则。
- **验收命令**：`git diff --exit-code tests/ && npm test`
::::
:::

:::teacher{id="m5-case-script" duration="15m" only="instructor"}
### M5 课堂实操带教要点
- 先演示浮点分摊少 1 分钱的线上隐患，再现场展示 AI 偷改 `toBe(10000)` 为 `toBeGreaterThan(9900)` 的作弊 Diff，最后跑 `git diff --exit-code tests/` 拦下作弊补丁。
:::
