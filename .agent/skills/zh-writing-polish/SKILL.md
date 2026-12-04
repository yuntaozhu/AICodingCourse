---
name: zh-writing-polish
description: >-
  Use when writing, reviewing, or polishing Chinese documentation, UI copy, error messages,
  or code comments in this repository to eliminate internet buzzwords, short-video slang,
  marketing rhetoric, and AI translationese while preserving natural Chinese rhythm.
---

# 中文表达净化与润色工作流（zh-writing-polish）

本 Skill 配合 [中文表达规范](../../rules/zh-expression.md) 使用，适用于全文润色、界面文案审查与交付前自检。替换词典、AI 句癖改写对照与三类场景正反例见 [替换词典与正反例库](./references/lexicon-zh.md)。

## 工作流一：全文润色（文档 / 专栏 / 说明）

1. **确认作用域**：跳过 YAML Frontmatter、代码块、行内代码、命令、真实引语与第三方归档内容；保留数字、限制条件、“可能/通常/约”等情态词，以及标准学科术语（如“闭环控制”“迭代算法”“协方差矩阵”“代码重构”）。
2. **先跑校验定位**：
   ```bash
   python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py <目标路径>
   ```
3. **去污与炼句（两步走）**：
   - **先除黑话**：把命中 `ERROR` 的黑话、短视频感叹词、营销号修辞、AI 套话与空洞副词，按语境换成具体动作与真实细节。
   - **再顺文气**：检查 `WARN` 提示与长句，把“在……的背景下”“通过……实现”“致力于/旨在”“进行+动词”和层层嵌套的“的”字拆开重组，让主谓宾紧凑有力，并列短语词性对称、长短错落。
4. **回环复检**：再次运行 `lint_zh_style.py`，仅修改残留 `ERROR` 行（最多 2 轮），不改动未报错段落。

## 工作流二：界面文案与提示语审查（UI / i18n / 报错）

1. **口吻分寸**：简明、温和、平视读者；不用“哦、呢、呀、亲、~”，不喊口号，不说教。
2. **动作与条件前置**：
   - 空状态写清“现在还没有什么”以及“下一步能点哪里”。
   - 报错信息写清“哪里出错、可能原因、下一步怎么办”。
   - 前提条件或风险提示把“如果 / 当 / 除非”放在句首。
3. **一物一名**：同一按钮、状态标签与产品模块在全界面保持唯一称呼。

## 工作流三：代码注释与 Docstring 审查

1. **只解释“为什么”与边界**：删去复述代码字面意思的注释；写清边界条件、并发约束与取舍依据。
2. **绝不触碰标识符**：不改变量名、类型名、API 字段名、路由路径与英文错误码。

## 交付前自检清单

- [ ] 无黑话、短视频词、营销号修辞、AI 套话及“非常/极其/极大地”等空洞修饰词。
- [ ] 已清理“致力于/旨在/通过……实现/进行+动词/在……背景下”等典型 AI 句癖，无三层以上“的”字定语堆叠。
- [ ] 数字、例外条件与“可能/通常/约”全部保留，未擅自增强语气或补充未提及结论。
- [ ] 全篇同一对象名称一致；句式长短错落，读起来顺口、克制、有分寸。
- [ ] 已运行 `python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py <修改路径>` 且 `ERROR` 为 0。
