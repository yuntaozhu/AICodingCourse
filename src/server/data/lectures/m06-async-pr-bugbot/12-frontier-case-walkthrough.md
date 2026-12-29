---
moduleId: m6
chapterTitle: "12 · 前沿实战：AI 提示词资产库安全加固与独立审查"
---

:::concept{id="m6-concept-frontier-case" requiresPriorHookId="m6-hook-large-pr"}
::::slot{type="narrative"}
### 本课前沿开发案例：《多租户 AI 提示词资产库安全加固与并发修补》

#### 一、探讨议题
同一个对话窗口“自写自审”几乎查不出越权与并发漏洞。本案通过开启独立审查上下文（单次不超过 200 行 Diff），亲手为原型补齐三道工业级安全防线。

#### 二、三步本地跟跑指令
1. **Zod 强校验 + 租户硬隔离**：所有读取与更新接口在 SQL 层强制锁定 `tenant_id = ?`。
2. **乐观锁并发保护 + 无损迁表**：通过 `ALTER TABLE ADD COLUMN version` 保留历史提示词，并发冲突返回 `409 Conflict`。
3. **三层敏感信息防护**：运行 `npm run check:precommit` 阻断 `sk-`/`ghp_` 明文密钥与类型报错。

#### 三、下课带走产出与验收命令
- **产出物**：安全加固版资产库 + 无损迁移脚本 + 本地提交前自检脚本。
- **验收命令**：`npm run check:precommit && npm test`
::::
:::

:::teacher{id="m6-case-script" duration="15m" only="instructor"}
### M6 课堂实操带教要点
- 先演示“单测全绿”的原型如何被跨租户请求与并发覆盖击穿，再开启全新无历史会话审查 Diff，重点演练红灯（越权/密钥）一票否决。
:::
