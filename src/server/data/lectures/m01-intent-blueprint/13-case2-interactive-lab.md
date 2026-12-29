---
moduleId: m1
chapterTitle: "13 · 案例二详案：前沿论文动态仿真实验室"
---

:::concept{id="m1-concept-case2-simlab" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 案例 02：《把前沿论文变成可交互动态仿真实验室》（编码认知）

#### 一、前沿探讨议题
在按需生成软件（Software on Demand）时代，为什么大模型直接“心算”或画一段动画极易违背物理与数学常识？本案以匀减速刹车、AI 算力缩放曲线与复利回撤为例，展示 **纯数学计算核 + 100 组极端边界测试 + 实时滑块实验台** 如何把死教材变成活实验室。

#### 二、课前本地目录初始化
```bash
mkdir paper-sim-lab && cd paper-sim-lab
mkdir -p papers sim ui data tests
```

#### 三、三步现场跟跑指令（可复制到本地 AI Coding 工具）
1. **Step 1 · 提炼公式与硬边界**：
   > 读取 `papers/` 中的指定章节，先只输出公式定义与不可违背的物理/数理边界（例如 `v >= 0`、`0 <= p <= 1`、严禁输出 `NaN`），不要直接画界面。
2. **Step 2 · 编写纯计算核与 100 组极值测试**：
   > 在 `sim/formulas.ts` 实现纯函数，并在 `tests/bounds.test.ts` 生成 100 组极端与负数输入用例，确认全部断言通过。
3. **Step 3 · 挂载实时滑块与错题库**：
   > 使用 `mafs` 或画布组件渲染双参数对比曲线，拖动滑块实时显示“未截断红线 vs 截断绿线”，并将猜错拐点存入 `data/mistakes.db`。

#### 四、核心边界断言片段
```ts
export function velocityAt(v0: number, decel: number, t: number): number {
  if (!Number.isFinite(t) || t < 0) throw new Error("INVALID_TIME");
  return Math.max(0, v0 - decel * t);
}
```

#### 五、60 秒下课验收与排错
- **验收命令**：`npm test -- tests/bounds.test.ts`（要求 100/100 绿灯）
- **常见卡壳 1（动画流畅但数值倒车）**：说明界面组件自己重写了公式而未调用 `sim/formulas.ts`。
- **常见卡壳 2（极值输入出现 `NaN`）**：检查分母是否为 0 并补充 `Number.isFinite` 守卫。
- **进阶改装方向**：改造成“金融复利与黑天鹅回撤仿真”或“HiMCM 数模敏感性实验台”，后续在 **M5 / M10** 深入。
::::

::::slot{type="fact" ttlDays="180"}
- **教学定位**：编码认知能力，用确定性测试验证专业模型。
::::
:::

:::teacher{id="m1-case2-script" duration="25m" only="instructor"}
### 案例 02 · 25 分钟逐分钟带教台本
- **00–04m（翻车引入）**：演示一段网页 AI 生成的刹车动画，把时间滑块拉到第 8 秒，让全班看到速度变成 `-18 m/s` 原地倒车的荒唐画面。
- **04–17m（三步构建）**：强调“先算对纯函数 + 100 组边界测试，再画交互滑块”，带学生跑通 `paper-sim-lab/`。
- **17–21m（排错剖析）**：指出“看起来很炫的错误动画比报错更危险”，必须把公式和测试锁在一起。
- **21–25m（巡堂验收）**：让学生把任意滑块拉到最大/最小值，核对图表无越界且 `npm test` 100/100 全绿。
:::
