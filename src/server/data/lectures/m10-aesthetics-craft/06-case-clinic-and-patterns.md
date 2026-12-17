---
moduleId: m10
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m10-concept-design-patterns" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

#### 高对比 Token 体系与三态完备渲染（Accessible Tokens & Complete States）
- **核心目标**：消除低对比度灰字与缺少空白/加载/出错状态的“仅演示界面”。
- **变化轴与问题**：大模型偏爱炫目深色渐变和删掉焦点轮廓，并在空数据传入时直接白屏或崩掉。
- **最简可用实现**：
```ts
// 明确标注主字 slate-900、辅字 slate-600，必写 loading/empty/error 分支
```
- **模式边界解法**：
```ts
export interface ViewState<T> { loading: boolean; error: string | null; items: T[] }
export const CONTRAST_MIN = 4.5;
```
- **AI 协作规范**：生成 React/CSS 前要求从局部白卡截图或固定 Token 表起步，禁止模糊修饰词。
- **代价与反例警示**：需要显式多写 3 个边界状态展示片段，但消除了强光下看不清和交互卡死抱怨。
- **客观验收项**：
  - 普通正文对比度 >= 4.5:1
  - 全部按钮具备可见 focus-visible 轮廓
- **何时坚决不用（防过度抽象）**：纯命令行后台脚本或无界面批处理服务无需引入 UI 状态机。
::::

::::slot{type="fact" ttlDays="120"}
- 工程模式自检四问：① 当前真实的变化点是什么？② 不用模式会坏在哪里？③ 引入抽象后新人读懂难度增加了多少？④ 现阶段能否先用更简单的纯函数替代？
::::
:::

:::concept{id="m10-concept-case-clinic" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 真实工程案例诊所与迁移路径

#### CASE 05 · AI Novel Studio · 本地优先长篇创作工作台
- **实际问题起点**：长篇小说设定动辄数十万字，AI 直接续写会不断改崩早期人物设定，且一次性改代码容易覆盖原有草稿。
- **系统构建产物**：把“基础保存 → 三层大纲 → 人物记忆库 → 续写引擎”拆成独立模块逐块锁死，并将“作者正式设定”与“AI 草稿建议”强隔离。
- **客观核验方式**：自动化测试套件全通过 + 创作者手动验证章节回滚与数据不丢失。
- **当前边界与诚实限制**：已实现个人创作者真实项目归档。适用于展示非技术学习者如何驾驭 AI 工程化开发。

#### CASE 06 · 哲学研究平台 · 原典对照与防幻觉引文工作台
- **实际问题起点**：AI 辅助哲学与人文研究时极易伪造原典页码或混淆不同学派概念边界。
- **系统构建产物**：按“概念界定 → 核心论点 → 常见反驳 → 权威出处”组织检索上下文与引文锚点，强制要求缺出处时安全拒答。
- **客观核验方式**：原典卷次核查 + 负向“无出处必须拒答”用例验证。
- **当前边界与诚实限制**：已实现研究工作台原型。持续扩充原典语料需经著作权与学术合规审查。

#### 跨场景迁移要点
- 无论面向团队内部工具还是对外商业产品，都须坚持“先划边界、再做最小切片、用客观命令验真”。
::::

::::slot{type="primer" audience="pm"}
**非技术背景同学如何参与案例诊所**：不必陷入具体语法细节，只需抓住三件事——输入边界有哪些禁止字段、异常发生时用户看到什么明确提示、上线前由谁执行了哪一条客观检查。
::::
:::

:::concept{id="m10-concept-ce-anti-slop" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### CASE · 紫蓝 Bento 低对比「AI Slop」翻车（CE_THICKEN）

- **起点**：Agent 默认紫靛渐变 + slate-400 小字；缺 empty/error 态。
- **产物**：Token 表（正文对比 ≥4.5:1）+ 三态 DoD + 反 Slop `.mdc` 导出外脑。
- **验真**：

```bash
# 课堂以清单勾选 + 截图对照（axe / 对比度工具）
echo "contrast>=4.5 focus-visible loading/empty/error"
```

- **诚实边界**：审美终裁在人；规则锁边界不锁创意路径。外脑：`anti-ai-slop.mdc` · `_source-kb/m10/links.md`
::::
:::
