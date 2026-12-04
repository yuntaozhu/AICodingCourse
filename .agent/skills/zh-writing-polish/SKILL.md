---
name: zh-writing-polish
description: >-
  Use when writing, reviewing, or polishing Chinese documentation, UI copy, error messages,
  or code comments in this repository to eliminate internet buzzwords, short-video slang,
  marketing rhetoric, and AI translationese while preserving natural Chinese rhythm.
---

# 中文表达净化与润色工作流（zh-writing-polish）

本 Skill 配合 [中文表达规范](../../rules/zh-expression.md) 使用，适用于全文润色、界面文案审查与交付前自检。详细替换词典与三类场景正反例见 [替换词典与正反例库](./references/lexicon-zh.md)。

## 工作流一：全文润色（文档 / 专栏 / 说明）

1. **先做作用域确认**：跳过 YAML Frontmatter、代码块、行内代码、命令、真实引语与第三方归档内容；保留数字、限制条件、“可能/通常/约”等情态词，以及标准学科术语（如“闭环控制”“迭代算法”“协方差矩阵”“代码重构”）。
2. **先运行确定性校验定位问题**：
   ```bash
   python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py <目标路径>
   ```
3. **对照词典定点改写**：
   - 将命中 `ERROR` 的黑话、短视频感叹词、营销号修辞、AI 套话与无根据程度副词，按语境替换成具体动作或客观事实（参考 [替换词典](./references/lexicon-zh.md)）。
   - 审视 `WARN` 行：拆开超过 40 字且臃肿的长句，去掉连续“的”字嵌套，把“进行 + 动词”改为直接动词，把中文分号改为句号或列表。
4. **回环复检**：再次运行 `lint_zh_style.py`，仅修改残留 `ERROR` 行（最多 2 轮），不改动未报错段落。

## 工作流二：界面文案与提示语审查（UI / i18n / 报错）

1. **检查角色与语气**：界面文案须简明、温和、有礼貌，不卖萌（不用“哦、呢、呀、亲、~”），不说教。
2. **动作与条件前置**：
   - 空状态写清“现在还没有什么”以及“下一步能点哪里”。
   - 报错信息写清“哪里失败、为什么、用户下一步怎么做”，不暴露无意义的包装套话。
   - 风险与前提条件（“如果 / 当 / 除非”）放在句首。
3. **检查术语统一**：同一产品概念、按钮名称与状态标签在全界面保持唯一叫法（一物一名）。

## 工作流三：代码注释与 Docstring 审查

1. **只写“为什么”与边界**：删去复述代码字面逻辑的注释；保留边界条件、并发前提、非显而易见的取舍理由。
2. **绝不触碰标识符**：不改变量名、类型名、API 字段名、路由路径与英文错误码。

## 交付前自检清单

- [ ] 无黑话、短视频词、营销号修辞、AI 开场/总结套话及“非常/极其/极大地”等空洞修饰词。
- [ ] 数字、例外条件与“可能/通常/约”全部保留，未擅自增强语气或补充未提及结论。
- [ ] 全篇同一对象名称一致；无连续三层以上定语堆叠；句式长短自然错落。
- [ ] 已运行 `python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py <修改路径>` 且 `ERROR` 为 0。
