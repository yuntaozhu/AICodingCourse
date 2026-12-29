---
moduleId: m10
chapterTitle: "12 · 前沿实战：离散设计令牌打造高信噪比看板"
---

:::concept{id="m10-concept-frontier-case" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 本课前沿开发案例：《用离散设计令牌把“紫色渐变 AI 模板”改造成 Linear 级数据看板》

#### 一、探讨议题
当大模型生成界面几乎零成本时，为什么绝大多数 AI 页面一眼就能看出廉价模板味？本案将品味编码为离散令牌与三态规则。

#### 二、三步本地跟跑指令
1. 建立 `tokens.css` 锁定色板、字体层级与边框对比度。
2. 补齐 Loading / Empty / Error 三态组件。
3. 使用局部参考截图与 `.mdc` 约束规则固定生成品质。

#### 三、下课带走产出与验收命令
- **产出物**：`tokens.css` + 三态完备看板。
- **验收命令**：`npm run build`（双端零横向溢出、正文对比度 >= 4.5:1）
::::
:::

:::teacher{id="m10-case-script" duration="12m" only="instructor"}
### M10 课堂实操要点
- 现场把一段刺眼紫蓝渐变卡改成清透高对比度白卡，并触发网络断开验证 Error 状态卡是否清晰。
:::
