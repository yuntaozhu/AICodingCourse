---
moduleId: m7
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m7-concept-design-patterns" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

#### Adapter / Strategy 收敛变化与分级模型路由（Targeted Adapter & Tiered Routing）
- **核心目标**：消除复制黏贴造成的爆炸半径，同时按任务难度分层调用模型控制推理账单。
- **变化轴与问题**：AI 遇到新场景常倾向再复制一份相似函数而不做归纳，且全流量走昂贵推理模型造成预算黑洞。
- **最简可用实现**：
```ts
// 把重复出现的 3 处规则合并为参数化映射表
```
- **模式边界解法**：
```ts
export const ROUTING_POLICY: Record<'simple' | 'complex', 'fast-lite' | 'reasoning'> = {
  simple: 'fast-lite',
  complex: 'reasoning',
};
```
- **AI 协作规范**：当同逻辑在全库出现 3 次以上再切 Strategy 边界并附简明 ADR。稳定提示前缀放请求顶部。
- **代价与反例警示**：需要额外花 10 分钟评估抽象点并编写 1 份简明 ADR，避免为了假想需求过度设计。
- **客观验收项**：
  - 相同提示词前缀命中 KV Cache
  - 连续两周跟踪 MTTV 与部署返工率下降
- **何时坚决不用（防过度抽象）**：只在一个地方出现一次的特例分支，直接保留普通 if/else 即可。
::::

::::slot{type="fact" ttlDays="120"}
- 工程模式自检四问：① 当前真实的变化点是什么？② 不用模式会坏在哪里？③ 引入抽象后新人读懂难度增加了多少？④ 现阶段能否先用更简单的纯函数替代？
::::
:::

:::concept{id="m7-concept-case-clinic" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 真实工程案例诊所与迁移路径

- 对应主线案例 `workspace-ticket-kb`：将工单提交、权限校验、异步审计与知识检索引入可追溯测试，确保每步修改不破坏既有约束。

#### 跨场景迁移要点
- 无论面向团队内部工具还是对外商业产品，都须坚持“先划边界、再做最小切片、用客观命令验真”。
::::

::::slot{type="primer" audience="pm"}
**非技术背景同学如何参与案例诊所**：不必陷入具体语法细节，只需抓住三件事——输入边界有哪些禁止字段、异常发生时用户看到什么明确提示、上线前由谁执行了哪一条客观检查。
::::
:::
