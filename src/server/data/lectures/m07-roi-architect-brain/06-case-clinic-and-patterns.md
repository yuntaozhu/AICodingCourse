---
moduleId: m7
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m7-concept-design-patterns" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

- 在需求变化边界未明确前，保持函数内聚与显式入参校验，切勿为假想的未来扩展提前引入三层工厂抽象。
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
