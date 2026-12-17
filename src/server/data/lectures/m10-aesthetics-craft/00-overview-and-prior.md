---
moduleId: m10
moduleCode: M10
version: "2026.12"
ttlDays: 90
spineRepo: "workspace-ticket-kb"
bookRefs:
  - bookId: "the-vibe-coders-handbook-2026"
    pages: [44, 53]
  - bookId: "beyond-vibe-coding"
    pages: [90, 96]
  - bookId: "storytelling-with-data"
    pages: [36, 48]
title: "前端审美与工程信噪比：消除 AI Slop、WCAG 2.2 AA 与交互三态"
estimatedReadingMinutes: 60
estimatedTeachingMinutes: 60
antiFittingDimensions:
  - boundary_setting
  - reverse_teaching
sandboxIds: ["ui-inspiration", "m10-sandpack-wcag"]
slideDeckRef: "Module10"
anchors:
  - sectionId: "sec-1-hook"
    slideId: "m10-ai-slop-hook"
    slideLabel: "紫蓝 Bento 渐变与低对比度灰字"
  - sectionId: "sec-2-principle"
    slideId: "m10-signal-to-noise"
    slideLabel: "高信噪比布局与 WCAG 2.2 AA 阈值"
  - sectionId: "sec-3-contract"
    slideId: "m10-visual-spec-diff"
    slideLabel: "清透科研白卡与三态对比 Diff"
  - sectionId: "sec-4-lab"
    slideId: "m10-sandpack-refactor"
    slideLabel: "无障碍改写与对比度校验"
  - sectionId: "sec-5-reverse"
    slideId: "m10-mcp-style-export"
    slideLabel: "反 AI Slop .mdc 约束规则导出"
---

# M10 导览、先验门控与核心原理

> <!-- CE_CONTROL_CONSOLE -->
> **Coding Everything 控制台**：主攻闸门 **①意图与权限 · ②反馈与验真**。视觉规格=控制台输入契约。
> - 人必须拍板：视觉规格终裁；反 AI Slop 规则是否入库；三态 DoD 是否全绿
> - 可跑验真：`对比度/WCAG 检查命令` · `三态 UI 对照`
> - 外脑写回：`anti-ai-slop.mdc`、`kb-m10-anti-ai-slop-spec.md`、`_source-kb/m10/links.md`
> - 源知识库链接索引：`src/server/data/lectures/_source-kb/m10/links.md`（付费论文/商业书仅外链）
> - **本地源知识库精选（CE_KB_LOCALS）**：`m10/papers/paper-google-kaggle-prompt-pdf.pdf` · `m10/repos/openai_openai-cookbook.md` · `m2/official/official-openai-prompt-eng.md` · `m1/repos/datawhalechina_easy-vibe.md`


> **模块核心问题**：如何消除千篇一律的“AI 模板味”，用结构化视觉规格与可调源码参数实现稳定美观的前端？

:::hook{id="m10-hook-ai-slop" slideId="m10-ai-slop-hook" kind="prediction"}
### 先猜后看：发光渐变弹窗的真实可用性危机
产品要求 AI 为 **企业知识与工单协同工作台** 做一个工单列表卡片。AI 交出了一版默认样式：暗黑背景配紫蓝霓虹描边、卡片内塞满 6 个发光图标、正文全用浅灰 `#71717a`，并且为了去掉蓝色轮廓线加了 `outline-none`。

把这套界面放到真实办公显示器、笔记本强光环境以及无障碍审计工具下，首先触红灯的问题是什么？
- A. 渐变圆角太大导致 GPU 崩溃
- B. 文本对比度跌破 WCAG 4.5:1 标准且键盘焦点不可见，同时缺少加载与报错态
- C. Tailwind 类名太长导致打包失败
:::

:::answer{for="m10-hook-ai-slop" correctOption="B"}
过度装饰会压低页面信噪比：深底浅灰文字经常只有约 3.5:1 对比度（达不到 WCAG 2.2 AA 的 4.5:1），`outline-none` 会让键盘切换焦点时完全失明，且 AI 常漏写空状态和错误重试态。
:::

:::concept{id="m10-concept-craft" slideId="m10-signal-to-noise" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
好的工程界面不是往卡片里加更多徽章、阴影和渐变，而是提高信息密度与扫描效率。提示词里写“做得高端大气现代风”，模型只会掏出满屏发光卡片。有效做法是直接给出**浅色基准 Token**、**局部结构参照**和明确的 **Don'ts 禁用清单**。

每个业务视图必须完整覆盖加载态（Loading）、空态（Empty，明确写清还没有什么与下一步能点哪里）、错误态（Error，保留重试动作）以及数值等宽排布（`tabular-nums`）。
::::

::::slot{type="fact" ttlDays="90" bookIds="the-vibe-coders-handbook-2026,beyond-vibe-coding,storytelling-with-data"}
- **WCAG 2.2 AA 硬阈值**：常规正文与背景对比度 **≥ 4.5:1**（SC 1.4.3）。大号标题及控件边框与图标对比度 **≥ 3:1**（SC 1.4.11）。键盘导航必须保留高对比可见焦点环（SC 2.4.11），禁止裸用 `outline-none`。
- **数据墨水比（Data-Ink Ratio）**：删除不承载区分意义的渐变底色和冗余边框，用规整网格和字号层级建立视觉焦点。
- **原典溯源**：`[storytelling-with-data P.36–48]` 对克制用色与去杂波的论证。`[the-vibe-coders-handbook-2026 P.44–53]` 对前端组件体系分工的梳理。
::::

::::slot{type="primer" audience="all"}
**参考库使用原则**：从组件参照库中提取版式密度、状态反馈与间距节奏，用文字约束和组件参数写进界面规范，不得直接复制他站的品牌文案、商标图或专有视觉素材。
::::

::::slot{type="extension" audience="pm"}
**产品评审 4 问**：验收界面原型时依次核对：不看颜色仅看排布能分清层级吗？字号与对比度达标吗？断网或无数据时界面怎么提示？仅用 `Tab` 键能走完所有提交按钮吗？
::::
:::

:::concept{id="m10-concept-human-ai-boundary" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 模块学习目标与在课程中的承接位置

**课程 DAG 承接定位**：`M10` 位于 Track 1 收官位置。当你已经通过 `M9`/`M3` 做出可信后端切片后，`M10` 为你建立高信噪比、低对比度清零与完整键盘可访问性的清透界面工程标准，并将视觉准则固化为可跨项目复用的 `.mdc` 规则，无缝衔接 Track 2。

- 掌握本模块的核心工程控制契约与验证手段。

**本课完成时应产出的客观证据**：
- 视觉剖析表（布局/层级/间距/排版/响应式）与 AI 可检查组件规格（VISUAL_TEARDOWN_COMPONENT_SPEC.md）

### 传统方式与受控 AI 工程模式对照

| 维度 | 传统手工开发 | AI 辅助工程（受控规范） |
| :--- | :--- | :--- |
| **视觉输入表达** | 靠设计师出完整 Figma 标尺、间距 Token 与交互状态图，前端逐像素还原。 | AI 能在秒级搭出骨架，但若只给“好看现代风”，模型必用千篇一律的紫蓝渐变、圆角堆砌与虚假装饰。 |
| **交互完备度** | 有经验前端会自然检查空态、错态、移动端换行与键盘焦点。 | AI 默认只顾桌面端“理想满数据状态”，遗漏 Navbar 展开态、Footer 窄屏挤压与无障碍对比度。 |
| **可微调资产归档** | 手工维护公司基础设计组件库与样式变量文件。 | 采用“局部截图 + 离散参数（如圆角/阴影/排版阶梯）+ 技术栈核对一致源码”喂料，复现稳定可调。 |

- **瓶颈转移结论**：重点从“手写 CSS 动画太慢”变成“缺乏明确结构视觉规格导致高返工与低质模板味堆砌”。

### 人机裁决分工边界

- **人类裁决**：目标页的核心信息任务、主色调比例与严禁出现的装饰噪音清单
- **人类裁决**：是否核对一致自身仓库既有组件框架及响应式断点策略
- **人类裁决**：视觉走查时对对比度、空/错态与可访问性是否放行
- **AI 起草**：依据结构化剖析规格表生成核对一致指定技术栈（如 React + Tailwind）的界面骨架
- **AI 起草**：快速输出空态、加载占位、异常报错态的配套组件状态分支
- **人机协同节奏**：人剖析布局与参数约束 -> AI 生成初版 -> 人检查移动断点、交互展开态与对比度 -> 局部微调补齐三态 -> 验收留存规格。

**禁止外包给 AI 自主拍板的事项**：
- 品牌调性主次权衡与真实信息密度取舍（禁止机械混搭多个参考站）
- 版权合规把关（只剖析布局与设计系统规律，绝不抄袭第三方版权文案、品牌 Logo 与专有图库）
::::

::::slot{type="fact" ttlDays="120"}
- **WCAG 2.2 AA 强制可读性指标**：普通文本对比度至少 **4.5:1**，大号字与交互控件边框至少 **3:1**。SC 2.4.11 规定键盘聚焦轮廓不能被页面其他悬浮元素遮挡。
- **Data-Ink Ratio（源自 *Storytelling with Data*）**：每一像素装饰边框和背景色都应服务于信息层级区分，删除无法提升理解速度的发光渐变。
::::
:::
