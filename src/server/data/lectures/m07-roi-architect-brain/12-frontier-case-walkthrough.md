---
moduleId: m7
chapterTitle: "12 · 前沿实战：多模型比价控制台拆层抢救与上线"
---

:::concept{id="m7-concept-frontier-case" requiresPriorHookId="m7-hook-loc-vanity"}
::::slot{type="narrative"}
### 本课前沿开发案例：《抢救 1000 行崩溃的“AI 多模型比价与实时路由控制台”》

#### 一、探讨议题
为什么 AI 写前 70% 只要半小时，接入第 4 个大模型时却改一处坏两处？本案把“70% 魔咒”拉回真实代码手术台，亲手拆层并发布上线。

#### 二、三步本地跟跑指令
1. **四层手术拆分**：将耦合大文件拆成 `ui/CompareBoard.tsx`、`router/modelRouter.ts`、`storage/evalStore.ts`、`tests/router.test.ts`（单文件 <= 250 行）。
2. **补齐 5 条回归锁**：锁死 Token 计费精度、单模型超时降级与旧版存储键名兼容。
3. **小切片加模型并上线**：单轮仅改 3 个文件接入新模型，过测试后打 Git Tag 并运行 `npm run build` 部署。

#### 三、下课带走产出与验收命令
- **产出物**：四层模块化多模型评测台仓库 + 全绿回归测试 + 线上可访问链接。
- **验收命令**：`npx tsc --noEmit && npm test && npm run build`
::::
:::

:::teacher{id="m7-case-script" duration="15m" only="instructor"}
### M7 课堂实操带教要点
- 先演示盲改第 4 个模型时 Token 计费错乱与历史清空现场，再现场拆出 `router/modelRouter.ts` 纯函数并跑绿 5 条回归测试。
:::
